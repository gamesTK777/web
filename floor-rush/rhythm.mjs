export const grades = ['PERFECT','GREAT','GOOD','MISS'];
export const gradeColors = ['#daff20','#52eeff','#ff83d4','#ff5a74'];
export const windows = [.058,.106,.158];
const weight = [1,.78,.45,0];
const releaseGrace = .12;

// Interpolate between measured beat positions, including pickup and fade-out.
export function phase(beats, time) {
  let lo = 0, hi = beats.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (beats[mid] <= time) lo = mid;
    else hi = mid;
  }
  return lo + (time - beats[lo]) / (beats[hi] - beats[lo]);
}

export class Round {
  constructor(chart, feedback) {
    this.chart = chart;
    this.notes = chart.notes.map(([time,lane,length],i) => ({
      index:i, time, lane, length, part:chart.parts[i], accent:chart.accents[i], end:time+length, state:'ready'
    }));
    this.lanes = Array.from({length:4}, (_,i) => this.notes.filter(n=>n.lane===i));
    this.held = [null,null,null,null];
    this.next = [0,0,0,0];
    this.counts = [0,0,0,0];
    this.feedback = feedback;
    this.combo = this.max = this.earned = this.meter = 0;
    this.until = -Infinity;
    this.beat = 0;
    this.first = 0;
  }

  get score() { return Math.round(this.earned * 1e6 / this.notes.length); }
  get rush() { return this.beat < this.until; }
  get energy() {
    const {energy} = this.chart;
    const pos = Math.min(energy.length-1, Math.max(0,this.beat));
    const i = Math.floor(pos);
    return energy[i] + ((energy[i+1] ?? energy[i]) - energy[i]) * (pos-i);
  }
  pending(lane) { return this.lanes[lane][this.next[lane]]; }

  judge(note, grade) {
    note.state = grade === 3 ? 'miss' : 'done';
    this.counts[grade]++;
    this.earned += weight[grade];
    this.combo = grade === 3 ? 0 : this.combo + 1;
    this.max = Math.max(this.max, this.combo);
    if (!this.rush) {
      this.meter = Math.max(0, this.meter + [1,.8,.45,-2.5][grade]);
      if (this.meter >= 18) {
        this.until = this.beat+16;
        this.meter = 0;
        this.feedback('rush',note);
      }
    }
    this.feedback('judge', note, grade);
  }

  update(time) {
    this.beat = phase(this.chart.beats,time);
    for (let lane=0;lane<4;lane++) {
      const held = this.held[lane];
      if (held && time >= held.end) {
        this.held[lane] = null;
        this.judge(held,held.grade);
      }
      let note = this.pending(lane);
      while (note && time > note.time+windows[2]) {
        this.next[lane]++;
        this.judge(note,3);
        note = this.pending(lane);
      }
    }
    while (this.notes[this.first]?.end < time-.25) this.first++;
  }

  press(lane,time) {
    this.update(time);
    if (this.held[lane]) return;
    const note = this.pending(lane);
    if (!note) return;
    const delta = Math.abs(time-note.time);
    const grade = windows.findIndex(limit=>delta<=limit);
    if (grade < 0) return;
    this.next[lane]++;
    this.feedback('hit',note,grade);
    if (!note.length) {
      this.judge(note,grade);
      return true;
    }
    note.state = 'holding';
    note.grade = grade;
    this.held[lane] = note;
    return true;
  }

  release(lane,time) {
    const note = this.held[lane];
    if (!note) return;
    this.held[lane] = null;
    this.judge(note,time+releaseGrace>=note.end ? note.grade : 3);
  }

  finish() {
    this.update(this.chart.duration+1);
    return this.score;
  }
}

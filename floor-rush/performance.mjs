// One 24 ms MPEG frame at 48 kHz. Same unit even when Web Audio resamples.
// Each clip is the centre of one or more real instruments from this master.
// It includes 8 ms of attack lead-in and its own release envelope.
const cell=.024, pickup=.008;

export function splitMix(ctx,master,bank,{chart,sample},{frames,pitches}) {
  const sr=master.sampleRate, mono=bank.getChannelData(0);
  if(Math.abs(master.duration-chart.duration)>.1 || bank.sampleRate!==sr ||
     frames.length!==chart.notes.length+1 || pitches.length!==chart.notes.length ||
     Math.abs(bank.duration-frames.at(-1)*cell)>.1) throw Error('譜面と音源のバージョンが異なります。');
  // On decoders that retain the MP3 encoder delay, both 48 kHz masters and
  // banks need the same trim. A sync chirp in a non-playing cell measures it.
  let first=0;
  while(first<sr*.055 && Math.abs(mono[first])<.12) first++;
  if(first>=sr*.055) throw Error('鍵盤の音源を確認できませんでした。');
  const trim=first/sr-pickup>.002 ? Math.round(first-pickup*sr)-1 : 0;
  const channels=Array.from({length:master.numberOfChannels},(_,i)=>master.getChannelData(i));
  if(trim && master.duration>chart.duration+.012) {
    for(const ch of channels) ch.copyWithin(0,trim).fill(0,-trim);
  }

  // Keep only the 16-second audition in addition to the playable mix.
  const preview=ctx.createBuffer(channels.length,16*sr,sr);
  const start=Math.round(sample*sr);
  channels.forEach((ch,i)=>preview.copyToChannel(ch.subarray(start,start+preview.length),i));
  // Remove the exact waveform we will play on input, once at load time.
  // No song-volume gating or vocal retriggering, even for simultaneous keys.
  const keys=chart.notes.map(([t],i)=>{
    const a=trim+Math.round(frames[i]*cell*sr);
    // Resampling may round the last (silent) padding cell down one sample.
    const b=Math.min(mono.length,trim+Math.round(frames[i+1]*cell*sr));
    const k=Math.round((t-pickup)*sr);
    if(k<0 || b<=a || k+b-a>master.length)
      throw Error('演奏データの範囲が不正です。');
    for(const ch of channels) {
      for(let j=a,h=k;j<b;j++,h++) ch[h]-=mono[j];
    }
    return {offset:a/sr,span:(b-a)/sr,pitch:pitches[i]};
  });
  return {keys,bank,preview,master};
}

// Track the audio clock between render quanta. Changes in the browser's
// latency estimate must never change the slope of a bar approaching the line.
export class PlayClock {
  constructor(ctx,origin) {
    this.ctx=ctx;
    this.origin=origin;
    this.delay=Math.max(0,Math.min(.35,ctx.outputLatency||0));
    this.sample=performance.now();
    this.position=ctx.currentTime;
  }
  read(timestamp) {
    const now=performance.now(), current=this.ctx.currentTime;
    const dt=(now-this.sample)/1000;
    const estimate=this.position+dt;
    const drift=current-estimate;
    // Re-anchor after an interruption. During a phrase absorb clock drift
    // gradually, instead of snapping to a new audio quantum on each frame.
    if(this.ctx.state!=='running' || Math.abs(drift)>.045 || dt>.25) {
      this.position=current;
    } else {
      this.position=estimate+Math.sign(drift)*Math.min(dt*.005,Math.abs(drift)*dt*3);
    }
    this.sample=now;
    // Input timestamps and RAF callbacks use the same performance time base.
    const age=Number.isFinite(timestamp) && timestamp<=now && timestamp>=now-100 ? (now-timestamp)/1000 : 0;
    return this.position-this.origin-this.delay-age;
  }
}

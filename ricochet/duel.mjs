// Typing is scored immediately. This queue controls only the visible choreography.
// A new word can be typed while the preceding move is finishing.
const clamp = x => Math.max(0,Math.min(1,x));
const ease = t => t*t*(3-2*t);
export class Duel {
  constructor() {
    this.pending = [];
    this.side = 1;
    this.turn = 0;
    this.active = null;
    this.rival = null;
    this.knockout = null;
  }
  target(stage,index,boss) {
    this.pending.push({enemy:{stage,index,boss}});
  }
  strike(final,chain) { this.pending.push({final,chain}); }
  miss(wounds,failed) { this.pending.push({wounds,failed}); }

  step(dt, reduced = false) {
    if(this.knockout!==null) this.knockout+=dt;
    const beat=this.active;
    if (beat?.progress >= 1) {
      if (this.rival.boss && !reduced) this.side=-this.side;
      this.active=null;
    }
    let enter=false;
    if (!this.active) {
      // Keep the fallen rival in the panel while the next prompt is already
      // playable. Shorten only the pose if the player starts typing again.
      const rolling=this.pending.length>1;
      const backlog=this.pending.length>1 && this.pending[0]?.enemy && this.pending.some((e,i)=>i>0 && e.enemy);
      const hold=backlog ? .12 : this.rival?.boss ? (rolling ? .34 : .94) : (rolling ? .24 : .68);
      const waiting=this.knockout!==null && this.knockout<hold;
      while (!waiting && this.pending[0]?.enemy) {
        this.rival=this.pending.shift().enemy;
        this.knockout=null;
        this.side=1;
        this.turn=0;
        enter=true;
      }
      if(!waiting && this.pending.length && this.rival) {
        const event=this.pending.shift();
        this.active={...event,progress:0,turn:this.turn++,impact:false,pass:false,new:true};
      }
    }
    const move=this.active;
    if(!move) return {enter,side:this.side,shift:this.side===1 ? 0 : 1,run:0,heroLow:0,foeLow:0,heroAir:0,foeAir:0};
    const boss=this.rival.boss;
    const first=move.new;
    move.new=false;
    const duration=reduced ? .07 : boss ? .38 : move.final ? .21 : .065;
    // Shorten moves on quick rolls, without skipping a letter or changing the end side.
    const rate=1+this.pending.length*(boss ? 1.75 : 1.3);
    const p=move.progress=clamp(move.progress + dt*rate/duration);
    const crossing=boss && !reduced;
    const shift=crossing ? ease(clamp((p-.06)/.81)) : 0;
    const side=shift>.5 ? -this.side : this.side;
    const pass=crossing && !move.pass && p>=.46;
    if(pass) move.pass=true;
    const impact=!move.impact && (!crossing || p>=.79);
    if(impact) move.impact=true;
    if(impact && move.final) this.knockout=0;
    const vault=(move.turn+this.rival.stage)%2===0;
    const run=crossing ? Math.sin(Math.PI*shift) : 0;
    const dodge=crossing ? Math.sin(Math.PI*clamp(p/.83)) : 0;
    return {
      enter,first,pass,impact,move,side,shift:this.side===1 ? shift : 1-shift,run,
      heroLow:vault ? 0 : dodge, foeLow:vault ? dodge : 0,
      heroAir:vault ? run : 0, foeAir:vault ? 0 : run
    };
  }
}

// Each row corresponds to the two recordings with the same 1-based number.
function makeFeedback(getContext, shuffle) {
  const words = [
    ['かしこいね！', "You're so clever!"],
    ['グレイト！', 'Great!'],
    ['すごいね！', 'Amazing!'],
    ['やったね！', 'You did it!'],
    ['おみごと！', 'Brilliant!'],
    ['ばっちり！', 'Perfect!'],
    ['よくできたね！', 'Well done!'],
    ['さすが！', 'Fantastic!'],
    ['そのちょうし！', 'Keep it up!'],
    ['すばらしい！', 'Wonderful!'],
    ['よくがんばったね！', 'Nice work!'],
    ['ナイス！', 'Awesome!']
  ];
  let bag = [];
  let last;
  function choose() {
    if (!bag.length) {
      bag = shuffle(words.map((_,i)=>i));
      // Avoid repeating the last cheer at a shuffle boundary.
      if (bag[bag.length-1] === last) bag.unshift(bag.pop());
    }
    last = bag.pop();
    return {text:words[last], id:String(last+1).padStart(2,'0')};
  }

  let channel;
  function stop() {
    if (!channel) return;
    const t = channel.context.currentTime;
    channel.gain.setTargetAtTime(0,t,.004);
    channel = null;
  }
  function cue(correct) {
    stop();
    const ctx = getContext();
    if (!ctx) return;
    const bus = channel = ctx.createGain();
    bus.connect(ctx.destination);
    const start = ctx.currentTime;
    function partial(hz, delay, duration, volume, endHz, buzz) {
      const osc = ctx.createOscillator(), amp = ctx.createGain();
      const at = start+delay, end = at+duration;
      osc.frequency.setValueAtTime(hz,at);
      osc.frequency.exponentialRampToValueAtTime(endHz,end);
      amp.gain.setValueAtTime(0,at);
      amp.gain.linearRampToValueAtTime(volume,at+(buzz ? .012 : .006));
      if (buzz) {
        amp.gain.linearRampToValueAtTime(volume*.84,end-.032);
      } else {
        // Let the note ring before fading so the second strike sounds like "pooon".
        amp.gain.exponentialRampToValueAtTime(volume*.54,at+duration*.43);
      }
      amp.gain.exponentialRampToValueAtTime(.0001,end);
      osc.connect(amp).connect(bus);
      osc.start(at);
      osc.stop(end+.01);
    }
    if (correct) {
      // Two clear bell strikes, with a glassy attack and a longer ringing answer.
      for (const [note,offset,span] of [[784,0,.29],[1046.5,.194,.68]]) {
        partial(note,offset,span,.18,note*.999,false);
        partial(note*2.01,offset,span*.62,.055,note*2,false);
        partial(note*3.03,offset,span*.32,.023,note*3,false);
        partial(note,offset+.052,span,.035,note*1.004,false);
      }
    } else {
      // Two soft, low buzzer pulses. The upper partials carry on phone speakers.
      for (const [note,offset,span] of [[153,0,.157],[137,.204,.347]]) {
        const harmonics = [1,2,3,5,7,9,11,13];
        [.115,.048,.068,.044,.042,.029,.019,.011].forEach((level,i) => {
          const hz = note*harmonics[i];
          partial(hz,offset,span,level,hz*.96,true);
        });
      }
    }
  }
  return {choose,cue,stop};
}

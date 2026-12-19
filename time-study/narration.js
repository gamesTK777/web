// Join hours and minutes on the audio timeline so a network delay never
// becomes a pause in the middle of a time. Whole hours have their own take.
function clockClips(time, language) {
  const hour = String(Math.floor(time / 60) || 12).padStart(2,'0');
  const minute = String(time % 60).padStart(2,'0');
  const parts = minute === '00' ? ['o'+hour] : ['h'+hour, 'm'+minute];
  return parts.map(part => 'audio/clock/' + language + '/' + part + '.mp3');
}

function makeReader(getContext, refresh, onFailure) {
  let generation = 0, active = null, player, queued;
  const sources = new Set(), clips = new Map();

  function stop() {
    ++generation;
    clearTimeout(queued);
    if (player) {
      player.onended = player.onerror = null;
      player.pause();
      player = null;
    }
    for (const source of sources) {
      source.onended = null;
      source.stop();
      source.disconnect();
    }
    sources.clear();
    if (active) { active = null; refresh(); }
  }

  function failed(token) {
    if (token !== generation) return;
    stop();
    onFailure();
  }

  // Use a single audio element for questions so slow playback keeps its pitch.
  // This path also works for clock files if the game was opened from disk.
  function media(token, files, speed) {
    const audio = player = new Audio();
    let n = 0;
    function next() {
      if (token !== generation) return;
      if (n === files.length) return stop();
      audio.src = files[n++];
      audio.playbackRate = speed;
      audio.play().catch(() => failed(token));
    }
    audio.onended = next;
    audio.onerror = () => failed(token);
    next();
  }
  function question(action, id, language) {
    const toggleOff = active === action;
    stop();
    if (toggleOff) return;
    active = action;
    refresh();
    const path = 'audio/' + id + '-' + language + '.mp3' + (language === 'ja' ? '?v=zunda1' : '');
    media(generation,[path],action==='slow' ? 0.8 : 1);
  }

  function loadClip(context,url) {
    if (clips.has(url)) return clips.get(url);
    const pending = fetch(url).then(response => {
      if (!response.ok) throw Error('Missing clock clip');
      return response.arrayBuffer();
    }).then(data => context.decodeAudioData(data)).catch(error => {
      clips.delete(url);
      throw error;
    });
    clips.set(url,pending);
    if (clips.size>24) clips.delete(clips.keys().next().value);
    return pending;
  }

  async function schedule(token, context, files, voiceAt) {
    try {
      const buffers = await Promise.all(files.map(url => loadClip(context,url)));
      if (token !== generation) return;
      let when = context.currentTime + .025;
      if (voiceAt !== undefined) when = Math.max(voiceAt,when);
      for (const buffer of buffers) {
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.connect(context.destination);
        sources.add(source);
        source.onended = () => {
          sources.delete(source);
          source.disconnect();
          if (token === generation && !sources.size) stop();
        };
        source.start(when);
        when += buffer.duration;
      }
    } catch { failed(token); }
  }

  // Use the same cancellation token as the question/clock so a late clip
  // can never play over a new question or a manually requested reading.
  function praise(id, language) {
    stop();
    const token = generation;
    const path = 'audio/praise/' + language + id + '.mp3';
    const context = location.protocol === 'file:' ? null : getContext();
    if (context) schedule(token,context,[path],context.currentTime + .575);
    else queued = setTimeout(() => media(token,[path],1),575);
  }

  function clock(time, language, auto = false) {
    const toggleOff = !auto && active === 'sayTime';
    stop();
    if (toggleOff) return;
    const token = generation;
    const files = clockClips(time,language);
    // Unlock audio within the actual tap, before the short debounce for +/−.
    const context = location.protocol === 'file:' ? null : getContext();
    const play = () => {
      if (token !== generation || document.hidden) return;
      active = 'sayTime';
      refresh();
      if (!context || context.state !== 'running') media(token,files,1);
      else schedule(token,context,files);
    };
    if (auto && context) queued = setTimeout(play,420);
    else play();
  }

  return {stop, question, clock, praise, get active(){return active;}};
}

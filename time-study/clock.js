// Times on a 12-hour dial are minutes from noon. Keep unwrapped angles while moving.
const dial = (() => {
  const wrap = n => ((n % 720) + 720) % 720;
  const point = (m, r) => {
    const a = m * Math.PI / 30;
    return [128 + Math.sin(a) * r, 128 - Math.cos(a) * r];
  };
  const counts = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
  const ticks = counts(60, i => {
    const major = i % 5 === 0;
    return `<path transform="rotate(${i * 6} 128 128)" d="M128 28v${major ? 8 : 4}" stroke="${major ? '#24516f' : '#8bacc3'}" stroke-width="${major ? 3.4 : 1.8}" stroke-linecap="round"/>`;
  });
  const numbers = counts(12, i => {
    const [x,y] = point(i*5, 77);
    return `<text x="${x}" y="${y + 7.6}">${i || 12}</text>`;
  });
  const minutes = counts(12, i => {
    const [x,y] = point(i*5, 114);
    return `<text x="${x}" y="${y + 5.3}">${i * 5}</text>`;
  });
  function face(time, label, showMinutes = false) {
    return `<svg viewBox="0 0 256 256" class="clock${showMinutes ? ' guides' : ''}" role="img" aria-label="${label}" text-anchor="middle">
      <circle cx="128" cy="130" r="126" fill="#147396"/>
      <circle cx="128" cy="126" r="125" fill="#29b6db"/>
      <circle cx="128" cy="126" r="121" fill="#a6e6fb" stroke="#7ed5ee" stroke-width="2"/>
      <circle cx="128" cy="128" r="105" fill="white" stroke="#51bada" stroke-width="2"/>
      <g font-size="16" fill="#16587b" class="minute-numbers">${minutes}</g>
      ${ticks}
      <g class="short-hand" transform="rotate(${time / 2} 128 128)">
        <path d="M128 138V80" stroke="white" stroke-width="17" stroke-linecap="round"/>
        <path d="M128 138V80" stroke="#235aca" stroke-width="14" stroke-linecap="round"/>
      </g>
      <g class="long-hand" transform="rotate(${time * 6} 128 128)">
        <path d="M128 142V64" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
        <path d="M128 142V64" stroke="#eb4248" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M128 65V38" stroke="#eb4248" stroke-width="3" />
        <path d="M128 31l-5 9h10Z" fill="#eb4248"/>
      </g>
      <g font-size="21" fill="#213c5d" stroke="white" stroke-width="3" paint-order="stroke">${numbers}</g>
      <circle cx="128" cy="128" r="9" fill="#153964"/><circle cx="128" cy="128" r="4" fill="#fff"/>
    </svg>`;
  }
  function move(svg, value) {
    svg.querySelector('.short-hand').setAttribute('transform', `rotate(${value/2} 128 128)`);
    svg.querySelector('.long-hand').setAttribute('transform', `rotate(${value*6} 128 128)`);
  }
  // Sweep the long hand in the direction of the calculation, even across 12.
  function sweep(svg, from, by) {
    if (!svg || !by || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t0 = performance.now(), duration = Math.min(2400, 580 + Math.abs(by)*20);
    function frame(now) {
      if (!svg.isConnected) return;
      const p = Math.min(1, Math.max(0, (now - t0) / duration));
      move(svg, from + by * (.5 - .5*Math.cos(p*Math.PI)));
      if (p < 1) requestAnimationFrame(frame);
    }
    frame(t0);
  }
  function enableDrag(svg, getValue, setValue, onRelease) {
    let pointer, previous;
    function minute(e) {
      const {x,y,width,height} = svg.getBoundingClientRect();
      const dx = e.clientX-x-width/2, dy = e.clientY-y-height/2;
      if (Math.hypot(dx, dy) < width*.1) return null;
      return Math.round(Math.atan2(dx, -dy) * 30 / Math.PI);
    }
    function update(e) {
      if (pointer !== e.pointerId) return;
      const target = minute(e);
      if (target === null) return;
      const step = (target - previous + 90) % 60 - 30;
      setValue(wrap(getValue() + step));
      previous = target;
    }
    svg.onpointerdown = e => {
      if (pointer !== undefined || e.button !== 0 || minute(e) === null) return;
      pointer = e.pointerId;
      svg.setPointerCapture(pointer);
      previous = getValue() % 60;
      update(e);
    };
    svg.onpointermove = update;
    svg.onpointercancel = svg.onlostpointercapture = svg.onpointerup = e => {
      if (pointer !== e.pointerId) return;
      pointer = undefined;
      if (e.type === 'pointerup') onRelease();
    };
  }
  return {face, move, sweep, wrap, enableDrag};
})();

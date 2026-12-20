// Tiny cut-glass emblems. Keep each silhouette recognisable at phone size.
const sparkle = '<path fill="#fffcef" d="M0-6 1.4-1.3 5 0 1.4 1.2 0 6-1.4 1.2-5 0-1.4-1.3Z"/>';
const crystal = `
  <path fill="#dcffff" stroke="#eaffff" stroke-width="1.5" d="M0-22 8-10 7 8 0 14-7 8-8-10Z"/>
  <path fill="#47dcff" d="M0-22 8-10 0-6Z"/>
  <path fill="#42b0fe" d="M0-6 0 14-7 8-8-10Z"/>
  <path fill="#2757d5" d="M0-6 8-10 7 8 0 14Z"/>
  <path fill="#9cfff9" d="M-8-10-2-6 0 14-5 7Z"/>
  <path fill="#6feffd" d="M-7 8 2 6 7 8 0 14Z"/>`;
const seal = Array.from({length:6},(_,i)=>
  `<path transform="rotate(${60*i})" d="M0 0V-10 M-3-8 0-5 3-8"/>`).join('');
const emblems = [
  `<g transform="translate(24 20)">
    <g transform="translate(-10 1) rotate(-24) scale(.75)">${crystal}</g>
    <g transform="translate(10 1) rotate(24) scale(.75)">${crystal}</g>
    ${crystal}
    <g transform="translate(9 -10)">${sparkle}</g>
  </g>`,
  `<g fill="none" stroke="#75fdf0" stroke-width="3">
    <path d="M2 19Q11 17 29 17C47 17 45 4 37 4Q31 4 31 10"/>
    <path d="M10 26C24 21 38 22 42 26Q46 31 39 33"/>
    <path stroke="#efffff" d="M1 18Q15 14 33 15 M12 26Q28 20 38 23"/>
    <g transform="translate(17 5) rotate(14)" stroke="#ddffff" stroke-width="2.5">${seal}</g>
  </g>
  <g transform="translate(26 30) scale(.85)">${sparkle}</g>`,
  `<defs><radialGradient id="bomb-ice" cx=".35" cy=".23" r=".77">
    <stop stop-color="#fff"/><stop offset=".33" stop-color="#ffb1ec"/>
    <stop offset=".78" stop-color="#8b43ee"/><stop offset="1" stop-color="#4530be"/>
  </radialGradient></defs>
  <g transform="translate(24 16) rotate(-22)">
    <circle r="16" fill="url(#bomb-ice)" stroke="#f5e9ff" stroke-width="1.7"/>
    <g stroke="white" stroke-width="2.4">${seal}</g>
    <path fill="#ffe793" d="M-16-5C-43 5 4 17 24 3Q30-1 16-6C51 19-46 10-16-5"/>
    <g transform="translate(17 -8)">${sparkle}</g>
    <g transform="translate(-18 9) scale(.7)">${sparkle}</g>
  </g>`
];

// Both gloves share the same drawing. IDs count from the child's left pinky.
function glove(right) {
  const fingers = [21,10,4,9].map((top,i)=>{
    const id = right ? 7-i : i;
    const shape = `x="${7+14*i}" y="${top}" width="12.4" height="${47-top}" rx="6.2"`;
    return `<g>
      <rect id="finger${id}" ${shape}/>
      <rect ${shape} fill="url(#glove-shine)"/>
      <g class="guide-star" transform="translate(${13+14*i} ${top+8}) scale(.85)">${sparkle}</g>
    </g>`;
  });
  return `<g transform="${right?'translate(196 0) scale(-1 1)':''}">
    <path stroke="#acdeff" stroke-width="1.4" fill="url(#glove-base)" d="M7 42V30L61 22 64 40Q66 44 70 39L76 33Q83 26 88 32Q91 36 87 41L67 66 62 76H22Q20 68 15 63Q7 54 7 42Z"/>
    <path fill="#cffdff" d="M71 41Q83 25 87 34Q81 31 71 44ZM10 47Q14 59 25 65Q13 53 10 47" opacity=".75"/>
    ${fingers.join('')}
    <path d="M18 65Q41 71 65 65L63 79Q42 84 21 79Z" fill="#164188" stroke="#94daff" stroke-width="1.2"/>
    <path stroke="#f8d982" stroke-width="1.8" d="M19 69Q40 75 64 69M21 77Q40 81 63 77"/>
    <path d="M42 62 51 72 42 82 33 72Z" stroke="#f3d68f" stroke-width="1.5" fill="#2550a0"/>
    <path fill="#89ffff" d="M42 65 47 72 42 79 37 72Z"/>
    <path fill="#24acd4" d="M42 79V69L47 72Z"/>
    <g transform="translate(42 69) scale(.6)">${sparkle}</g>
  </g>`;
}

function corner() {
  const rays = Array.from({length:6}, (_,i)=>`
    <g transform="rotate(${60*i})">
      <path d="M0-73V0L14-25 0-36-14-25ZM-20-56 0-40 20-56 M-13-65 0-54 13-65" stroke-width="2.5"/>
      <path d="M0-80 5-72 0-66-5-72ZM27-57 33-57 29-46 23-49Z" fill="currentColor"/>
    </g>`).join('');
  return `<svg class="desk-corner" aria-hidden="true" viewBox="0 0 180 200">
    <g transform="translate(-5 105) rotate(16)" stroke="currentColor" stroke-width="1">
      ${rays}
      <circle r="86"/><circle r="92" stroke-dasharray="2 6"/>
    </g>
    <g transform="translate(81 61) scale(1.3)">${sparkle}</g>
    <g transform="translate(104 42) scale(.72)">${sparkle}</g>
    <g transform="translate(98 157)">${sparkle}</g>
  </svg>`;
}

export function decorateDesk() {
  const desk = document.getElementById('desk');
  if (desk.querySelector('.key i')) return;
  desk.insertAdjacentHTML('beforeend',corner().repeat(2));
  desk.querySelectorAll('.key').forEach(key=>{
    key.insertAdjacentHTML('beforeend','<i aria-hidden="true"></i>');
  });
  desk.querySelectorAll('.spell svg').forEach((icon,i)=>{
    // Decorative artwork must not change a button's text, including whitespace.
    icon.outerHTML = `<svg aria-hidden="true" viewBox="0 0 48 32">${emblems[i]}</svg>`.replace(/>\s+</g,'><');
  });
  desk.querySelector('#hands').innerHTML = `<svg viewBox="0 0 196 83">
    <defs>
      <linearGradient id="glove-base" x2="0" y2="1">
        <stop stop-color="#3f75b8"/><stop offset=".53" stop-color="#6094cd"/><stop offset="1" stop-color="#3162a1"/>
      </linearGradient>
      <linearGradient id="glove-shine" x2="0" y2="1">
        <stop stop-color="white" stop-opacity=".8"/><stop offset=".16" stop-color="white" stop-opacity=".08"/>
        <stop offset=".45" stop-color="#014995" stop-opacity="0"/><stop offset="1" stop-color="#113783" stop-opacity=".43"/>
      </linearGradient>
    </defs>
    ${glove(false)}${glove(true)}
  </svg>`;
}

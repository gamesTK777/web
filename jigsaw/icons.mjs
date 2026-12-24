const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  left: 'm15 6-6 6 6 6', right: 'm9 6 6 6-6 6',
  expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  time: 'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M10 1h4m-2 7v5l3 2m3-9 2-2',
  trophy: 'M6 3h12v4c0 5-2.6 8-6 8s-6-3-6-8z M6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9c0-4 6.5-4 6.3 0-.1 2.5-3.3 2.2-3.3 5m0 3h.01',
  audio: 'M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  muted: 'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
  pin: 'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 1 1 15 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  album: 'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14',
  picture: 'M6 4h12q3 0 3 3v11q0 2-2 2H5q-2 0-2-2V7q0-3 3-3zM3 17l5-5 4 4 4-5 5 5M12 9a1 1 0 1 1 2 0 1 1 0 1 1-2 0',
  layers: 'm2 7 10-5 10 5-10 5z M2 12l10 5 10-5M2 17l10 5 10-5',
  edges: 'M3 3h18v18H3ZM7 7h10v10H7Z',
  bulb: 'M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8ZM10 21h4M12 17v-6l-2-2m2 2 2-2',
  tray: 'M3 13h5l2 3h4l2-3h5M3 13l3-9h12l3 9v7H3Z',
  trash: 'M3 6h18M9 6V3h6v3m-10 0 1.5 15h11L19 6m-9 4v7m4-7v7',
  play: 'M6 4.8Q6 3 8 4l12 7q1.5 1 0 2L8 20q-2 1-2-.8Z',
  pause: 'M7 5h2v14H7zm8 0h2v14h-2z',
  plus: 'M4 12h16M12 4v16', minus: 'M4 12h16',
  check: 'm4 12 5 5L20 6', close: 'm5 5 14 14M5 19 19 5',
  undo: 'm9 5-6 6 6 6M3 11h11q7 0 7 8',
  shuffle: 'M3 5h2c6 0 7 14 13 14h3m-4-4 4 4-4 4M3 19h2q2 0 4-3M15 6q1-1 3-1h3m-4-4 4 4-4 4',
  reset: 'M4 4v6h6m-6 0a8.5 8.5 0 1 1 .6 6'
}

export function icon(name) {
  const fill = ['play','pause'].includes(name) ? 'currentColor' : 'none'
  return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
export function decorate(scope) {
  for (const el of scope.querySelectorAll('[data-icon]')) {
    if (!el.querySelector('.ico')) el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon))
  }
}

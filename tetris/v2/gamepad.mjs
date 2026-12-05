const PRESS_THRESHOLD = .56;
const RELEASE_THRESHOLD = .36;
const PLAY_BUTTONS = ['rotate', null, 'rotateLeft', 'hold', 'pulse', 'drop', 'avalanche', 'prism', 'help', 'menu'];
const MENU_BUTTONS = ['confirm', 'back', null, null, null, null, null, null, 'help', 'menu'];
const OVERLAY_ACTIONS = ['menu', 'help', 'back'];
const IDLE_ACTIONS = Object.freeze([]);

function buttonPressed(pad, index) {
  const button = pad.buttons?.[index];
  return button?.pressed === true || button?.value >= PRESS_THRESHOLD;
}

function stickDirection(value, previous) {
  if (value <= -PRESS_THRESHOLD) return -1;
  if (value >= PRESS_THRESHOLD) return 1;
  return previous * value > RELEASE_THRESHOLD ? previous : 0;
}

export class GamepadInput {
  #padIndex = null;
  #padId = null;
  #scope = null;
  #armed = false;
  #stickX = 0;
  #stickY = 0;
  #held = new Map();
  connected = false;
  unsupported = false;

  reset() {
    this.#armed = false;
    this.#stickX = 0;
    this.#stickY = 0;
    this.#held.clear();
  }

  poll(pads, now, scope) {
    let first = null, selected = null, unmapped = false;
    for (let index = 0; index < (pads?.length ?? 0); index++) {
      const pad = pads[index];
      if (!pad || pad.connected === false) continue;
      if (pad.mapping !== 'standard') { unmapped = true; continue; }
      first ??= {pad, index};
      if (index === this.#padIndex && pad.id === this.#padId) selected = {pad, index};
    }
    selected ??= first;
    this.connected = selected !== null;
    this.unsupported = unmapped && !this.connected;
    if (!selected) {
      this.#padIndex = this.#padId = null;
      this.reset();
      return IDLE_ACTIONS;
    }

    const {pad, index} = selected;
    if (index !== this.#padIndex || pad.id !== this.#padId || scope !== this.#scope) this.reset();
    this.#padIndex = index;
    this.#padId = pad.id;
    this.#scope = scope;
    if ((scope !== 'play' && scope !== 'menu') || !Number.isFinite(now)) {
      this.reset();
      return IDLE_ACTIONS;
    }

    const x = Number.isFinite(pad.axes?.[0]) ? pad.axes[0] : 0;
    const y = Number.isFinite(pad.axes?.[1]) ? pad.axes[1] : 0;
    if (!this.#armed) {
      // The current snapshot can include a button that revealed the controller to the browser.
      const buttonHeld = Array.prototype.some.call(pad.buttons ?? [], (_, i) => buttonPressed(pad, i));
      this.#armed = !buttonHeld && Math.abs(x) <= RELEASE_THRESHOLD && Math.abs(y) <= RELEASE_THRESHOLD;
      return IDLE_ACTIONS;
    }

    this.#stickX = stickDirection(x, this.#stickX);
    this.#stickY = stickDirection(y, this.#stickY);
    const left = buttonPressed(pad, 14) || this.#stickX === -1;
    const right = buttonPressed(pad, 15) || this.#stickX === 1;
    const up = buttonPressed(pad, 12) || this.#stickY === -1;
    const down = buttonPressed(pad, 13) || this.#stickY === 1;
    const isPlay = scope === 'play';
    const actions = [], held = new Set();
    const offer = (action, delay = Infinity, interval = Infinity) => {
      held.add(action);
      const next = this.#held.get(action);
      if (next === undefined || now >= next) {
        actions.push(action);
        this.#held.set(action, now + (next === undefined ? delay : interval));
      }
    };
    if (left !== right) offer(left ? 'left' : 'right', isPlay ? 150 : 285, isPlay ? 50 : 125);
    if (up !== down) {
      if (down) offer('down', isPlay ? 75 : 285, isPlay ? 40 : 125);
      else if (!isPlay) offer('up', 285, 125);
    }
    (isPlay ? PLAY_BUTTONS : MENU_BUTTONS).forEach((action, index) => {
      if (action && buttonPressed(pad, index)) offer(action);
    });
    for (const action of this.#held.keys()) if (!held.has(action)) this.#held.delete(action);

    // A menu transition takes precedence over simultaneous drops, rotations or activation.
    const overlay = OVERLAY_ACTIONS.find(action => actions.includes(action));
    return overlay ? [overlay] : actions;
  }
}

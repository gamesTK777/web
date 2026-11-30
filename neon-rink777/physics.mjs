// Canonical rink coordinates are portrait, with player 0 at the bottom.
export const TABLE = Object.freeze({
  width: 520,
  height: 880,
  goalWidth: 180,
  puckRadius: 14,
  malletRadius: 28,
  postRadius: 7,
  maxMalletSpeed: 1080,
  maxPuckSpeed: 1720,
  targetScore: 7,
});
export const DT = 1 / 120;

const {width, height, goalWidth, puckRadius, malletRadius, postRadius, maxMalletSpeed, maxPuckSpeed, targetScore} = TABLE;
const middle = height / 2;
const leftPost = (width - goalWidth) / 2;
const rightPost = (width + goalWidth) / 2;
const posts = [{x:leftPost, y:0}, {x:rightPost, y:0}, {x:leftPost, y:height}, {x:rightPost, y:height}];
const contactPadding = .006;
const touchDistance = puckRadius + malletRadius;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

export function clampMallet(side, x, y) {
  return {
    x: clamp(x, malletRadius, width - malletRadius),
    y: side === 0 ? clamp(y, middle + malletRadius, height - malletRadius)
      : clamp(y, malletRadius, middle - malletRadius),
  };
}

export function advanceMallet(mallet, target, side, dt = DT) {
  mallet.vx = mallet.vy = 0;
  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y) || !(dt > 0) || !Number.isFinite(dt)) return mallet;
  const aim = clampMallet(side, target.x, target.y);
  const dx = aim.x - mallet.x, dy = aim.y - mallet.y;
  const distance = Math.hypot(dx, dy);
  if (distance < .001) return mallet;
  const fraction = Math.min(1, maxMalletSpeed * dt / distance);
  mallet.vx = dx * fraction / dt;
  mallet.vy = dy * fraction / dt;
  mallet.x += dx * fraction;
  mallet.y += dy * fraction;
  return mallet;
}

function stationary(x, y) {
  return {x, y, vx: 0, vy: 0};
}

function putOnRink(state) {
  state.phase = 'serve';
  state.phaseTime = 0;
  state.cornerWatch = null;
  state.puck = stationary(width / 2, middle + (state.serveSide === 0 ? 126 : -126));
  state.mallets = [stationary(width / 2, height - 112), stationary(width / 2, 112)];
}

export function createMatch({firstServe = 0} = {}) {
  const state = {tick: 0, score: [0, 0], serveSide: firstServe === 1 ? 1 : 0, winner: null, events: [], eventId: 0};
  putOnRink(state);
  return state;
}

function emit(state, type, x, y, speed, detail) {
  if ((type === 'hit' || type === 'wall' || type === 'post') && state.events.slice(-5).some(e =>
    e.type === type && e.side === detail?.side && state.tick - e.tick < 3 &&
    Math.hypot(e.x - x, e.y - y) < puckRadius + 5)) return;
  state.events.push({id: ++state.eventId, tick: state.tick, type, x, y, speed, ...detail});
  if (state.events.length > 32) state.events.splice(0, state.events.length - 32);
}

// First approaching circle contact in the given time window. Work in the
// other body's frame so a fast mallet sweeping across the puck cannot skip it.
function sweepCircle(px, py, vx, vy, radius) {
  const inward = px * vx + py * vy;
  if (inward >= 0) return Infinity;
  const offset = px * px + py * py - radius * radius;
  if (offset <= 0) return 0;
  const speedSquared = vx * vx + vy * vy;
  const discriminant = inward * inward - speedSquared * offset;
  if (discriminant < 0) return Infinity;
  return offset / (-inward + Math.sqrt(discriminant));
}

function firstContact(puck, paths, elapsed, remaining) {
  const {x, y, vx, vy} = puck;
  let best = remaining + 1, hit = null;
  function consider(time, type, extra) {
    if (time < -.0000001 || time > remaining || time >= best) return;
    best = Math.max(0, time);
    hit = {time: best, type, ...extra};
  }

  for (const post of posts) {
    consider(sweepCircle(x - post.x, y - post.y, vx, vy, puckRadius + postRadius), 'post', {post});
  }
  for (const path of paths) {
    const mx = path.x + path.vx * elapsed, my = path.y + path.vy * elapsed;
    consider(sweepCircle(x - mx, y - my, vx - path.vx, vy - path.vy, touchDistance), 'hit', {path});
  }

  if (vx < 0) consider(Math.max(0, (puckRadius - x) / vx), 'wall', {nx: 1, ny: 0, edge: 'x', value: puckRadius});
  if (vx > 0) consider(Math.max(0, (width - puckRadius - x) / vx), 'wall',
    {nx: -1, ny: 0, edge: 'x', value: width - puckRadius});
  if (vy !== 0) {
    const top = vy < 0;
    const rail = (top ? puckRadius : height - puckRadius);
    const onRail = Math.max(0, (rail - y) / vy), railX = x + vx * onRail;
    if (railX <= leftPost || railX >= rightPost) consider(onRail, 'wall',
      {nx: 0, ny: top ? 1 : -1, edge: 'y', value: rail});
    // Count once only when the complete puck has crossed the goal opening.
    const atNet = Math.max(0, ((top ? -puckRadius : height + puckRadius) - y) / vy);
    const goalX = x + vx * atNet;
    if (goalX > leftPost && goalX < rightPost) consider(atNet, 'goal', {side: top ? 0 : 1});
  }

  // Short sides of the goal pockets. They join the cylindrical posts behind
  // the scoring line and cannot affect shots on the main playing surface.
  if (vx < 0) {
    const edge = leftPost + puckRadius + postRadius, time = (edge - x) / vx;
    if (y + vy * time < 0 || y + vy * time > height) consider(time, 'wall', {nx: 1, ny: 0, edge: 'x', value: edge});
  }
  if (vx > 0) {
    const edge = rightPost - puckRadius - postRadius, time = (edge - x) / vx;
    if (y + vy * time < 0 || y + vy * time > height) consider(time, 'wall', {nx: -1, ny: 0, edge: 'x', value: edge});
  }
  return hit;
}

function awardGoal(state, side, speed) {
  state.score[side] += 1;
  state.serveSide = 1 - side;
  if (state.score[side] === targetScore) state.winner = side;
  state.phase = 'goal';
  state.phaseTime = 1;
  state.puck.vx = state.puck.vy = 0;
  emit(state, 'goal', state.puck.x, side === 0 ? 0 : height, speed, {side, score: state.score.slice()});
}

function resolveContact(state, contact, elapsed) {
  const {puck} = state;
  const {type, path, post} = contact;
  let nx = contact.nx, ny = contact.ny;
  if (path || post) {
    const dx = puck.x - (post ? post.x : path.x + path.vx * elapsed);
    const dy = puck.y - (post ? post.y : path.y + path.vy * elapsed);
    const distance = Math.hypot(dx, dy) || 1;
    nx = dx / distance;
    ny = dy / distance;
  }
  const vx = path?.vx ?? 0, vy = path?.vy ?? 0;
  const impact = -(puck.vx - vx) * nx - (puck.vy - vy) * ny;
  if (impact <= 0) return;
  const restitution = type === 'hit' ? .9 : type === 'post' ? .88 : .95;
  if (contact.edge) puck[contact.edge] = contact.value;
  puck.vx += (1 + restitution) * impact * nx;
  puck.vy += (1 + restitution) * impact * ny;
  if (path) {
    const tangentCarry = (vy * nx - vx * ny) * .13;
    puck.vx -= tangentCarry * ny;
    puck.vy += tangentCarry * nx;
    // There is no physical rolling direction at an exactly centered pinch
    // against a straight rail. Let the puck slip along the open edge.
    if ((puck.x < puckRadius + .05 && nx < -.94) || (puck.x > width - puckRadius - .05 && nx > .94)) {
      puck.vy += (puck.y < middle ? 1 : -1) * Math.min(78, impact * .34);
    }
    if (((puck.y < puckRadius + .05 && ny < -.94) || (puck.y > height - puckRadius - .05 && ny > .94)) &&
      (puck.x < leftPost || puck.x > rightPost)) {
      puck.vx += (puck.x < width / 2 ? 1 : -1) * Math.min(78, impact * .34);
    }
  }
  const speed = Math.hypot(puck.vx, puck.vy);
  if (speed > maxPuckSpeed) {
    puck.vx *= maxPuckSpeed / speed;
    puck.vy *= maxPuckSpeed / speed;
  }
  if (state.phase === 'serve' && path && impact > .35) {
    state.phase = 'play';
    emit(state, 'serve', puck.x, puck.y, Math.min(speed, maxPuckSpeed), {side: path.side});
  }
  if (impact > 12) {
    emit(state, type, puck.x - nx * puckRadius, puck.y - ny * puckRadius,
      Math.min(speed, maxPuckSpeed), path ? {side: path.side, impact} : {impact});
  }
  puck.x += nx * contactPadding;
  puck.y += ny * contactPadding;
  // Separate touching bodies without nudging the center outside another rail
  // at a corner where two contacts occur at the same instant.
  puck.x = clamp(puck.x, puckRadius, width - puckRadius);
  if (puck.x <= leftPost || puck.x >= rightPost) puck.y = clamp(puck.y, puckRadius, height - puckRadius);
}

export function stepMatch(state, targets = []) {
  if (state.phase === 'finished') return state;
  state.tick += 1;
  if (state.phase === 'goal') {
    state.phaseTime = Math.max(0, state.phaseTime - DT);
    if (state.phaseTime < .000001) {
      state.phaseTime = 0;
      if (state.winner === null) putOnRink(state);
      else state.phase = 'finished';
    }
    return state;
  }

  const paths = state.mallets.map((mallet, side) => {
    const {x, y} = mallet;
    advanceMallet(mallet, targets[side], side);
    return {side, x, y, vx: mallet.vx, vy: mallet.vy};
  });
  const {puck} = state;
  let elapsed = 0;
  for (let i = 0; i < 14 && elapsed < DT; i++) {
    const contact = firstContact(puck, paths, elapsed, DT - elapsed);
    const duration = contact?.time ?? DT - elapsed;
    puck.x += puck.vx * duration;
    puck.y += puck.vy * duration;
    elapsed += duration;
    if (!contact) break;
    if (contact.type === 'goal') {
      awardGoal(state, contact.side, Math.hypot(puck.vx, puck.vy));
      return state;
    }
    resolveContact(state, contact, elapsed);
  }
  const speed = Math.hypot(puck.vx, puck.vy);
  const friction = speed < .75 ? 0 : Math.exp(-(speed < 140 ? .4 : .16) * DT);
  puck.vx *= friction;
  puck.vy *= friction;
  // A kinematic paddle can hold the puck in a corner against both rails.
  // Give possession to that end after two seconds of a dead puck, with no point.
  const inCorner = Math.min(puck.x, width - puck.x) < puckRadius + 11 &&
    Math.min(puck.y, height - puck.y) < puckRadius + 11;
  if (state.phase === 'play' && inCorner) {
    if (!state.cornerWatch || Math.hypot(puck.x - state.cornerWatch.x, puck.y - state.cornerWatch.y) > 8) {
      state.cornerWatch = {x: puck.x, y: puck.y, tick: state.tick};
    }
    if (state.tick - state.cornerWatch.tick >= 2 / DT) {
      state.serveSide = puck.y > middle ? 0 : 1;
      putOnRink(state);
    }
  } else {
    state.cornerWatch = null;
  }
  return state;
}

const DIFFICULTY = {
  easy: {interval: .23, miss: 69, rate: .50, foresight: .37, shot: 103},
  normal: {interval: .13, miss: 30, rate: .69, foresight: .68, shot: 60},
  hard: {interval: .075, miss: 7, rate: .90, foresight: .96, shot: 14},
};

export function createCPU(difficulty = 'normal', side = 1) {
  return {profile: DIFFICULTY[difficulty] ?? DIFFICULTY.normal, difficulty, side,
    seed: 134775813, nextTick: 0, target: null, strikeUntil: 0, lastPhase: null};
}

function random(cpu) {
  cpu.seed = (Math.imul(cpu.seed, 1664525) + 1013904223) >>> 0;
  return cpu.seed / 4294967296 * 2 - 1;
}

function reflect(x) {
  const span = width - 2 * puckRadius;
  const offset = (((x - puckRadius) % (2 * span)) + 2 * span) % (2 * span);
  return puckRadius + (offset <= span ? offset : 2 * span - offset);
}

function planCPU(state, cpu) {
  const {side, profile} = cpu;
  const paddle = state.mallets[side];
  const foe = state.mallets[1 - side];
  const puck = state.puck;
  const sign = side === 0 ? 1 : -1;
  const home = side === 0 ? height - 130 : 130;
  const away = side === 0 ? 0 : height;
  const incoming = puck.vy * sign > 55;
  const interceptTime = incoming ? (home - puck.y) / puck.vy : Infinity;
  if (incoming && interceptTime > .05 && interceptTime < .92 && Math.abs(puck.vy) > 270) {
    const ahead = reflect(puck.x + puck.vx * interceptTime * profile.foresight);
    const uncertain = ahead + random(cpu) * profile.miss;
    return clampMallet(side, uncertain, home);
  }

  if ((puck.y - middle) * sign > -5 && !(state.phase === 'serve' && state.serveSide !== side)) {
    let aimX = width / 2 + random(cpu) * profile.shot;
    if (cpu.difficulty === 'hard' && Math.abs(foe.x - width / 2) < 75 && Math.abs(puck.y - away) > 310) {
      // A bank is only chosen if the defender has further to travel than
      // for the direct shot. Reflection projects the shot at the guard line.
      const fraction = clamp((foe.y - puck.y) / (away - puck.y), 0, 1);
      const makeDistance = aim => Math.abs(foe.x - reflect(puck.x + (aim - puck.x) * fraction));
      const bankLeft = 2 * puckRadius - aimX, bankRight = 2 * (width - puckRadius) - aimX;
      const bank = makeDistance(bankLeft) > makeDistance(bankRight) ? bankLeft : bankRight;
      if (makeDistance(bank) > makeDistance(aimX) + 29) aimX = bank;
    }
    const dx = aimX - puck.x, dy = away - puck.y;
    const length = Math.hypot(dx, dy) || 1, nx = dx / length, ny = dy / length;
    const leadTime = Math.min(.12, Math.hypot(puck.x - paddle.x, puck.y - paddle.y) / 1400) * profile.foresight;
    const aimPuckX = reflect(puck.x + puck.vx * leadTime);
    const aimPuckY = clamp(puck.y + puck.vy * leadTime, puckRadius, height - puckRadius);
    const setUp = clampMallet(side, aimPuckX - nx * 63, aimPuckY - ny * 63);
    if (Math.hypot(paddle.x - setUp.x, paddle.y - setUp.y) < (cpu.difficulty === 'hard' ? 16 : 24)) {
      cpu.strikeUntil = state.tick + 26;
      return clampMallet(side, aimPuckX + nx * 52, aimPuckY + ny * 52);
    }
    if (Math.abs(setUp.y - aimPuckY) < 22) {
      const drift = aimPuckX - nx * 74;
      return clampMallet(side, Math.abs(paddle.x - drift) < 18 ? aimPuckX : drift, setUp.y);
    }
    return setUp;
  }

  return clampMallet(side, clamp(width / 2 + (puck.x - width / 2) * .44 + random(cpu) * profile.miss * .42,
    leftPost - 31, rightPost + 31), home);
}

export function cpuTarget(state, cpu) {
  if (state.phase === 'goal' || state.phase === 'finished') return null;
  if (cpu.lastPhase !== state.phase) {
    cpu.lastPhase = state.phase;
    cpu.strikeUntil = 0;
    cpu.nextTick = state.tick + Math.round(cpu.profile.interval / DT);
    cpu.target = null;
  }
  if (state.tick >= cpu.nextTick && state.tick >= cpu.strikeUntil) {
    cpu.target = planCPU(state, cpu);
    cpu.nextTick = state.tick + Math.max(1, Math.round(cpu.profile.interval * (1 + random(cpu) * .13) / DT));
  }
  if (!cpu.target) return null;
  const paddle = state.mallets[cpu.side], dx = cpu.target.x - paddle.x, dy = cpu.target.y - paddle.y;
  const extent = Math.hypot(dx, dy);
  const factor = extent > 0 ? Math.min(1, cpu.profile.rate * maxMalletSpeed * DT / extent) : 0;
  return {x: paddle.x + dx * factor, y: paddle.y + dy * factor};
}

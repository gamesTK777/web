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
export const RULES = Object.freeze({classic: 'classic', skill: 'skill', rush: 'rush'});
export const SIZES = Object.freeze({
  small: Object.freeze({radius: 22, speed: 1190}),
  medium: Object.freeze({radius: TABLE.malletRadius, speed: TABLE.maxMalletSpeed}),
  large: Object.freeze({radius: 35, speed: 935}),
});
export const SKILL_TIERS = Object.freeze({
  1: Object.freeze({name: 'ストップカーブ', cost: 100}),
  2: Object.freeze({name: 'スプリットショット', cost: 200}),
  3: Object.freeze({name: 'クロスストーム', cost: 300}),
});
export const availableSkillTier = charge => Number.isFinite(charge) ? Math.max(0, Math.min(3, Math.floor(charge / 100))) : 0;
export const normalizeRule = value => typeof value === 'string' && Object.hasOwn(RULES, value) ? value : 'classic';
export const normalizeSize = value => typeof value === 'string' && Object.hasOwn(SIZES, value) ? value : 'medium';

const {width, height, goalWidth, puckRadius, postRadius, maxPuckSpeed, targetScore} = TABLE;
const middle = height / 2;
const leftPost = (width - goalWidth) / 2;
const rightPost = (width + goalWidth) / 2;
const posts = [{x:leftPost, y:0}, {x:rightPost, y:0}, {x:leftPost, y:height}, {x:rightPost, y:height}];
const contactPadding = .006;
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const POWER_DURATION = Math.round(5 / DT);
const RUSH_DURATION = Math.round(14 / DT);
const POWER_SPEED = 2250;
const MAX_GAUGE = SKILL_TIERS[3].cost;
const COUNTER_CHARGE = 52;

export function clampMallet(side, x, y, size = 'medium') {
  const {radius} = SIZES[normalizeSize(size)];
  return {
    x: clamp(x, radius, width - radius),
    y: side === 0 ? clamp(y, middle + radius, height - radius)
      : clamp(y, radius, middle - radius),
  };
}

export function advanceMallet(mallet, target, side, dt = DT) {
  mallet.vx = mallet.vy = 0;
  if (!target || !Number.isFinite(target.x) || !Number.isFinite(target.y) || !(dt > 0) || !Number.isFinite(dt)) return mallet;
  const size = normalizeSize(mallet.size);
  const aim = clampMallet(side, target.x, target.y, size);
  const dx = aim.x - mallet.x, dy = aim.y - mallet.y;
  const distance = Math.hypot(dx, dy);
  if (distance < .001) return mallet;
  const fraction = Math.min(1, SIZES[size].speed * dt / distance);
  mallet.vx = dx * fraction / dt;
  mallet.vy = dy * fraction / dt;
  mallet.x += dx * fraction;
  mallet.y += dy * fraction;
  return mallet;
}

function stationary(x, y) {
  return {x, y, vx: 0, vy: 0};
}

function makePuck(state, x, y, vx = 0, vy = 0) {
  return {
    id: state.nextPuckId++, x, y, vx, vy,
    skillSide: null, skillTier: 0, specialUntil: 0,
    holdUntil: 0, holdVx: 0, holdVy: 0, guideUntil: 0, guide: null,
    lastHitSide: null, lastHitX: x, bankRewarded: false,
    cleanupAfter: 0, restWatch: null,
  };
}

function homeMallets(state) {
  state.mallets = state.sizes.map((size, side) => ({
    ...stationary(width / 2, side === 0 ? height - 112 : 112),
    size,
    radius: SIZES[size].radius,
  }));
}

function putOnRink(state) {
  state.phase = 'serve';
  state.phaseTime = 0;
  state.rushUntil = 0;
  state.cornerWatch = null;
  state.puck = makePuck(state, width / 2, middle + (state.serveSide === 0 ? 126 : -126));
  state.pucks = [state.puck];
  homeMallets(state);
}

export function createMatch({firstServe = 0, rule = 'classic', sizes = ['medium', 'medium']} = {}) {
  const state = {
    tick: 0, score: [0, 0], serveSide: firstServe === 1 ? 1 : 0, winner: null, events: [], eventId: 0, nextPuckId: 0,
    rule: normalizeRule(rule), sizes: [normalizeSize(sizes?.[0]), normalizeSize(sizes?.[1])],
    skill: [0, 1].map(() => ({charge: 0, armedUntil: 0, tier: 0, lastChargeTick: -120, lastBankTick: -120})),
    rushUsed: false, rushUntil: 0,
  };
  putOnRink(state);
  return state;
}

function emit(state, type, x, y, speed, detail) {
  if ((type === 'hit' || type === 'wall' || type === 'post') && state.events.slice(-5).some(e =>
    e.type === type && e.puckId === detail?.puckId && e.side === detail?.side && state.tick - e.tick < 3 &&
    Math.hypot(e.x - x, e.y - y) < puckRadius + 5)) return;
  state.events.push({id: ++state.eventId, tick: state.tick, type, x, y, speed, ...detail});
  if (state.events.length > 32) state.events.splice(0, state.events.length - 32);
}

export function activateSkill(state, side) {
  const gauge = state.skill?.[side], mallet = state.mallets[side];
  const tier = availableSkillTier(gauge?.charge);
  if (state.rule === 'classic' || !tier || !mallet ||
      gauge.armedUntil > state.tick || !['serve', 'play', 'rush'].includes(state.phase)) return false;
  gauge.charge -= SKILL_TIERS[tier].cost;
  gauge.tier = tier;
  gauge.armedUntil = state.tick + POWER_DURATION;
  emit(state, 'arm', mallet.x, mallet.y, 0, {side, tier});
  return true;
}

function startRush(state) {
  state.phase = 'rush';
  state.rushUsed = true;
  state.rushUntil = state.tick + RUSH_DURATION;
  state.cornerWatch = null;
  homeMallets(state);
  // The release gives both ends three incoming pucks. The untouched entries
  // head away from the openings, leaving the result to the players.
  const launches = [
    [-137, -58, -153, -298], [0, -86, 171, -237], [137, -60, 137, -287],
    [136, 55, 167, 289], [0, 90, -168, 249], [-138, 62, -140, 302],
  ];
  const direction = state.serveSide === 1 ? 1 : -1;
  state.pucks = launches.map(([x, y, vx, vy]) =>
    makePuck(state, width / 2 + x * direction, middle + y * direction, vx * direction, vy * direction));
  state.puck = state.pucks[0];
  emit(state, 'rush', width / 2, middle, 0, {count: state.pucks.length});
}

function addCharge(state, side, amount) {
  const gauge = state.skill[side];
  const previous = gauge.charge;
  gauge.charge = Math.min(MAX_GAUGE, gauge.charge + amount);
  return gauge.charge - previous;
}

function markSkill(state, puck, side, tier, seconds = 2.1) {
  puck.skillSide = side;
  puck.skillTier = tier;
  puck.specialUntil = state.tick + Math.round(seconds / DT);
}

function discardGuidance(puck) {
  puck.holdUntil = 0;
  puck.holdVx = puck.holdVy = 0;
  puck.guideUntil = 0;
  puck.guide = null;
}

function clearSkill(puck) {
  discardGuidance(puck);
  puck.specialUntil = 0;
  puck.skillTier = 0;
  puck.skillSide = null;
}

function stopCurve(state, puck, side) {
  const defender = state.mallets[1 - side];
  const targetX = defender.x < width / 2 ? rightPost - 30 : leftPost + 30;
  const targetY = side === 0 ? -puckRadius - 3 : height + puckRadius + 3;
  const controlX = clamp(puck.x + (targetX > width / 2 ? -125 : 125), 54, width - 54);
  const controlY = puck.y + (targetY - puck.y) * .46;
  const hold = Math.round(.32 / DT);
  const flight = Math.max(.57, Math.abs(targetY - puck.y) / 950);
  const startTick = state.tick + hold;
  const endTick = startTick + Math.round(flight / DT) - 1;
  puck.holdUntil = startTick;
  puck.guideUntil = endTick;
  puck.guide = {startX:puck.x, startY:puck.y, controlX, controlY, targetX, targetY, startTick, endTick};
  puck.holdVx = 2 * (controlX - puck.x) / flight;
  puck.holdVy = 2 * (controlY - puck.y) / flight;
  puck.vx = puck.vy = 0;
}

function placeExtra(state, origin, side, offsetX, offsetY) {
  const direction = side === 0 ? -1 : 1;
  for (const additional of [0, 30, -30, 60, -60, 90, -90, 120]) {
    const x = clamp(origin.x + offsetX, puckRadius + 5, width - puckRadius - 5);
    const y = clamp(origin.y + (offsetY + additional) * direction, puckRadius + 25, height - puckRadius - 25);
    if (state.pucks.some(puck => Math.hypot(x - puck.x, y - puck.y) < puckRadius * 2 + 5)) continue;
    if (state.mallets.some(mallet => Math.hypot(x - mallet.x, y - mallet.y) < puckRadius + mallet.radius + 5)) continue;
    return {x, y};
  }
  return null;
}

function addShotLanes(state, origin, side, tier) {
  const targetY = side === 0 ? -puckRadius - 3 : height + puckRadius + 3;
  const targetEdge = edge => edge < 0 ? leftPost + 42 : rightPost - 42;
  const maxPucks = state.phase === 'rush' ? 10 : 5;
  const ids = [origin.id];
  for (const edge of [-1, 1]) {
    for (const delayed of tier === 3 ? [false, true] : [false]) {
      if (state.pucks.length >= maxPucks) break;
      const spawn = placeExtra(state, origin, side, edge * (delayed ? 104 : 45), delayed ? 60 : 37);
      if (!spawn) continue;
      let targetX = targetEdge(delayed ? -edge : edge);
      if (tier === 3 && !delayed) {
        // Reflect the aim across the rail and account for the loss of lateral
        // speed at contact. Opposite banks reach the net at different times.
        const rail = edge < 0 ? puckRadius : width - puckRadius;
        targetX = rail + (rail - targetX) / .95;
      }
      const bank = tier === 3 && !delayed;
      const speed = bank ? (edge < 0 ? 1310 : 1050) : 1310;
      const ratio = speed / Math.hypot(targetX - spawn.x, targetY - spawn.y);
      const vx = (targetX - spawn.x) * ratio, vy = (targetY - spawn.y) * ratio;
      const puck = makePuck(state, spawn.x, spawn.y, delayed ? 0 : vx, delayed ? 0 : vy);
      markSkill(state, puck, side, tier);
      puck.lastHitSide = side;
      if (state.phase !== 'rush') puck.cleanupAfter = state.tick + Math.round(6 / DT);
      if (delayed) {
        puck.holdUntil = state.tick + Math.round((edge < 0 ? .24 : .47) / DT);
        puck.holdVx = vx;
        puck.holdVy = vy;
      }
      state.pucks.push(puck);
      ids.push(puck.id);
    }
  }
  if (ids.length > 1) emit(state, 'split', origin.x, origin.y, Math.hypot(origin.vx, origin.vy),
    {side, tier, puckId:origin.id, count:ids.length, puckIds:ids});
}

function removeRestingExtras(state) {
  if (state.pucks.length < 2) return;
  state.pucks = state.pucks.filter(puck => {
    if (!puck.cleanupAfter) return true;
    if (!puck.restWatch || Math.hypot(puck.x - puck.restWatch.x, puck.y - puck.restWatch.y) > 8) {
      puck.restWatch = {x:puck.x, y:puck.y, since:state.tick};
    }
    return state.tick < puck.cleanupAfter || state.tick - puck.restWatch.since < Math.round(1.2 / DT);
  });
}

function preparePowerFlight(state, puck) {
  const releasing = puck.holdUntil > 0 && state.tick >= puck.holdUntil;
  if (releasing) {
    puck.holdUntil = 0;
    puck.vx = puck.holdVx;
    puck.vy = puck.holdVy;
  }
  const guide = puck.guide;
  if (guide && state.tick >= guide.startTick && state.tick <= guide.endTick) {
    const t = (state.tick - guide.startTick + 1) / (guide.endTick - guide.startTick + 1);
    const before = 1 - t;
    const x = before * before * guide.startX + 2 * before * t * guide.controlX + t * t * guide.targetX;
    const y = before * before * guide.startY + 2 * before * t * guide.controlY + t * t * guide.targetY;
    puck.vx = (x - puck.x) / DT;
    puck.vy = (y - puck.y) / DT;
  }
  if (releasing) emit(state, 'release', puck.x, puck.y, Math.hypot(puck.vx, puck.vy),
    {tier:puck.skillTier, side:puck.skillSide, puckId:puck.id});
  if (puck.specialUntil && state.tick >= puck.specialUntil) clearSkill(puck);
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
    // The player's own follow-through cannot cancel a set curve or send a
    // delayed lane early. Opposing mallets and other pucks still collide.
    if (path.side === puck.skillSide && (puck.holdUntil > 0 || puck.guide)) continue;
    consider(sweepCircle(x - mx, y - my, vx - path.vx, vy - path.vy, puckRadius + path.radius), 'hit', {path});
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

function awardGoal(state, puck, side) {
  const speed = Math.hypot(puck.vx, puck.vy);
  state.score[side] += 1;
  state.serveSide = 1 - side;
  if (state.score[side] === targetScore) state.winner = side;
  if (state.rule !== 'classic') addCharge(state, state.serveSide, 60);
  emit(state, 'goal', puck.x, side === 0 ? 0 : height, speed,
    {side, score: state.score.slice(), puckId: puck.id, tier:puck.skillTier});
  if (state.phase === 'rush') {
    state.pucks.splice(state.pucks.indexOf(puck), 1);
    if (state.pucks.length && state.winner === null) {
      state.puck = state.pucks[0];
      return;
    }
  }
  state.phase = 'goal';
  state.phaseTime = 1;
  state.rushUntil = 0;
  puck.vx = puck.vy = 0;
  state.puck = puck;
  state.pucks = [puck];
}

function containPuck(puck) {
  // A positional correction can share an instant with either of two rails.
  puck.x = clamp(puck.x, puckRadius, width - puckRadius);
  if (puck.x <= leftPost || puck.x >= rightPost) puck.y = clamp(puck.y, puckRadius, height - puckRadius);
}

function limitPuckSpeed(puck, tick) {
  const speed = Math.hypot(puck.vx, puck.vy);
  const limit = puck.specialUntil > tick ? POWER_SPEED : maxPuckSpeed;
  if (speed <= limit) return speed;
  puck.vx *= limit / speed;
  puck.vy *= limit / speed;
  return limit;
}

function resolveContact(state, puck, contact, elapsed) {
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
  let tier = 0, counter = null;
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
    if (puck.skillTier) {
      if (puck.skillSide !== path.side && impact > 12) {
        counter = {tier:puck.skillTier, skillSide:puck.skillSide, gain:addCharge(state, path.side, COUNTER_CHARGE)};
      }
      clearSkill(puck);
    }
    if (state.rule !== 'classic' && impact >= 30) {
      const gauge = state.skill[path.side];
      tier = gauge.armedUntil > state.tick ? gauge.tier : 0;
      if (tier) {
        gauge.armedUntil = 0;
        gauge.tier = 0;
        markSkill(state, puck, path.side, tier);
        if (tier > 1) {
          const oldSpeed = Math.hypot(puck.vx, puck.vy) || 1;
          const enhancedSpeed = tier === 2 ? Math.max(1430, oldSpeed * 1.32) : clamp(oldSpeed * 1.14, 1470, 1780);
          const boost = enhancedSpeed / oldSpeed;
          puck.vx *= boost;
          puck.vy *= boost;
        }
      } else if (impact >= 74 && state.tick - gauge.lastChargeTick >= 31) {
        addCharge(state, path.side, 33 + Math.round(Math.min(1, impact / 900) * 15));
        gauge.lastChargeTick = state.tick;
      }
      puck.lastHitSide = path.side;
      puck.lastHitX = puck.x;
      puck.bankRewarded = false;
    }
  } else {
    if (puck.guide) discardGuidance(puck);
    if (state.rule !== 'classic' && type === 'wall' && impact >= 100 && !puck.bankRewarded && puck.lastHitSide !== null &&
        nx !== 0 && Math.min(puck.x, width - puck.x) <= puckRadius + 1 &&
        Math.abs(puck.x - puck.lastHitX) > 60 && state.tick - state.skill[puck.lastHitSide].lastBankTick >= 48) {
      addCharge(state, puck.lastHitSide, 12);
      state.skill[puck.lastHitSide].lastBankTick = state.tick;
      puck.bankRewarded = true;
    }
  }
  const speed = limitPuckSpeed(puck, state.tick);
  if (state.phase === 'serve' && path && impact > .35) {
    state.phase = 'play';
    emit(state, 'serve', puck.x, puck.y, speed, {side: path.side, puckId: puck.id});
  }
  const impactX = puck.x - nx * puckRadius, impactY = puck.y - ny * puckRadius;
  puck.x += nx * contactPadding;
  puck.y += ny * contactPadding;
  containPuck(puck);
  if (counter) emit(state, 'counter', impactX, impactY, speed,
    {...counter, side:path.side, puckId:puck.id});
  if (tier === 1) stopCurve(state, puck, path.side);
  if (impact > 12) {
    emit(state, tier ? 'skill' : type, impactX, impactY, speed,
      {puckId:puck.id, side:path?.side, tier:tier || puck.skillTier, impact});
  }
  if (tier > 1) addShotLanes(state, puck, path.side, tier);
}

function puckPairContact(pucks, limit) {
  let contact = null;
  for (let i = 0; i < pucks.length; i++) {
    for (let j = i + 1; j < pucks.length; j++) {
      const puck = pucks[i], peer = pucks[j];
      const time = sweepCircle(puck.x - peer.x, puck.y - peer.y, puck.vx - peer.vx, puck.vy - peer.vy, puckRadius * 2);
      if (time < limit) {
        contact = {type: 'pair', time, puck, peer};
        limit = time;
      }
    }
  }
  return contact;
}

function resolvePuckPair(puck, peer, tick) {
  const dx = puck.x - peer.x, dy = puck.y - peer.y;
  const distance = Math.hypot(dx, dy) || 1;
  const nx = dx / distance, ny = dy / distance;
  const impact = ((peer.vx - puck.vx) * nx + (peer.vy - puck.vy) * ny) * .95;
  puck.vx += impact * nx;
  puck.vy += impact * ny;
  peer.vx -= impact * nx;
  peer.vy -= impact * ny;
  if (puck.holdUntil || puck.guide) discardGuidance(puck);
  if (peer.holdUntil || peer.guide) discardGuidance(peer);
  limitPuckSpeed(puck, tick);
  limitPuckSpeed(peer, tick);
  // Equal-mass pucks pass some energy on, but the charged shot belongs to
  // the puck that the player actually struck.
  puck.x += nx * contactPadding;
  puck.y += ny * contactPadding;
  peer.x -= nx * contactPadding;
  peer.y -= ny * contactPadding;
  containPuck(puck);
  containPuck(peer);
}

function stepPucks(state, paths, pucks) {
  for (const puck of pucks) preparePowerFlight(state, puck);
  let elapsed = 0;
  for (let i = 0; i < 14 + (pucks.length - 1) * 6 && elapsed < DT; i++) {
    let contact = null;
    const remaining = DT - elapsed;
    for (const puck of pucks) {
      const encounter = firstContact(puck, paths, elapsed, contact?.time ?? remaining);
      if (encounter && (!contact || encounter.time < contact.time)) contact = {...encounter, puck};
    }
    contact = puckPairContact(pucks, contact?.time ?? remaining) ?? contact;
    const duration = contact?.time ?? DT - elapsed;
    for (const puck of pucks) {
      puck.x += puck.vx * duration;
      puck.y += puck.vy * duration;
    }
    elapsed += duration;
    if (!contact) break;
    if (contact.type === 'goal') {
      awardGoal(state, contact.puck, contact.side);
      if (state.phase === 'goal') return;
    } else if (contact.type === 'pair') {
      resolvePuckPair(contact.puck, contact.peer, state.tick);
    } else {
      resolveContact(state, contact.puck, contact, elapsed);
    }
  }
  for (const puck of pucks) {
    const speed = Math.hypot(puck.vx, puck.vy);
    const friction = speed < .75 ? 0 : Math.exp(-(speed < 140 ? .4 : .16) * DT);
    puck.vx *= friction;
    puck.vy *= friction;
  }
}

export function stepMatch(state, targets = []) {
  if (state.phase === 'finished') return state;
  state.tick += 1;
  for (const gauge of state.skill) {
    if (gauge.armedUntil && state.tick >= gauge.armedUntil) {
      gauge.armedUntil = 0;
      gauge.tier = 0;
    }
  }
  if (state.phase === 'goal') {
    state.phaseTime = Math.max(0, state.phaseTime - DT);
    if (state.phaseTime < .000001) {
      state.phaseTime = 0;
      if (state.winner !== null) state.phase = 'finished';
      else if (state.rule === 'rush' && !state.rushUsed && state.score.includes(4)) startRush(state);
      else putOnRink(state);
    }
    return state;
  }
  if (state.phase === 'rush' && state.tick >= state.rushUntil) {
    putOnRink(state);
    return state;
  }

  const paths = state.mallets.map((mallet, side) => {
    const {x, y} = mallet;
    advanceMallet(mallet, targets[side], side);
    return {side, x, y, vx: mallet.vx, vy: mallet.vy, radius: SIZES[normalizeSize(mallet.size)].radius};
  });
  if (state.phase !== 'rush' && state.pucks[0] !== state.puck) state.pucks = [state.puck];
  stepPucks(state, paths, state.pucks);
  if (state.phase === 'play') removeRestingExtras(state);
  const {puck} = state;
  // A kinematic paddle can hold the puck in a corner against both rails.
  // Give possession to that end after two seconds of a dead puck, with no point.
  const inCorner = Math.min(puck.x, width - puck.x) < puckRadius + 11 &&
    Math.min(puck.y, height - puck.y) < puckRadius + 11;
  if (state.phase === 'play' && state.pucks.length === 1 && inCorner) {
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

function chooseCPUPuck(state, side) {
  if (state.pucks.length < 2) return state.puck;
  const paddle = state.mallets[side];
  const home = side === 0 ? height : 0;
  const direction = side === 0 ? 1 : -1;
  let best = null, score = Infinity;
  for (const puck of state.pucks) {
    let priority = Math.hypot(puck.x - paddle.x, puck.y - paddle.y);
    if ((puck.y - middle) * direction < 0) priority += 250;
    const vx = puck.holdUntil ? puck.holdVx : puck.vx;
    const vy = puck.holdUntil ? puck.holdVy : puck.vy;
    if (vy * direction > 60) {
      const approach = (home - puck.y) / vy;
      const danger = Math.abs((puck.guide?.targetX ?? reflect(puck.x + vx * approach)) - width / 2);
      if (approach > 0 && approach < 1.4 && danger < goalWidth / 2 + 22) priority -= 420 - approach * 160;
    }
    if (priority < score) {
      best = puck;
      score = priority;
    }
  }
  return best ?? state.puck;
}

function planCPU(state, cpu) {
  const {side, profile} = cpu;
  const paddle = state.mallets[side];
  const foe = state.mallets[1 - side];
  const puck = chooseCPUPuck(state, side);
  const aimForSide = (x, y) => clampMallet(side, x, y, paddle.size);
  const sign = side === 0 ? 1 : -1;
  const home = side === 0 ? height - 130 : 130;
  const away = side === 0 ? 0 : height;
  const incoming = puck.vy * sign > 55;
  const interceptTime = incoming ? (home - puck.y) / puck.vy : Infinity;
  if (incoming && interceptTime > .05 && interceptTime < .92 && Math.abs(puck.vy) > 270) {
    const ahead = reflect(puck.x + puck.vx * interceptTime * profile.foresight);
    const uncertain = ahead + random(cpu) * profile.miss;
    return aimForSide(uncertain, home);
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
    const setUp = aimForSide(aimPuckX - nx * 63, aimPuckY - ny * 63);
    if (Math.hypot(paddle.x - setUp.x, paddle.y - setUp.y) < (cpu.difficulty === 'hard' ? 16 : 24)) {
      cpu.strikeUntil = state.tick + 26;
      return aimForSide(aimPuckX + nx * 52, aimPuckY + ny * 52);
    }
    if (Math.abs(setUp.y - aimPuckY) < 22) {
      const drift = aimPuckX - nx * 74;
      return aimForSide(Math.abs(paddle.x - drift) < 18 ? aimPuckX : drift, setUp.y);
    }
    return setUp;
  }

  return aimForSide(clamp(width / 2 + (puck.x - width / 2) * .44 + random(cpu) * profile.miss * .42,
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
  const factor = extent > 0 ? Math.min(1, cpu.profile.rate * SIZES[normalizeSize(paddle.size)].speed * DT / extent) : 0;
  return {x: paddle.x + dx * factor, y: paddle.y + dy * factor};
}

export function cpuWantsSkill(state, cpu) {
  const gauge = state.skill[cpu.side], tier = availableSkillTier(gauge.charge);
  if (state.rule === 'classic' || !tier || gauge.armedUntil > state.tick ||
    state.phase === 'goal' || state.phase === 'finished') return false;
  if (state.phase === 'serve' && state.serveSide !== cpu.side) return false;
  const danger = state.score[1 - cpu.side] >= 5 || state.score[cpu.side] >= 5;
  if (!danger && cpu.difficulty !== 'easy') {
    const nearNextTier = tier === 1 && gauge.charge >= 152 || tier === 2 && gauge.charge >= 251;
    if (nearNextTier || cpu.difficulty === 'hard' && tier === 1 && state.score[0] + state.score[1] < 4) return false;
  }
  const paddle = state.mallets[cpu.side];
  const puck = chooseCPUPuck(state, cpu.side);
  const front = cpu.side === 0 ? paddle.y - puck.y : puck.y - paddle.y;
  const distance = Math.hypot(puck.x - paddle.x, puck.y - paddle.y);
  return front > 15 && distance < paddle.radius + puckRadius + 38 &&
    (cpu.strikeUntil > state.tick || state.phase === 'serve' || distance < paddle.radius + puckRadius + 10);
}

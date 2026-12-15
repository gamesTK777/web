// All artwork is in eye-local coordinates. The caller moves the target and
// draws the hit effects; the eye itself stays on the aim point through recoil.
const ink = '#100f16', graphite = '#383541', paper = '#fff7dd';
const red = '#ff2136', wine = '#921429', gold = '#ffbe45';
const lights = ['#ff5943', '#50e3ff', gold];
const shadows = ['#a14a45', '#345278', '#936129'];
const paths = new Map();

function panel(c, d, color = ink, edge, width = 1) {
  if (!paths.has(d)) paths.set(d, new Path2D(d));
  const path = paths.get(d);
  c.fillStyle = color;
  c.fill(path);
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke(path);
  }
}

function ring(c, radius, color, width) {
  c.beginPath();
  c.arc(0, 0, radius, 0, Math.PI * 2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function halo(c, t, light, damage) {
  c.save();
  c.rotate(t * 0.25 + damage * 0.68);
  ring(c, 61, ink, 6);
  ring(c, 61, gold, 2.5);
  ring(c, 56, paper, 1.2);
  for (let i = 0; i < 12; i++) {
    panel(c, 'M-7-61L0-73 7-61 0-50Z', ink, paper);
    panel(c, 'M-3-61L0-69 3-61 0-55Z', i % 3 ? light : red);
    panel(c, 'M9-62L21-59 11-59Z', paper);
    c.rotate(Math.PI / 6);
  }
  c.rotate(-t * 0.5);
  c.setLineDash([16, 5, 3, 6]);
  ring(c, 51, gold, 2);
  c.restore();
}

// Each side pivots at the shoulder. The blades, fins and cheek plates use
// hard facets so the silhouettes remain readable at phone scale.
function wing(c, type, light, shade, t, damage, hit, boss) {
  c.save();
  c.translate(22, 0);
  c.rotate(Math.sin(t * 3) * 0.046 + damage * 0.075 - hit * 0.11);
  c.translate(-22, 0);
  if (boss) {
    panel(c, 'M22 2L57-50 83-57 72-38 92-39 65-7 94 28 75 23 82 42 49 33 28 13Z', ink, gold, 2);
    panel(c, 'M24-1L58-48 78-54 58-32 66-34Z M44 6L75 27 79 39 59 27Z', red);
    panel(c, 'M36-4L63-39 78-54 59-29Z M48 9L88 25 69 12Z', gold);
  }
  panel(c, 'M13-12L38-18 54-9 52 13 38 21 14 15Z', graphite, ink, 3);
  panel(c, 'M28 2L36-12 53-8 50 7 35 12Z');
  panel(c, 'M34 5L42-7 48-6 40 4Z', light);
  if (type === 0) {
    // Long swept feathers
    panel(c, 'M26-5L44-25 92-39 80-17 67-9 81-11 57 12 32 17 43-6Z', ink, paper, 1.5);
    panel(c, 'M31-8L45-24 89-37 62-21 58-15Z', paper);
    panel(c, 'M44-12L67-19 85-31 73-18 47-6Z', shade);
    panel(c, 'M44 4L76-8 63 4 45 10Z', light);
    panel(c, 'M35 13L61 10 74 24 54 19 69 34 38 24 25 10Z', ink, paper);
    panel(c, 'M44 14L61 13 70 22Z M35 17L53 24 63 31 43 24Z', light);
    panel(c, 'M55-28L60-30 55-23 51-22Z M64-31L67-32 61-25 59-25Z');
  } else if (type === 1) {
    // Forked vertical fins
    panel(c, 'M25-7L35-36 67-62 59-29 80-44 61-5 38 9Z', ink, paper, 1.5);
    panel(c, 'M34-15L39-35 64-57 49-26Z M52-12L74-37 60-8 43 2Z', light);
    panel(c, 'M39-35L64-57 42-29Z M52-12L74-37 54-6 43 2Z', paper);
    panel(c, 'M27 8L56-6 91-7 79 6 55 13 74 50 52 38 44 26 33 39Z', ink, paper, 1.5);
    panel(c, 'M43 5L61-3 87-5 76 3 56 5 46 10Z M47 19L54 17 70 45 54 35Z', paper);
    panel(c, 'M35 15L46 12 35 33Z M57 20L70 45 61 35Z', light);
    panel(c, 'M67-5L73-5 65 4 60 5Z M76-6L79-6 71 4 68 4Z');
  } else {
    // Heavy crescent shell
    panel(c, 'M26 5L33-28 61-42 88-24 92-10 73 34 49 55 63 18 55 9 39 28Z', ink, paper, 1.6);
    panel(c, 'M36-25L60-39 83-24 59-29 40-14Z M69-10L88-12 72 30 56 46 71 12Z', paper);
    panel(c, 'M46-17L60-28 83-23 75-18 63-21 53-13Z M74-5L86-10 74 20Z', shade);
    panel(c, 'M56-6L69-14 63-2 68 9 56 1 48 13 41 13Z M71 12L73 28 59 41Z', light);
    panel(c, 'M69 1L87-4 84 2 70 6Z M70 9L83 5 81 10 70 13Z');
  }
  if (damage > 0.48) panel(c, 'M61-28L54-13 61-16 45 3 52-10 47-8Z', red, ink);
  c.restore();
}

function face(c, type, light, shade, boss, damage, hit) {
  const armor = type === 1 && !boss ? graphite : paper;
  const trim = boss ? gold : light;
  panel(c, 'M-27-17L-13-32H13L27-17 31 7 14 35 0 44-14 35-31 7Z', ink, paper, 1.5);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    if (boss) {
      panel(c, 'M6-16L13-37 28-41 46-66 45-37 28-15Z', ink, paper, 1.5);
      panel(c, 'M10-18L17-34 31-38 44-60 39-37 25-23Z', gold);
      panel(c, 'M31-38L44-60 31-32 15-23Z', paper);
      panel(c, 'M22 15L40 18 46 53 28 43Z', ink, gold, 2);
      panel(c, 'M30 25L37 23 43 48Z', red);
    }
    panel(c, 'M0 11L22 4 20 27 11 38 0 42Z', graphite);
    panel(c, 'M3 18L14 12 8 26 3 29Z M2 33L8 30 6 35 2 37Z', trim);
    c.translate(hit * 2 + damage * 1.6, hit * -2);
    panel(c, 'M9 18L20 11 26-4 37-9 32 16 24 21 19 35 13 28Z', armor, ink, 2.4);
    panel(c, 'M19 15L27 9 34-4 30 14 22 19 19 30Z', shade);
    panel(c, 'M13 20L21 14 16 25Z', red);
    panel(c, 'M2-19L14-30 46-30 34-6 16 6 8-4Z', armor, ink, 3);
    panel(c, 'M11-17L39-26 34-16 17-9Z', trim);
    panel(c, 'M13-13L35-19 27-10 15-5Z');
    panel(c, 'M28-20L39-26 35-17 28-14Z', paper);
    if (damage > (side < 0 ? 0.27 : 0.72)) {
      panel(c, 'M22-31L25-24 20-21 27-17 23-8 21-16 14-20 21-25Z', ink);
    }
    c.restore();
  }
  panel(c, 'M0-39L18-25 11-12 0-5-11-12-18-25Z', ink, paper, 1.5);
  panel(c, 'M0-36L13-25 0-11-13-25Z', trim);
  panel(c, 'M0-31L7-25 0-17-7-25Z', ink);
  panel(c, 'M0-29L3-25 0-21-3-25Z', paper);
}

function lens(c, time, damage, hit) {
  const pulse = Math.sin(time * (5 + damage * 7));
  ring(c, 13, ink, 11);
  ring(c, 14, hit > 0.5 ? paper : wine, 3);
  const bloom = c.createRadialGradient(0, 0, 2, 0, 0, 28 + pulse * 2);
  bloom.addColorStop(0, '#fff3a3');
  bloom.addColorStop(0.27, hit > 0.6 ? paper : red);
  bloom.addColorStop(0.51, '#f1082baa');
  bloom.addColorStop(1, '#ed003300');
  c.fillStyle = bloom;
  c.fillRect(-31, -31, 62, 62);
  ring(c, 11 + pulse * 0.45, red, 2);
  c.scale(1 + hit * 0.7, 1);
  panel(c, 'M-46 0L0-2 42 0 0 2Z', red);
  panel(c, 'M-20 0L-3-2 0-8 3-2 18 0 3 2 0 8-3 2Z', '#fffde8');
}

export function sentinel(c, time, stage, variant, boss, damage, recoil) {
  const type = (stage + variant) % 3;
  const light = lights[stage], shade = shadows[stage];
  c.save();
  c.lineJoin = 'round';
  if (boss) halo(c, time, light, damage);
  c.rotate(-0.045 + recoil * 0.09);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    wing(c, type, light, shade, time + side * 0.09, damage, recoil, boss);
    c.restore();
  }
  face(c, type, light, shade, boss, damage, recoil);
  lens(c, time, damage, recoil);
  c.restore();
}

/** Three.js r180 pose survey. Run on the seven local, self-contained Thimble GLBs. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { AnimationMixer, REVISION, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const models = ['sparse', 'feet', 'upper', 'both', 'cover-run', 'launch', 'Thimble'];
const jobs = ['cold', 'stop', 'disable', 'handoff', 'tick', 'retire'];
const actions = ['Rest', 'Run'];
const dt = 1 / 60;
const frames = Array.from({ length: 24 }, (_, i) => i);
const packed = [];
const ids = new Map();

function index(values) {
  // Round the observations once to binary32, as in the companion player probe.
  const row = values.map(Math.fround);
  assert(row.length === 32 && row.every(Number.isFinite));
  const key = JSON.stringify(row);
  if (!ids.has(key)) {
    ids.set(key, ids.size);
    packed.push(...row);
  }
  return ids.get(key);
}

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function inventory(bytes, gltf) {
  const meta = gltf.parser.json;
  const offset = 28 + bytes.readUInt32LE(12);
  function view(i) {
    const a = meta.accessors[i];
    const b = meta.bufferViews[a.bufferView];
    assert(!a.byteOffset && !b.byteStride && a.componentType === 5126);
    return bytes.subarray(offset + b.byteOffset, offset + b.byteOffset + b.byteLength);
  }
  return actions.map(name => {
    const clip = gltf.animations.find(c => c.name === name);
    const origin = meta.animations.find(c => c.name === name);
    const data = origin.samplers.flatMap(s => [view(s.input), view(s.output)]);
    assert.equal(origin.channels.length, clip.tracks.length);
    const tracks = clip.tracks.map(track => {
      assert([2, 97].includes(track.times.length));
      return [track.name, track.times.length];
    });
    return { name, tracks, data: digest(Buffer.concat(data)) };
  });
}

function actor(gltf) {
  const root = gltf.scene.clone(true);
  const mixer = new AnimationMixer(root);
  const clip = id => gltf.animations.find(c => c.name === actions[id]);
  const joint = name => {
    const node = root.getObjectByName(name);
    assert(node, name);
    return node;
  };
  const hips = joint('Hips'), head = joint('Head'), chest = joint('Chest');
  const boots = ['Boot_Near', 'Boot_Far'].map(joint);
  const knees = ['Knee_Near', 'Knee_Far'].map(joint);
  const at = (node, x = 0, y = 0, z = 0) => new Vector3(x, y, z).applyMatrix4(node.matrixWorld);
  const axes = p => [p.x * 1000, -p.z * 1000, p.y * 1000];
  const feet = x => boots.flatMap(b => axes(at(b, x)));
  const gaps = () => boots.map((b, i) => 1000 * at(knees[i], 0, -.01084).distanceTo(at(b, 0, .00686)));

  function read(short = false) {
    root.updateMatrixWorld(true);
    const soles = feet(.00312);
    if (short) return [...soles, ...gaps()];
    return [
      ...axes(at(hips)), ...axes(at(head)), ...axes(at(head, .02504, -.00486)),
      ...soles, ...feet(-.00507), ...feet(.01131), ...axes(chest.position), ...gaps(),
    ];
  }

  function start(which, id, step) {
    const action = which.clipAction(clip(id)).play();
    action.time = step * (id === 0 ? 4 : 1) / 60;
    return action;
  }

  return { root, mixer, read, start };
}

function single(gltf, job, dest, leave, arrive, display) {
  // New scene and mixer for every pair. No pending timers or prior visits.
  const { root, mixer, start, read } = actor(gltf);
  let player = mixer;
  if (job !== 'cold') {
    const old = start(mixer, 1 - dest, leave);
    mixer.update(0);
    if (job === 'stop' || job === 'retire') {
      old.stop();
      assert(!old.isScheduled() && old.time === 0);
      assert.equal(index(read()), display);
    } else {
      old.enabled = false;
      assert(old.isScheduled());
      if (job === 'tick') {
        mixer.update(0);
        assert.equal(index(read()), display);
      }
    }
    if (job === 'handoff' || job === 'tick' || job === 'retire') {
      player = new AnimationMixer(root);
    }
  }
  start(player, dest, arrive);
  player.update(0);
  return index(read());
}

function survey(gltf, name, bytes) {
  const display = index(actor(gltf).read());
  const observed = {};
  for (const job of jobs) {
    const rows = [];
    for (const dest of [0, 1]) {
      for (const leave of job === 'cold' ? [-1] : frames) {
        for (const arrive of frames) {
          rows.push(single(gltf, job, dest, leave, arrive, display));
        }
      }
    }
    observed[job] = rows;
  }
  return { name, sha256: digest(bytes), clips: inventory(bytes, gltf), display, observed };
}

export function transitions(gltf, afterSample) {
  const extra = [];
  for (const dest of [0, 1]) {
    const { mixer, read, start } = actor(gltf);
    const action = start(mixer, dest, 0);
    for (let i = 0; i < 192; ++i) {
      // Alternate nominal key times and half intervals.
      action.time = i * (dest === 0 ? 1.6 : .4) / 192;
      mixer.update(0);
      extra.push(...read(true).slice(6));
    }
  }
  for (const faded of [false, true]) {
    for (const dest of [0, 1]) {
      for (const leave of faded ? frames : [-1]) {
        for (const arrive of frames) {
          const { root, mixer, start, read } = actor(gltf);
          if (faded) {
            const old = start(mixer, 1 - dest, leave);
            mixer.update(0);
            const next = start(mixer, dest, arrive);
            old.crossFadeTo(next, .1, false);
          } else {
            start(mixer, dest, arrive);
          }
          // At sample zero the old action is still at full weight in the fade.
          // Both clocks then advance one tick per observation. No time warping.
          for (let k = 0; k <= 6; ++k) {
            mixer.update(k ? dt : 0);
            const snapshot = read(true);
            extra.push(...snapshot);
            if (faded && afterSample && k > 0 && k < 6) afterSample(root, read, snapshot);
          }
        }
      }
    }
  }
  assert(extra.every(Number.isFinite));
  return extra;
}

async function main() {
  const [directory, flag, out] = process.argv.slice(2);
  if (!directory || process.argv.length !== (flag ? 5 : 3) || (flag && (flag !== '--write' || !out))) {
    throw new Error('Usage: node sample.mjs LOCAL_GLB_DIRECTORY [--write NEW_FILE.gz]');
  }
  assert.equal(REVISION, '180', 'Use the recorded Three.js revision for this comparison.');
  const files = [];
  let extra;
  for (const name of models) {
    const bytes = await readFile(join(directory, name + '.glb'));
    const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const gltf = await new GLTFLoader().parseAsync(data, '');
    files.push(survey(gltf, name, bytes));
    if (name === 'Thimble') extra = transitions(gltf);
    console.log(name, 'done');
  }
  const header = Buffer.from(JSON.stringify({ three: REVISION, rows: ids.size, files }) + '\n');
  const samples = Buffer.alloc(4 * (packed.length + extra.length));
  let offset = 0;
  for (const row of [packed, extra]) {
    for (const value of row) {
      offset = samples.writeFloatLE(value, offset);
    }
  }
  const raw = Buffer.concat([header, samples]);
  if (out) {
    const compressed = gzipSync(raw, { level: 9 });
    await writeFile(out, compressed, { flag: 'wx' });
    console.log(ids.size, 'unique marker sets,', compressed.length, 'bytes');
  } else {
    const known = gunzipSync(await readFile(new URL('./rows.gz', import.meta.url)));
    assert(known.equals(raw), 'Recomputed records differ. Use --write for an independent copy.');
    console.log('Marker sets, gaps, clip inventories and input hashes agree byte for byte.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();

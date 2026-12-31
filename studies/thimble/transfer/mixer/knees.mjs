/** Follow-up on Thimble only. Preserve the blended boots, adjust the leg angles. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { REVISION, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { transitions } from './sample.mjs';

const axis = new Vector3(0, 0, 1);

// The exported legs pivot about +Z. Both local segments point down along -Y.
// Hold both new rotations only for the duration of the inspection or render.
export function withAttachedLegs(root, inspect) {
  root.updateMatrixWorld(true);
  const legs = ['Near', 'Far'].map(side => {
    const hip = root.getObjectByName('Hip_' + side);
    const knee = root.getObjectByName('Knee_' + side);
    const boot = root.getObjectByName('Boot_' + side);
    const ankle = boot.localToWorld(new Vector3(0, .00686, 0));
    const target = hip.parent.worldToLocal(ankle).sub(hip.position);
    const upper = -knee.position.y, lower = .01084;
    const span = Math.hypot(target.x, target.y);
    assert(Math.abs(target.z) < 1e-9 && !knee.position.x && !knee.position.z);
    if (!(Math.abs(upper - lower) < span && span < upper + lower)) {
      throw new RangeError('Boot outside reachable interval');
    }
    const line = Math.atan2(target.x, -target.y);
    const bend = Math.acos((span**2 - upper**2 - lower**2) / (2 * upper * lower));
    const offset = Math.atan2(lower * Math.sin(bend), upper + lower * Math.cos(bend));
    return {
      hip, knee, target, angle: line + offset, bend,
      original: [hip.quaternion.clone(), knee.quaternion.clone()],
      before: knee.getWorldPosition(new Vector3()),
    };
  });
  try {
    for (const l of legs) {
      l.hip.quaternion.setFromAxisAngle(axis, l.angle);
      l.knee.quaternion.setFromAxisAngle(axis, -l.bend);
    }
    root.updateMatrixWorld(true);
    return inspect(legs);
  } finally {
    // Avoid leaving a manual override on an animated property between mixer ticks.
    for (const l of legs) {
      l.hip.quaternion.copy(l.original[0]);
      l.knee.quaternion.copy(l.original[1]);
    }
    root.updateMatrixWorld(true);
  }
}

async function main() {
  const [directory, flag, out] = process.argv.slice(2);
  if (!directory || process.argv.length !== (flag ? 5 : 3) || (flag && (flag !== '--write' || !out))) {
    throw new Error('Usage: node knees.mjs LOCAL_GLB_DIRECTORY [--write NEW_FILE.gz]');
  }
  const bytes = await readFile(join(directory, 'Thimble.glb'));
  const gltf = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '',
  );
  const base = gunzipSync(await readFile(new URL('./rows.gz', import.meta.url)));
  const breakAt = base.indexOf(10);
  const header = JSON.parse(base.subarray(0, breakAt));
  assert.equal(REVISION, header.three);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), header.files.at(-1).sha256);

  const records = [];
  const timeline = transitions(gltf, (root, read, before) => {
    withAttachedLegs(root, legs => {
      const corrected = read(true);
      assert.deepEqual(corrected.slice(0, 6), before.slice(0, 6));
      legs.forEach((l, i) => {
        const change = l.before.distanceTo(l.knee.getWorldPosition(new Vector3()));
        records.push(l.target.x * 1000, l.target.y * 1000, l.angle,
                     change * 1000, corrected[6+i]);
      });
    });
    assert.deepEqual(read(true), before);
  });
  // All uncorrected poses and both control paths must still match the original run.
  const control = base.subarray(breakAt + 1 + 128 * header.rows);
  assert.equal(control.length, 4 * timeline.length);
  timeline.forEach((v, i) => assert.equal(Math.fround(v), control.readFloatLE(4 * i)));

  const raw = Buffer.alloc(4 * records.length);
  records.forEach((v, i) => raw.writeFloatLE(v, 4 * i));
  if (out) {
    const compressed = gzipSync(raw, { level: 9 });
    await writeFile(out, compressed, { flag: 'wx' });
    console.log(records.length / 5, 'solves,', compressed.length, 'bytes');
  } else {
    const known = gunzipSync(await readFile(new URL('./knees.gz', import.meta.url)));
    assert(known.equals(raw), 'Ankle correction data changed');
    console.log('Target vectors, rotations, knee movements and gaps agree.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();

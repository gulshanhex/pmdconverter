import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computePageGeometry,
  computePlacementAndMargins,
  MAX_TWIPS_W,
  MAX_TWIPS_H,
  twipsToMm,
  twipsToIn,
} from 'pmd-converter/geometry';
import { resolveImageTargetGeometry } from '../src/features/image-converter/page-sizing.js';

test('computePageGeometry calculates A4 twips and scales oversized pages when requested', () => {
  const a4 = computePageGeometry({ width: 595.2756, height: 841.8898 }, true);
  assert.equal(a4.width, 11906);
  assert.equal(a4.height, 16838);
  assert.equal(a4.scaled, false);
  assert.equal(a4.fitScale, 1);
  assert.ok(a4.maxSafeDpi >= 140 && a4.maxSafeDpi <= 300);

  const huge = computePageGeometry({ width: 3000, height: 4000 }, true);
  assert.equal(huge.scaled, true);
  assert.ok(huge.width <= MAX_TWIPS_W);
  assert.ok(huge.height <= MAX_TWIPS_H);
  assert.ok(huge.fitScale < 1);

  assert.throws(() => computePageGeometry({ width: 0, height: 100 }, true), /zero dimensions/);
});

test('computePlacementAndMargins aligns full, uniform, margins, and template boxes', () => {
  const sample = { ref: [0, -8419, 11904, 8419], shape: [1417, -7284, 10778, 7466] };

  const full = computePlacementAndMargins(sample, 11906, 16838, 'full');
  assert.deepEqual(full.marginBox, [0, -8419, 11906, 8419]);
  assert.deepEqual(full.imageBox, [0, -8419, 11906, 8419]);

  const uniform = computePlacementAndMargins(sample, 11906, 16838, 'uniform');
  assert.deepEqual(uniform.marginBox, [720, -8419 + 720, 11906 - 720, 8419 - 720]);
  assert.ok(uniform.imageBox[0] >= uniform.marginBox[0] && uniform.imageBox[2] <= uniform.marginBox[2]);

  const margins = computePlacementAndMargins(sample, 16838, 11906, 'margins');
  assert.ok(margins.imageBox[2] - margins.imageBox[0] < 16838);
  assert.ok(margins.imageBox[3] - margins.imageBox[1] < 11906);

  assert.equal(Math.round(twipsToIn(1440)), 1);
  assert.ok(Math.abs(twipsToMm(11906) - 210) < 0.02);
});

test('resolveImageTargetGeometry sizes auto aspect ratio and preset orientation', () => {
  const auto = resolveImageTargetGeometry(1500, 1000, { pagePreset: 'auto', dpiPreset: '150' });
  assert.equal(auto.width, 14400);
  assert.equal(auto.height, 9600);

  const sizes = { '11906,16838': '01-blank-a4-portrait.pmd' };
  const landscapeOnA4 = resolveImageTargetGeometry(1600, 900, { pagePreset: 'a4-portrait' }, sizes);
  assert.equal(landscapeOnA4.width, 16838);
  assert.equal(landscapeOnA4.height, 11906);
});

// An editor's explicit page size is authoritative, even when the raster rounds to a square.
test('explicit editor dimensions preserve exact orientation', () => {
  const g=resolveImageTargetGeometry(100,100,{pagePreset:'studio-custom',presetTwips:[4001,4000]});
  assert.equal(g.width,4001);assert.equal(g.height,4000);
});

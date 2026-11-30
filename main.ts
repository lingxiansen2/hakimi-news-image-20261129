/**
 * Offline deterministic entrypoint for the 29 November 2026 world-news broadsheet.
 * Validates the pre-rendered 1024x1024 PNG artifact using Node 22 stdlib primitives
 * and copies it cleanly into MAKEFUN_OUTPUT_DIR (defaulting to /output).
 */

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_ARTIFACT_BYTES = 1_048_576;
const MAX_DIMENSION_PX = 1024;
const PNG_MAGIC_BYTES = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

interface PngMetadata {
  bytes: number;
  width: number;
  height: number;
}

/**
 * Inspect a PNG file's byte length and IHDR header dimensions.
 * Throws a descriptive error if the file is missing, invalid, or exceeds limits.
 */
function verifyPngArtifact(pngPath: string): PngMetadata {
  const stats = statSync(pngPath);
  const bytes = stats.size;
  if (bytes === 0 || bytes > MAX_ARTIFACT_BYTES) {
    throw new Error(`entry.png size ${bytes} bytes is outside allowed range (1..${MAX_ARTIFACT_BYTES})`);
  }

  const raw = readFileSync(pngPath);
  if (raw.length < 24) {
    throw new Error('entry.png is truncated before the PNG IHDR chunk');
  }

  const hasValidMagic = PNG_MAGIC_BYTES.every((expected, idx) => raw[idx] === expected);
  if (!hasValidMagic || raw.subarray(12, 16).toString('ascii') !== 'IHDR') {
    throw new Error('entry.png does not begin with a valid PNG signature and IHDR chunk');
  }

  const width = raw.readUInt32BE(16);
  const height = raw.readUInt32BE(20);
  if (width < 1 || height < 1 || width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX) {
    throw new Error(`entry.png dimensions ${width}x${height} exceed ${MAX_DIMENSION_PX}x${MAX_DIMENSION_PX}`);
  }

  return { bytes, width, height };
}

function main(): void {
  const entryDir = dirname(fileURLToPath(import.meta.url));
  const sourcePng = resolve(entryDir, 'entry.png');
  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

  const meta = verifyPngArtifact(sourcePng);
  mkdirSync(outDir, { recursive: true });
  const targetPng = join(outDir, 'entry.png');
  copyFileSync(sourcePng, targetPng);

  console.log(`Published ${targetPng} (${meta.width}x${meta.height}, ${meta.bytes} bytes)`);
}

main();

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmod, copyFile, mkdir, mkdtemp, readFile, rm, utimes } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export const archiveName = 'CHMURNIK-LABORATORIUM-5-STORIES.zip';

// Keep the phone's "Select All" limited to exactly the five approved images.
export async function makeDownload(site, images) {
  const names = images.map(({ file }) => basename(file));
  assert.equal(names.length, 5);
  for (const [index, name] of names.entries()) {
    assert.match(name, /^0[1-5]-[a-z0-9-]+\.png$/);
    assert.equal(Number(name.slice(0, 2)), index + 1);
  }
  const temp = await mkdtemp(join(tmpdir(), 'chmurnik-lab-stories-'));
  const directory = join(temp, 'stories');
  const archive = join(temp, archiveName);
  try {
    await mkdir(directory);
    const date = new Date('2026-12-10T12:00:00Z');
    for (const [i, name] of names.entries()) {
      const file = join(directory, name);
      await copyFile(join(site, images[i].file), file);
      await chmod(file, 0o644);
      await utimes(file, date, date);
    }
    execFileSync('zip', ['-q', '-X', '-0', archive, ...names],
      { cwd: directory, env: { ...process.env, TZ: 'UTC' } });
    execFileSync('unzip', ['-t', archive]);
    const entries = execFileSync('unzip', ['-Z1', archive], { encoding: 'utf8' }).trim().split('\n');
    assert.deepEqual(entries, names);
    for (const [i, name] of entries.entries()) {
      const bytes = execFileSync('unzip', ['-p', archive, name], { maxBuffer: 12 * 1024 * 1024 });
      assert.equal(sha256(bytes), images[i].sha256, name);
    }
    const zip = await readFile(archive);
    await copyFile(archive, join(site, archiveName));
    return { file: archiveName, entries, bytes: zip.length, sha256: sha256(zip) };
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

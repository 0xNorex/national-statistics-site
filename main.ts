/**
 * make.fun submission entrypoint.
 *
 * This program publishes the static site held in app/ together with screenshots/ into the run's output directory,
 * then hands that directory to the vendored dossier builder for the judge's summary. It is plain Node (no build
 * step, standard library only). Before touching the output it validates the source against the scorer's limits so
 * a bad entry stops with a readable error instead of a half-written directory.
 */

import { copyFileSync, lstatSync, mkdirSync, readdirSync, readlinkSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import type { Dirent } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

/** The scorer's limits; buildDossier receives this very object, so the pre-flight and the dossier cannot disagree. */
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourceApp = join(entryDir, 'app');
const sourceShots = join(entryDir, 'screenshots');
const targetApp = join(outputDir, 'app');
const targetShots = join(outputDir, 'screenshots');

/** What a recursive walk saw in one directory tree. */
interface Counts {
  entries: number;
  files: number;
  bytes: number;
}

/** A screenshot's name and size, as the dossier will count it. */
interface Screenshot {
  name: string;
  bytes: number;
}

const noCounts = (): Counts => ({ entries: 0, files: 0, bytes: 0 });

/** Stop the run with a message naming the problem. */
function fail(reason: string): never {
  console.error(`this entry cannot be published: ${reason}`);
  process.exit(1);
}

/** The text of an unknown thrown value, for error messages. */
function reasonOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/** Code-unit ordering, so every machine walks a directory the same way. */
function byName(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** lstat with a readable failure. */
function inspect(path: string): ReturnType<typeof lstatSync> {
  try {
    return lstatSync(path);
  } catch (err) {
    fail(`${path}: cannot be examined (${reasonOf(err)})`);
  }
}

/** A directory's entries, sorted by name, with a readable failure. */
function list(path: string): Dirent[] {
  try {
    return readdirSync(path, { withFileTypes: true }).sort((a, b) => byName(a.name, b.name));
  } catch (err) {
    fail(`${path}: cannot be listed (${reasonOf(err)})`);
  }
}

/**
 * Walk a tree, counting every directory and file entry the way the dossier's cap counts them and summing the regular
 * files' sizes. Refuses anything that is not a plain file or directory (the dossier does too). The limits are checked
 * while walking, so an oversized tree is reported as soon as it crosses one.
 */
function measureTree(root: string, label: string): Counts {
  const counts = noCounts();
  const pending: string[] = [''];

  while (pending.length > 0) {
    const rel = pending.pop()!;
    const abs = rel === '' ? root : join(root, rel);
    const where = rel === '' ? label : `${label}/${rel}`;
    for (const item of list(abs)) {
      const childRel = rel === '' ? item.name : `${rel}/${item.name}`;
      const childAbs = join(root, childRel);
      const info = inspect(childAbs);
      counts.entries += 1;

      if (info.isDirectory()) {
        pending.push(childRel);
      } else if (info.isFile()) {
        counts.files += 1;
        counts.bytes += info.size;
      } else {
        fail(`${label}/${childRel}: only plain files and folders are allowed, not links or special files`);
      }

      if (counts.entries > caps.app_max_files) {
        fail(`${where}: the tree already has ${counts.entries} entries, over the ${caps.app_max_files} allowed for app/`);
      }
      if (counts.bytes > caps.app_max_bytes) {
        fail(`${where}: the files already come to ${counts.bytes} bytes, over the ${caps.app_max_bytes} allowed for app/`);
      }
    }
  }

  return counts;
}

/**
 * Validate the source screenshots and return them in name order, or null when there is no screenshots/ directory at
 * all (the dossier builder then reports the missing images itself). Only regular files whose names do not start with
 * a dot count, exactly as the dossier counts them.
 */
function collectScreenshots(root: string): Screenshot[] | null {
  let rootInfo: ReturnType<typeof lstatSync>;
  try {
    rootInfo = lstatSync(root);
  } catch {
    return null;
  }
  if (!rootInfo.isDirectory()) fail('screenshots/ is not a folder');
  if (rootInfo.isSymbolicLink()) fail('screenshots/ is a link, not a plain folder');

  const found: Screenshot[] = [];
  for (const item of list(root)) {
    if (item.name.startsWith('.')) continue;
    if (item.isDirectory()) continue;
    if (!item.isFile()) fail(`screenshots/${item.name}: only plain image files are allowed`);
    const info = inspect(join(root, item.name));
    if (info.size > caps.screenshots.max_bytes) {
      fail(`screenshots/${item.name} is ${info.size} bytes, over the ${caps.screenshots.max_bytes} allowed per image`);
    }
    found.push({ name: item.name, bytes: info.size });
  }

  if (found.length === 0) fail('screenshots/ holds no images: the first by name is the cover, so at least one is needed');
  if (found.length > caps.screenshots.max) {
    fail(`screenshots/ holds ${found.length} images, over the ${caps.screenshots.max} allowed`);
  }
  return found.sort((a, b) => byName(a.name, b.name));
}

/**
 * Recursively copy a tree into an existing destination, creating folders as needed and overwriting files that are
 * already there. Symbolic links are recreated as links rather than followed.
 */
function copyTree(from: string, to: string): Counts {
  const counts = noCounts();

  const walk = (srcDir: string, dstDir: string): void => {
    for (const item of list(srcDir)) {
      const src = join(srcDir, item.name);
      const dst = join(dstDir, item.name);
      const info = inspect(src);

      if (info.isDirectory()) {
        try {
          mkdirSync(dst, { recursive: true });
        } catch (err) {
          fail(`${dst}: cannot create folder (${reasonOf(err)})`);
        }
        counts.entries += 1;
        walk(src, dst);
        continue;
      }

      if (info.isFile()) {
        try {
          copyFileSync(src, dst);
        } catch (err) {
          fail(`${src}: cannot be copied to ${dst} (${reasonOf(err)})`);
        }
        counts.entries += 1;
        counts.files += 1;
        counts.bytes += info.size;
        continue;
      }

      if (info.isSymbolicLink()) {
        let linked = '';
        try {
          linked = readlinkSync(src);
          unlinkSync(dst);
        } catch {
          // Nothing to replace, or the read failed; symlinkSync below reports a real problem.
        }
        try {
          symlinkSync(linked, dst);
        } catch (err) {
          fail(`${src}: cannot be linked at ${dst} (${reasonOf(err)})`);
        }
        counts.entries += 1;
        continue;
      }

      fail(`${src}: only plain files and folders can be published`);
    }
  };

  walk(from, to);
  return counts;
}

/** Publish the entry and write the dossier. */
function main(): void {
  // ---------------------------------------------------------------- pre-flight
  const appInfo = inspect(sourceApp);
  if (!appInfo.isDirectory()) fail('app/ is not a folder');

  const pageInfo = inspect(join(sourceApp, 'index.html'));
  if (!pageInfo.isFile()) fail('app/index.html is missing: the site has to start at that page');

  const appMeasured = measureTree(sourceApp, 'app/');
  const screenshots = collectScreenshots(sourceShots);

  // ---------------------------------------------------------------- copy
  try {
    mkdirSync(outputDir, { recursive: true });
  } catch (err) {
    fail(`${outputDir}: cannot create the output folder (${reasonOf(err)})`);
  }

  const appCopied = copyTree(sourceApp, targetApp);
  try {
    mkdirSync(targetShots, { recursive: true });
  } catch (err) {
    fail(`${targetShots}: cannot create the screenshots folder (${reasonOf(err)})`);
  }
  const shotsCopied = screenshots === null ? noCounts() : copyTree(sourceShots, targetShots);

  // The caps apply to what the dossier will actually read, so re-check the published app (it can hold older files).
  measureTree(targetApp, 'app/ in the output');

  // ---------------------------------------------------------------- dossier
  let dossierBytes: Uint8Array;
  try {
    dossierBytes = buildDossier(outputDir, caps);
  } catch (err) {
    fail(`the dossier builder rejected this entry (${reasonOf(err)})`);
  }
  const dossierPath = join(outputDir, 'dossier.json');
  try {
    writeFileSync(dossierPath, dossierBytes);
  } catch (err) {
    fail(`${dossierPath}: cannot be written (${reasonOf(err)})`);
  }

  // ---------------------------------------------------------------- summary
  console.log(`published to ${outputDir}`);
  console.log(`  app/          ${appCopied.files} files, ${appCopied.entries - appCopied.files} folders, ${appCopied.bytes} bytes (source: ${appMeasured.entries} entries, ${appMeasured.bytes} bytes)`);
  console.log(`  screenshots/  ${shotsCopied.files} files, ${shotsCopied.bytes} bytes`);
  if (screenshots === null) {
    console.log('  cover         none (no screenshots/ folder)');
  } else {
    console.log(`  cover         ${screenshots[0]!.name} (${screenshots[0]!.bytes} bytes)`);
    for (const shot of screenshots.slice(1)) console.log(`  screenshot    ${shot.name} (${shot.bytes} bytes)`);
  }
  console.log(`  dossier.json  ${dossierBytes.length} bytes`);
}

main();

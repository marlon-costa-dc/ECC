'use strict';
/**
 * Tests for scripts/lib/path-safety.js — the install-state containment guard
 * that fixes arbitrary file write/delete via attacker-controlled install-state
 * (GHSA-hfpv-w6mp-5g95).
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const {
  assertWithinTrustedRoot,
  isWithinRoot,
  realpathNearestExisting
} = require('../../scripts/lib/path-safety');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS ${name}`);
    passed += 1;
  } catch (error) {
    console.log(`  FAIL ${name}`);
    console.log(`    ${error.message}`);
    failed += 1;
  }
}

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'path-safety-root-'));
const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'path-safety-out-'));

try {
  test('allows a path inside the trusted root', () => {
    const p = path.join(root, '.cursor', 'rules', 'x.md');
    // Returns the canonicalized path (symlinks like /var -> /private/var resolved).
    assert.doesNotThrow(() => assertWithinTrustedRoot(p, root, 'repair'));
    assert.ok(assertWithinTrustedRoot(p, root, 'repair').endsWith(path.join('.cursor', 'rules', 'x.md')));
    assert.strictEqual(isWithinRoot(p, root), true);
  });

  test('allows the root itself', () => {
    assert.strictEqual(isWithinRoot(root, root), true);
  });

  test('allows a non-existent destination beneath a non-existent trusted root', () => {
    const futureRoot = path.join(root, 'future-root');
    const futureDestination = path.join(futureRoot, 'session-data', 'session.json');
    assert.strictEqual(isWithinRoot(futureDestination, futureRoot), true);
    assert.strictEqual(
      assertWithinTrustedRoot(futureDestination, futureRoot, 'write'),
      realpathNearestExisting(futureDestination)
    );
  });

  test('canonicalizes the nearest existing ancestor for a non-existent trusted root', () => {
    const realParent = fs.mkdtempSync(path.join(os.tmpdir(), 'path-safety-real-'));
    const linkedParent = path.join(
      os.tmpdir(),
      `path-safety-link-${process.pid}-${Date.now()}`
    );

    try {
      fs.symlinkSync(realParent, linkedParent, 'dir');
    } catch {
      console.log('    (symlink unsupported on this platform; skipping)');
      fs.rmSync(realParent, { recursive: true, force: true });
      return;
    }

    try {
      const futureRoot = path.join(linkedParent, '.cursor', 'ecc');
      const futureDestination = path.join(futureRoot, 'session-data', 'session.json');
      assert.strictEqual(isWithinRoot(futureDestination, futureRoot), true);
      assert.strictEqual(
        assertWithinTrustedRoot(futureDestination, futureRoot, 'write'),
        path.join(
          fs.realpathSync(realParent),
          '.cursor',
          'ecc',
          'session-data',
          'session.json'
        )
      );
    } finally {
      // Unlink the directory symlink itself. Node 24 rejects rmSync() here
      // with EISDIR even though older supported runtimes accepted it.
      fs.unlinkSync(linkedParent);
      fs.rmSync(realParent, { recursive: true, force: true });
    }
  });

  test('returns the same canonical destination that was checked for containment', () => {
    const destination = path.join(root, 'single-canonicalization.txt');
    const originalRealpathSync = fs.realpathSync.native;
    let destinationCanonicalizations = 0;
    fs.writeFileSync(destination, 'safe\n');

    fs.realpathSync.native = function countedRealpathSync(candidatePath, options) {
      if (path.resolve(candidatePath) === path.resolve(destination)) {
        destinationCanonicalizations += 1;
      }
      return originalRealpathSync.call(fs, candidatePath, options);
    };

    try {
      assert.strictEqual(
        assertWithinTrustedRoot(destination, root, 'write'),
        originalRealpathSync(destination)
      );
    } finally {
      fs.realpathSync.native = originalRealpathSync;
    }

    assert.strictEqual(destinationCanonicalizations, 1);
  });

  if (process.platform !== 'win32') {
    test('resolves a parent segment after a symlink for an existing destination', () => {
      const sourceDir = path.join(root, 'source');
      const alias = path.join(outside, 'project-source');
      const destination = path.join(root, 'source-parent.txt');
      fs.mkdirSync(sourceDir);
      fs.symlinkSync(sourceDir, alias, 'dir');
      fs.writeFileSync(destination, 'trusted source\n');
      const candidate = `${alias}/../source-parent.txt`;

      assert.strictEqual(fs.readFileSync(candidate, 'utf8'), 'trusted source\n');
      assert.strictEqual(
        assertWithinTrustedRoot(candidate, root, 'repair'),
        fs.realpathSync.native(destination)
      );
      assert.strictEqual(isWithinRoot(candidate, root), true);
      assert.strictEqual(isWithinRoot(destination, `${alias}/..`), true);
    });

    test('resolves a parent segment after a symlink before appending a future destination', () => {
      const sourceDir = path.join(root, 'future-source');
      const alias = path.join(outside, 'future-project-source');
      fs.mkdirSync(sourceDir);
      fs.symlinkSync(sourceDir, alias, 'dir');
      const candidate = `${alias}/../new/nested/source.js`;

      assert.strictEqual(fs.existsSync(candidate), false);
      assert.strictEqual(
        assertWithinTrustedRoot(candidate, root, 'write'),
        path.join(fs.realpathSync.native(root), 'new', 'nested', 'source.js')
      );
      assert.strictEqual(isWithinRoot(candidate, root), true);
      assert.strictEqual(fs.existsSync(candidate), false);
    });

    test('refuses an existing destination reached outside the root through a symlink parent', () => {
      const outsideDir = path.join(outside, 'nested');
      const alias = path.join(root, 'outside-nested');
      fs.mkdirSync(outsideDir);
      fs.symlinkSync(outsideDir, alias, 'dir');
      fs.writeFileSync(path.join(outside, 'protected.txt'), 'outside source\n');
      const candidate = `${alias}/../protected.txt`;

      assert.strictEqual(fs.readFileSync(candidate, 'utf8'), 'outside source\n');
      assert.strictEqual(isWithinRoot(candidate, root), false);
      assert.throws(
        () => assertWithinTrustedRoot(candidate, root, 'uninstall'),
        /outside the install root/
      );
    });

    test('refuses a future destination reached outside the root through a symlink parent', () => {
      const outsideDir = path.join(outside, 'future-nested');
      const alias = path.join(root, 'future-outside-nested');
      fs.mkdirSync(outsideDir);
      fs.symlinkSync(outsideDir, alias, 'dir');
      const candidate = `${alias}/../new/nested/untrusted.js`;

      assert.strictEqual(fs.existsSync(candidate), false);
      assert.strictEqual(isWithinRoot(candidate, root), false);
      assert.throws(
        () => assertWithinTrustedRoot(candidate, root, 'write'),
        /outside the install root/
      );
      assert.strictEqual(fs.existsSync(candidate), false);
    });
  }

  test('refuses an absolute path outside the root', () => {
    const evil = path.join(outside, 'PWNED.txt');
    assert.throws(() => assertWithinTrustedRoot(evil, root, 'repair'), /outside the install root/);
    assert.strictEqual(isWithinRoot(evil, root), false);
  });

  test('refuses an escape from a non-existent trusted root', () => {
    const futureRoot = path.join(root, 'future-root');
    const evil = path.join(futureRoot, '..', 'escape.txt');
    assert.throws(() => assertWithinTrustedRoot(evil, futureRoot, 'write'), /outside the install root/);
    assert.strictEqual(isWithinRoot(evil, futureRoot), false);
  });

  test('refuses a ../ traversal escape', () => {
    const evil = path.join(root, '..', 'escape.txt');
    assert.throws(() => assertWithinTrustedRoot(evil, root, 'uninstall'), /outside the install root/);
  });

  test('refuses a symlinked intermediate directory that escapes the root', () => {
    const linkDir = path.join(root, 'link');
    try {
      fs.symlinkSync(outside, linkDir, 'dir');
    } catch {
      console.log('    (symlink unsupported on this platform; skipping)');
      return;
    }
    // root/link -> outside, so root/link/PWNED resolves outside the root.
    const evil = path.join(linkDir, 'PWNED.txt');
    assert.throws(() => assertWithinTrustedRoot(evil, root, 'repair'), /outside the install root/);
  });

  test('refuses a dangling symlinked intermediate directory', () => {
    const danglingTarget = path.join(outside, 'missing-target');
    const linkDir = path.join(root, 'dangling-link');
    try {
      fs.symlinkSync(danglingTarget, linkDir, 'dir');
    } catch {
      console.log('    (symlink unsupported on this platform; skipping)');
      return;
    }
    const evil = path.join(linkDir, 'session-data', 'session.json');
    assert.strictEqual(isWithinRoot(evil, root), false);
    assert.throws(
      () => assertWithinTrustedRoot(evil, root, 'write'),
      /outside the install root/
    );
  });

  test('refuses when no trusted root is resolved', () => {
    assert.throws(() => assertWithinTrustedRoot(path.join(root, 'x'), null, 'repair'), /no trusted install root/);
  });

  test('refuses a missing destination path', () => {
    assert.throws(() => assertWithinTrustedRoot('', root, 'repair'), /missing destination path/);
  });
} finally {
  fs.rmSync(root, { recursive: true, force: true });
  fs.rmSync(outside, { recursive: true, force: true });
}

console.log(`\nResults: Passed: ${passed}, Failed: ${failed}`);
if (failed > 0) {
  process.exit(1);
}

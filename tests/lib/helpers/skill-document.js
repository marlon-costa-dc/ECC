/**
 * Read an explicitly linked skill document without widening its source boundary.
 * Copyright (c) 2026 Datacosmos. SPDX-License-Identifier: MIT
 */
'use strict';

const fs = require('fs');
const path = require('path');

function readSkillDocument(skillPath) {
  const entry = fs.realpathSync(skillPath);
  const root = path.dirname(entry);
  const seen = new Set();

  function read(filePath) {
    const resolved = fs.realpathSync(filePath);
    const relative = path.relative(root, resolved);
    if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
      throw new Error('Skill reference escapes its root: ' + filePath);
    }
    if (seen.has(resolved)) return '';
    seen.add(resolved);

    const content = fs.readFileSync(resolved, 'utf8');
    const linked = [];
    const prose = content.replace(
      /(^|\n)(\x60{3,}|~{3,})[^\n]*\n[\s\S]*?\n\2[ \t]*(?=\n|$)/g,
      '\n'
    );
    for (const match of prose.matchAll(/\[[^\]\r\n]+\]\(([^)\s]+)\)/g)) {
      const target = match[1].split('#')[0];
      if (!target.endsWith('.md') || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
      if (resolved === entry && !/^(?:\.\/)?references\//.test(target)) continue;
      linked.push(read(path.resolve(path.dirname(resolved), target)));
    }
    return [content, ...linked].join('\n\n');
  }

  return read(skillPath);
}

module.exports = { readSkillDocument };

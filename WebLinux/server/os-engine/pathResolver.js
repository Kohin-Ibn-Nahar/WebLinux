// Turns a user-typed path into an array of path parts. Never touches the real disk.
// ".." can never go above "/", so there is no path traversal outside the user's virtual root.
exports.resolve = (cwd, input, username) => {
  let base = cwd.slice();
  let s = String(input);
  if (s === '~' || s.startsWith('~/')) { base = ['home', username]; s = s.slice(1); }
  else if (s.startsWith('/')) base = [];
  for (const seg of s.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') base.pop(); else base.push(seg);
  }
  return base;
};
exports.toString = parts => '/' + parts.join('/');
exports.fromString = s => s.split('/').filter(Boolean);

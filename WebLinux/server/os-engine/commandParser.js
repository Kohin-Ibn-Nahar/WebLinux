// Splits a command line into args + optional redirection. Supports "double" and 'single' quotes,
// > and >>. Pipes, ; && $() and backticks are NOT supported (treated as plain text).
exports.parse = line => {
  const toks = []; let cur = '', q = null, has = false;
  const push = () => { if (cur !== '' || has) toks.push({ v: cur }); cur = ''; has = false; };
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === q) q = null; else cur += c; }
    else if (c === '"' || c === "'") { q = c; has = true; }
    else if (/\s/.test(c)) push();
    else if (c === '>') { push(); let op = '>'; if (line[i + 1] === '>') { op = '>>'; i++; } toks.push({ v: op, op: true }); }
    else cur += c;
  }
  if (q) throw new Error('syntax error: unterminated quote');
  push();
  const args = []; let redir = null;
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].op) {
      const f = toks[i + 1];
      if (!f || f.op) throw new Error('syntax error: missing file after ' + toks[i].v);
      if (redir) throw new Error('syntax error: only one redirection allowed');
      redir = { op: toks[i].v, file: f.v }; i++;
    } else args.push(toks[i].v);
  }
  return { args, redir };
};

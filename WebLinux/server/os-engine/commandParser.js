
 // Splits command lines into pipeline commands and optional output redirection.
// Supports single/double quotes, |, > and >>.
// Shell operators such as ;, &&, $() and backticks are not supported.

exports.parse = line => {
  const toks = [];
  let cur = '';
  let q = null;
  let has = false;

  const push = () => {
    if (cur !== '' || has) {
      toks.push({ v: cur });
    }
    cur = '';
    has = false;
  };

  for (let i = 0; i < line.length; i++) {
    const c = line[i];

    if (q) {
      if (c === q) {
        q = null;
      } else {
        cur += c;
      }
    } else if (c === '"' || c === "'") {
      q = c;
      has = true;
    } else if (/\s/.test(c)) {
      push();
    } else if (c === '>' || c === '|') {
      push();

      let op = c;

      if (c === '>' && line[i + 1] === '>') {
        op = '>>';
        i++;
      }

      toks.push({ v: op, op: true });
    } else {
      cur += c;
    }
  }

  if (q) {
    throw new Error('syntax error: unterminated quote');
  }

  push();

  const commands = [[]];
  let redir = null;

  for (let i = 0; i < toks.length; i++) {
    const token = toks[i];

    if (token.op && token.v === '|') {
      if (!commands[commands.length - 1].length) {
        throw new Error('syntax error: empty command in pipeline');
      }

      if (redir) {
        throw new Error('syntax error: redirection must be at the end');
      }

      commands.push([]);
      continue;
    }

    if (token.op && (token.v === '>' || token.v === '>>')) {
      if (redir) {
        throw new Error('syntax error: only one redirection allowed');
      }

      const file = toks[i + 1];

      if (!file || file.op || !file.v) {
        throw new Error('syntax error: missing file after ' + token.v);
      }

      if (i + 2 !== toks.length) {
        throw new Error('syntax error: redirection must be at the end');
      }

      if (!commands[commands.length - 1].length) {
        throw new Error('syntax error: missing command before redirection');
      }

      redir = {
        op: token.v,
        file: file.v
      };

      i++;
      continue;
    }

    commands[commands.length - 1].push(token.v);
  }

  if (commands.length > 1 && !commands[commands.length - 1].length) {
    throw new Error('syntax error: empty command in pipeline');
  }

  if (commands.length === 1 && !commands[0].length && redir) {
    throw new Error('syntax error: missing command');
  }

  return {
    args: commands[0],
    commands,
    redir
  };
};

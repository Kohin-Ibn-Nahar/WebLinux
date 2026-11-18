const { parse } = require('./commandParser');
const { C, CLEAR } = require('./commandRegistry');
const { resolve, fromString } = require('./pathResolver');
const fsx = require('../services/fsService');
const History = require('../models/CommandHistory');

exports.execute = async (user, line) => {
  const ctx = { uid: user._id, username: user.username, cwd: fromString(user.cwd), open: null };
  let output = '', status = 'success', clear = false;
  try {
    const { args, redir } = parse(line);
    if (args.length) {
      const cmd = Object.prototype.hasOwnProperty.call(C, args[0]) ? C[args[0]] : null;
      if (!cmd) throw Object.assign(new Error(args[0] + ': command not found. Type help.'), { fsError: true });
      try {
        let out = await cmd[1](args.slice(1), ctx);
        if (out === CLEAR) clear = true;
        else if (redir) {
          await fsx.write(ctx.uid, resolve(ctx.cwd, redir.file, ctx.username), out + '\n', redir.op === '>>');
          out = '';
        }
        output = clear ? '' : out;
      } catch (e) { if (e.fsError && !e.message.startsWith(args[0] + ':') && !e.message.includes(': command not found')) e.message = args[0] + ': ' + e.message; throw e; }
    }
  } catch (e) {
    status = 'error';
    output = (e.fsError || /^syntax error/.test(e.message)) ? e.message : 'internal error';
    if (output === 'internal error') console.error(e);
  }
  user.cwd = '/' + ctx.cwd.join('/'); await user.save();
  if (line.trim()) await History.create({ ownerId: user._id, command: line.slice(0, 500), output: String(output).slice(0, 5000), status });
  return { output, status, clear, cwd: user.cwd, openFile: ctx.open };
};

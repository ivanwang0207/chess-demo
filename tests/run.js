// Runs every test in separate processes, as many at a time as fit while leaving some CPU cores free.
const { spawn } = require('child_process'), os = require('os'), path = require('path');
const room = Math.max(1, os.cpus().length - 2), n = Math.min(6, room);
const jobs = [['perft.js'], ['lang.js'], ...['games.js', 'content.js'].flatMap(f => Array.from({ length: n }, (_, i) => [f, `--part=${i}/${n}`]))];
const count = jobs.length, t = Date.now();
let failed = 0;
const run = ([f, ...a]) => new Promise(done => {
  const p = spawn(process.execPath, [path.join(__dirname, f), ...a]);
  let out = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', code => { process.stdout.write(out); if (code !== 0) failed++; done(); });
});
const lane = async () => { while (jobs.length) await run(jobs.shift()); };
Promise.all(Array.from({ length: Math.min(room, count) }, lane)).then(() => {
  console.log(`${failed ? failed + ' test process(es) FAILED' : 'All tests passed'} in ${((Date.now() - t) / 1000).toFixed(1)}s (${count} processes)`);
  process.exitCode = failed ? 1 : 0;
});

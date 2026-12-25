// Runs every test in parallel processes, leaving some CPU cores free so timed searches stay reliable.
const { spawn } = require('child_process'), os = require('os'), path = require('path');
const n = Math.max(1, Math.min(6, os.cpus().length - 2));
const jobs = [['perft.js'], ['lang.js'], ...Array.from({ length: n }, (_, i) => ['content.js', `--part=${i}/${n}`])];
const t = Date.now();
Promise.all(jobs.map(([f, ...a]) => new Promise(done => {
  const p = spawn(process.execPath, [path.join(__dirname, f), ...a]);
  let out = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', code => { process.stdout.write(out); done(code); });
}))).then(codes => {
  const failed = codes.filter(Boolean).length;
  console.log(`${failed ? failed + ' test process(es) FAILED' : 'All tests passed'} in ${((Date.now() - t) / 1000).toFixed(1)}s (${jobs.length} processes)`);
  process.exitCode = failed ? 1 : 0;
});

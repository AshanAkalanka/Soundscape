const { spawn } = require('child_process');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..', '..');
const python = process.env.MUSIC_AGENT_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');

function runAgent(stage, payload) {
  return new Promise((resolve, reject) => {
    const child = spawn(python, ['-m', 'music_agent'], {
      cwd: projectRoot,
      env: process.env,
      shell: false,
      windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let settled = false;
    const finish = (error, result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolve(result);
    };
    const timer = setTimeout(() => {
      child.kill();
      finish(new Error('Music agent timed out'));
    }, 35000);

    child.on('error', () => finish(new Error('Python music agent could not start')));
    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString('utf8');
      if (stdout.length > 256000) child.kill();
    });
    child.stderr.resume();
    child.on('close', (code) => {
      let result;
      try {
        result = JSON.parse(stdout);
      } catch (_) {
        return finish(new Error('Music agent returned an invalid response'));
      }
      if (code !== 0 || result.error) {
        return finish(new Error(result.error || 'Music agent failed'));
      }
      finish(null, result);
    });
    child.stdin.on('error', () => {});
    child.stdin.end(JSON.stringify({ stage, ...payload }));
  });
}

module.exports = { runAgent };

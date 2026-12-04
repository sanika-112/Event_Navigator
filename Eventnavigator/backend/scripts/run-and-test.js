const { fork } = require('child_process');
const path = require('path');
const http = require('http');

const PORT = process.env.PORT || '5000';

console.log('[Runner] Starting EventNavigator Backend Server...');

const serverProcess = fork(path.join(__dirname, '../server.js'), [], {
  cwd: path.join(__dirname, '..'),
  env: { ...process.env, PORT, NODE_ENV: 'test' },
  stdio: 'inherit',
});

const waitForServer = (retries = 40) => {
  return new Promise((resolve, reject) => {
    const attempt = (remaining) => {
      const req = http.get(`http://127.0.0.1:${PORT}/api/health`, (res) => {
        res.resume();
        if (res.statusCode === 200) {
          return resolve();
        }
        if (remaining <= 0) return reject(new Error('Server health check timed out'));
        setTimeout(() => attempt(remaining - 1), 500);
      });
      req.on('error', () => {
        if (remaining <= 0) return reject(new Error('Server failed to start in time'));
        setTimeout(() => attempt(remaining - 1), 500);
      });
    };
    attempt(retries);
  });
};

waitForServer()
  .then(() => {
    console.log('[Runner] Server initialized. Starting Workflow Verification Suite...\n');

    const testProcess = fork(path.join(__dirname, 'verify-workflows.js'), [], {
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, PORT },
      stdio: 'inherit',
    });

    testProcess.on('exit', (code) => {
      console.log(`\n[Runner] Tests finished with exit code ${code}. Stopping server...`);
      serverProcess.kill('SIGINT');
      process.exit(code);
    });
  })
  .catch((err) => {
    console.error('[Runner] Startup error:', err.message);
    serverProcess.kill('SIGINT');
    process.exit(1);
  });

// Supplemental run only. The unmodified npm test still reports its original failures.
const assert = require('node:assert/strict');
// Empty since 2026-12-15: JAKL, Walls and the proof scene now move in every 3 s window.
const known = [];
const observed = [];
for (const method of ['deepEqual', 'notEqual', 'match', 'ok', 'equal', 'doesNotMatch']) {
  const original = assert[method];
  assert[method] = (...args) => {
    try {return original(...args);} catch (error) {
      const message = args[2];
      if (!known.some(pattern => pattern.test(message))) throw error;
      observed.push(message);
      console.error('EXPECTED EXISTING FAILURE: ' + message);
    }
  };
}
process.on('exit', () => console.log('Supplemental run recorded ' + observed.length + ' existing assertion failures.'));

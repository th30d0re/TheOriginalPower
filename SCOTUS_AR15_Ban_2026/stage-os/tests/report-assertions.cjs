// Diagnostic comparison of pre-edit and current runners; npm test is unchanged.
const assert = require('node:assert/strict');
let failures = 0;
for (const method of ['equal', 'notEqual', 'deepEqual', 'notDeepEqual', 'ok', 'match', 'doesNotMatch', 'throws', 'doesNotThrow']) {
  const original = assert[method];
  assert[method] = (...args) => {
    try {return original(...args);} catch (error) {
      failures += 1;
      const message = error.message.split('\n')[0];
      console.error('ASSERTION: ' + message);
    }
  };
}
process.on('exit', () => console.error('ASSERTIONS FAILED: ' + failures));

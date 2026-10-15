const { runE2ETests } = require('./e2e_test');

runE2ETests().catch((error) => {
  console.error('Backend test suite failed:', error);
  process.exitCode = 1;
});

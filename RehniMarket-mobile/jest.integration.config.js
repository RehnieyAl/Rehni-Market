/** Jest para la suite de integración del comprador contra un backend QA local (pnpm test:integration). */
module.exports = {
  preset: "jest-expo",
  testEnvironment: "node",
  testMatch: ["<rootDir>/src/__integration__/**/*.int.test.ts"],
  setupFiles: ["<rootDir>/src/__integration__/setup.ts"],
  testTimeout: 30000,
};

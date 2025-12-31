export default {
  preset: "ts-jest/presets/default-esm",
  testEnvironment: "node",

  testTimeout: 30000,

  extensionsToTreatAsEsm: [".ts"],

  transform: {
    "^.+\\.ts$": [
      "ts-jest",
      {
        useESM: true
      }
    ]
  },

  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1"
  },

  setupFilesAfterEnv: ["<rootDir>/tests/jest.setup.ts"]
};

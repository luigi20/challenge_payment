import type { Config } from 'jest';

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],

  rootDir: 'src',

  testRegex: '.*\\.spec\\.ts$',

  transform: {
    '^.+\\.ts$': 'ts-jest',
  },

  collectCoverageFrom: ['**/*.{ts,js}', '!**/*.d.ts'],

  coverageDirectory: '../coverage',

  testEnvironment: 'node',

  moduleNameMapper: {
    '^@modules/(.*)$': '<rootDir>/modules/$1',
    '^infra/(.*)$': '<rootDir>/infra/$1',
    '^@utils/(.*)$': '<rootDir>/utils/$1',
  },
};

export default config;

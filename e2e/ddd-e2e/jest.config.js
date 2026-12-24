module.exports = {
  displayName: 'ddd-e2e',
  testEnvironment: 'node',
  preset: '../../jest.preset.js',
  globals: {
    'ts-jest': {
      tsconfig: '<rootDir>/tsconfig.spec.json',
    },
  },
  transformIgnorePatterns: ['/node_modules/', '<rootDir>/../../dist/'],
  transform: {
    '^.+\\.[tj]s$': 'ts-jest',
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../coverage/e2e/ddd-e2e',
};

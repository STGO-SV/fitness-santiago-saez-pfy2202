module.exports = {
  ...(process.platform === 'win32' ? { maxWorkers: 4 } : {}),
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/*.test.{js,jsx}'],
  extensionsToTreatAsEsm: ['.jsx'],
  testEnvironment: '<rootDir>/tests/setup/entorno.cjs',
  testEnvironmentOptions: {
    url: 'https://vitafit.invalid/',
    customExportConditions: ['node', 'node-addons'],
  },
  transform: {
    '^.+\\.jsx?$': [
      'babel-jest',
      {
        babelrc: false,
        configFile: false,
        presets: [['@babel/preset-react', { runtime: 'automatic' }]],
        plugins: ['./tests/setup/base-vite.cjs'],
      },
    ],
  },
  moduleNameMapper: {
    '\\.css$': '<rootDir>/tests/setup/estilos.js',
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup/configurar.js'],
  collectCoverageFrom: ['src/**/*.{js,jsx}'],
  coverageReporters: ['text', 'json', 'json-summary', 'html'],
  coverageThreshold: {
    global: { statements: 90, functions: 90, lines: 90, branches: 90 },
  },
}

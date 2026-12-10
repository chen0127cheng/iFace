/* Global test setup. */

// react-native-safe-area-context ships a mock for environments without native views.
jest.mock('react-native-safe-area-context', () => {
  const mock = require('react-native-safe-area-context/jest/mock')
  return mock.default ?? mock
});

// In-memory AsyncStorage for tests (the real module needs the native TurboModule).
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest'),
);

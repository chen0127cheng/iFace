/* Runs after the test framework is installed, so hooks are available. */
const AsyncStorage = require('@react-native-async-storage/async-storage').default;

beforeEach(async () => {
  await AsyncStorage.clear();
});

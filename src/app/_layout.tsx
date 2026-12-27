import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErpProvider } from '../context/ErpContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ErpProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </ErpProvider>
    </SafeAreaProvider>
  );
}

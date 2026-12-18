import '../global.css';
import { Stack } from 'expo-router';
import { AppProvider } from '../src/store/AppContext';
import GlobalNotification from '../src/components/GlobalNotification';

function RootNavigator() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F4F7FA' } }} />
      <GlobalNotification />
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootNavigator />
    </AppProvider>
  );
}

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { NotificationService } from './src/services/notifications';
import { getVapiService } from './src/services/vapi';

export default function App() {
  useEffect(() => {
    // Initialize services
    const initializeApp = async () => {
      // Request notification permissions
      await NotificationService.requestPermissions();
      
      // Initialize Vapi service
      // Replace 'your-vapi-api-key' with your actual Vapi API key
      getVapiService({ apiKey: 'your-vapi-api-key' });
    };

    initializeApp();
  }, []);

  return (
    <SafeAreaProvider>
      <AppNavigator />
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}

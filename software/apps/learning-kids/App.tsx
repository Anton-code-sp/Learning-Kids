import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppRoot } from './src/AppRoot';

export default function App() {
  // SafeAreaProvider da el tamaño de la barra de estado y de la barra de gestos del celular.
  return (
    <SafeAreaProvider>
      <AppRoot />
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}

import React from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from '../src/AuthContext';
import { StatusBar } from 'expo-status-bar';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

function CustomBackButton() {
  const router = useRouter();
  return (
    <TouchableOpacity 
      onPress={() => router.canGoBack() ? router.back() : router.replace('/home')}
      style={{ marginLeft: 10 }}
    >
      <Ionicons name="arrow-back" size={24} color="#fff" />
    </TouchableOpacity>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#1a1a2e' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          contentStyle: { backgroundColor: '#0f0f1a' },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: 'Register', headerBackTitle: 'Back' }} />
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen name="create-issue" options={{ title: 'Create Issue', headerBackTitle: 'Back' }} />
        <Stack.Screen 
          name="issue/[id]" 
          options={{ 
            title: 'Issue Details',
            headerLeft: () => <CustomBackButton />
          }} 
        />
      </Stack>
    </AuthProvider>
  );
}

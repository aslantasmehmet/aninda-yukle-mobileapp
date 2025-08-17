import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Alert, Text, TouchableOpacity } from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import DriverDashboard from './src/screens/DriverDashboard';
import ShipperDashboard from './src/screens/ShipperDashboard';
import AdminDashboard from './src/screens/AdminDashboard';
import { authService } from './src/services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Screen = 'onboarding' | 'login' | 'signup' | 'main';

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    checkInitialState();
  }, []);

  // GEÇICI DEBUG FONKSIYONU - Onboarding'i sıfırlamak için
  const resetOnboarding = async () => {
    try {
      await AsyncStorage.removeItem('onboarding_completed');
      Alert.alert('Başarılı', 'Onboarding sıfırlandı! Uygulamayı yeniden başlatın.');
    } catch (error) {
      console.error('Onboarding sıfırlama hatası:', error);
    }
  };

  const checkInitialState = async () => {
    try {
      const authenticated = await authService.isAuthenticated();
      // GEÇICI: Onboarding'i her zaman göster
      const onboardingCompleted = false; // await authService.isOnboardingCompleted();
      
      setIsAuthenticated(authenticated);
      
      if (authenticated) {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
        setCurrentScreen('main');
      } else if (!onboardingCompleted) {
        setCurrentScreen('onboarding');
      } else {
        setCurrentScreen('login');
      }
    } catch (error) {
      console.error('Initial state check error:', error);
      setCurrentScreen('login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnboardingComplete = async () => {
    try {
      await authService.setOnboardingCompleted();
      setCurrentScreen('login');
    } catch (error) {
      console.error('Onboarding completion error:', error);
      setCurrentScreen('login');
    }
  };

  const handleLoginSuccess = async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      setIsAuthenticated(true);
      setCurrentScreen('main');
    } catch (error) {
      console.error('User data fetch error:', error);
      Alert.alert('Hata', 'Kullanıcı bilgileri alınamadı');
    }
  };

  const handleSignupSuccess = async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      setIsAuthenticated(true);
      setCurrentScreen('main');
    } catch (error) {
      console.error('User data fetch error:', error);
      Alert.alert('Hata', 'Kullanıcı bilgileri alınamadı');
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      setIsAuthenticated(false);
      setUser(null);
      setCurrentScreen('login');
    } catch (error) {
      console.error('Logout error:', error);
      // Hata olsa bile çıkış yap
      setIsAuthenticated(false);
      setUser(null);
      setCurrentScreen('login');
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <StatusBar style="light" />
        <Text style={styles.loadingText}>Yükleniyor...</Text>
        {/* GEÇICI DEBUG BUTONU */}
        <TouchableOpacity 
          style={styles.debugButton} 
          onPress={resetOnboarding}
        >
          <Text style={styles.debugButtonText}>Onboarding'i Sıfırla</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isAuthenticated && currentScreen === 'main' && user) {
    // Role göre dashboard göster - Backend'den 'driver', 'user' veya 'admin' geliyor
    const isDriver = user.role === 'driver';
    const isAdmin = user.role === 'admin';
    
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        {isAdmin ? (
          <AdminDashboard navigation={{ replace: (screen: string) => {
            if (screen === 'Login') {
              handleLogout();
            }
          }}} />
        ) : isDriver ? (
          <DriverDashboard onLogout={handleLogout} />
        ) : (
          <ShipperDashboard onLogout={handleLogout} />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {currentScreen === 'onboarding' && (
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      )}
      {currentScreen === 'login' && (
        <LoginScreen 
          onNavigateToSignup={() => setCurrentScreen('signup')}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
      {currentScreen === 'signup' && (
        <SignupScreen 
          onNavigateToLogin={() => setCurrentScreen('login')}
          onSignupSuccess={handleSignupSuccess}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 18,
    marginBottom: 20,
  },
  // GEÇICI DEBUG STILI
  debugButton: {
    backgroundColor: '#FF0080',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 20,
  },
  debugButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

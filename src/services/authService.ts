// Replace the AsyncStorage import with:
import AsyncStorage from '@react-native-async-storage/async-storage';
// import { tempStorage as AsyncStorage } from './tempStorage'; // Bu satırı kaldır
import { apiService, User, LoginRequest, RegisterRequest } from './api';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user_data';
const ONBOARDING_KEY = 'onboarding_completed';

export class AuthService {
  // Token operations
  async saveToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(TOKEN_KEY, token);
    } catch (error) {
      console.error('Token kaydetme hatası:', error);
      throw new Error('Token kaydedilemedi');
    }
  }

  async getToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error('Token okuma hatası:', error);
      return null;
    }
  }

  async removeToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
    } catch (error) {
      console.error('Token silme hatası:', error);
    }
  }

  // User data operations
  async saveUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.error('Kullanıcı verisi kaydetme hatası:', error);
      throw new Error('Kullanıcı verisi kaydedilemedi');
    }
  }

  async getUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(USER_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Kullanıcı verisi okuma hatası:', error);
      return null;
    }
  }

  async removeUser(): Promise<void> {
    try {
      await AsyncStorage.removeItem(USER_KEY);
    } catch (error) {
      console.error('Kullanıcı verisi silme hatası:', error);
    }
  }

  // Onboarding operations
  async setOnboardingCompleted(): Promise<void> {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch (error) {
      console.error('Onboarding durumu kaydetme hatası:', error);
    }
  }

  async isOnboardingCompleted(): Promise<boolean> {
    try {
      const completed = await AsyncStorage.getItem(ONBOARDING_KEY);
      return completed === 'true';
    } catch (error) {
      console.error('Onboarding durumu okuma hatası:', error);
      return false;
    }
  }

  // Auth operations
  async login(credentials: LoginRequest): Promise<{ user: User; token: string }> {
    try {
      const response = await apiService.login(credentials);
      
      // Save token and user data
      await this.saveToken(response.token);
      await this.saveUser(response.user);
      
      return {
        user: response.user,
        token: response.token,
      };
    } catch (error) {
      console.error('Giriş hatası:', error);
      throw error;
    }
  }

  async register(userData: RegisterRequest): Promise<{ user: User; token: string }> {
    try {
      const response = await apiService.register(userData);
      
      // Save token and user data
      await this.saveToken(response.token);
      await this.saveUser(response.user);
      
      return {
        user: response.user,
        token: response.token,
      };
    } catch (error) {
      console.error('Kayıt hatası:', error);
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      const token = await this.getToken();
      
      if (token) {
        try {
          await apiService.logout(token);
        } catch (error) {
          console.error('Sunucu çıkış hatası:', error);
          // Continue with local logout even if server logout fails
        }
      }
      
      // Remove local data
      await this.removeToken();
      await this.removeUser();
    } catch (error) {
      console.error('Çıkış hatası:', error);
      throw error;
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const token = await this.getToken();
      
      if (!token) {
        return null;
      }
      
      try {
        const response = await apiService.getCurrentUser(token);
        await this.saveUser(response.user);
        return response.user;
      } catch (error) {
        console.error('Kullanıcı bilgisi alma hatası:', error);
        // If server request fails, return cached user data
        return await this.getUser();
      }
    } catch (error) {
      console.error('Mevcut kullanıcı alma hatası:', error);
      return null;
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await this.getToken();
      const user = await this.getUser();
      return !!(token && user);
    } catch (error) {
      console.error('Kimlik doğrulama kontrolü hatası:', error);
      return false;
    }
  }

  async checkEmail(email: string): Promise<{ exists: boolean; message: string }> {
    try {
      return await apiService.checkEmail(email);
    } catch (error) {
      console.error('Email kontrol hatası:', error);
      throw error;
    }
  }
}

export const authService = new AuthService();
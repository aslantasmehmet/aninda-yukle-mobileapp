import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Dimensions,
  Animated,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Logo } from '../components/Logo';
import { Typography } from '../constants/Typography';
import { authService } from '../services/authService';

const { width, height } = Dimensions.get('window');

type LoginStep = 'email' | 'password';

interface LoginScreenProps {
  onNavigateToSignup: () => void;
  onLoginSuccess?: () => void; // Bu prop'u ekleyelim
}

export default function LoginScreen({ onNavigateToSignup, onLoginSuccess }: LoginScreenProps) {
  const [step, setStep] = useState<LoginStep>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous rotation animation for background elements
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    );
    rotateAnimation.start();

    return () => rotateAnimation.stop();
  }, []);

  const handleEmailSubmit = async () => {
    if (!email.trim()) {
      setError('E-posta adresi gereklidir');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Geçerli bir e-posta adresi girin');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Email'in sistemde kayıtlı olup olmadığını kontrol et
      const result = await authService.checkEmail(email.trim());
      
      if (result.exists) {
        setStep('password');
      } else {
        setError('Bu email adresi ile kayıtlı kullanıcı bulunamadı.');
      }
    } catch (error) {
      console.error('Email kontrol hatası:', error);
      setError('Email kontrol edilirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    if (!password.trim()) {
      setError('Şifre gereklidir');
      return;
    }
    
    if (password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Gerçek giriş işlemi
      const response = await authService.login({
        email: email.trim(),
        password: password.trim()
      });
      
      console.log('Login successful:', response);
      Alert.alert('Başarılı!', 'Giriş yapıldı!', [
        {
          text: 'Tamam',
          onPress: () => {
            if (onLoginSuccess) {
              onLoginSuccess();
            }
          }
        }
      ]);
      
    } catch (error: any) {
      console.error('Login error:', error);
      
      let errorMessage = 'Giriş yapılırken bir hata oluştu';
      
      if (error?.error) {
        errorMessage = error.error;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (step === 'password') {
      setStep('email');
      setError('');
    }
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <LinearGradient
        colors={['#000000', '#1a1a1a', '#2d2d2d', '#000000']}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Animated Background Elements */}
        <Animated.View 
          style={[
            styles.backgroundElement1,
            {
              transform: [{ rotate }],
              opacity: fadeAnim,
            }
          ]}
        />
        <Animated.View 
          style={[
            styles.backgroundElement2,
            {
              transform: [{ rotate: rotate }],
              opacity: fadeAnim,
            }
          ]}
        />
        <Animated.View 
          style={[
            styles.backgroundElement3,
            {
              transform: [{ rotate }],
              opacity: fadeAnim,
            }
          ]}
        />

        {/* Blur Overlay */}
        <View style={styles.blurOverlay} />

        <SafeAreaView style={styles.safeArea}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Animated Logo */}
              <Animated.View 
                style={[
                  styles.logoContainer,
                  {
                    opacity: fadeAnim,
                    transform: [
                      { translateY: slideAnim },
                      { scale: scaleAnim }
                    ],
                  }
                ]}
              >
                <Logo size="large" color="#FFFFFF" />
                <Text style={styles.logoDescription}>
                  Yükünü Taşımak
                </Text>
                <Text style={styles.logoSubDescription}>
                  Artık Çok Kolay
                </Text>
              </Animated.View>

              {/* Animated Form Card */}
              <Animated.View 
                style={[
                  styles.formCard,
                  {
                    opacity: fadeAnim,
                    transform: [
                      { translateY: slideAnim },
                      { scale: scaleAnim }
                    ],
                  }
                ]}
              >
                <View style={styles.cardContent}>
                  <Text style={styles.formTitle}>
                    {step === 'email' ? 'Giriş Yap' : 'Şifrenizi Girin'}
                  </Text>

                  {error ? (
                    <Animated.View 
                      style={[
                        styles.errorContainer,
                        {
                          opacity: fadeAnim,
                        }
                      ]}
                    >
                      <Text style={styles.errorText}>{error}</Text>
                    </Animated.View>
                  ) : null}

                  {step === 'email' ? (
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={styles.input}
                        placeholder="E-posta adresiniz"
                        placeholderTextColor="#666666"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoFocus
                      />
                    </View>
                  ) : (
                    <View style={styles.inputContainer}>
                      <Text style={styles.emailDisplay}>{email}</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="Şifreniz"
                        placeholderTextColor="#666666"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        autoFocus
                      />
                    </View>
                  )}

                  <View style={styles.buttonContainer}>
                    {step === 'password' && (
                      <TouchableOpacity
                        style={styles.backButton}
                        onPress={handleBack}
                      >
                        <Text style={styles.backButtonText}>Geri</Text>
                      </TouchableOpacity>
                    )}

                    <TouchableOpacity
                      style={[
                        styles.primaryButton,
                        loading && styles.primaryButtonDisabled
                      ]}
                      onPress={step === 'email' ? handleEmailSubmit : handlePasswordSubmit}
                      disabled={loading}
                    >
                      <LinearGradient
                        colors={['#4F46E5', '#7C3AED', '#EC4899']}
                        style={styles.buttonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.primaryButtonText}>
                          {loading ? 'Yükleniyor...' : 
                           step === 'email' ? 'Devam Et' : 'Giriş Yap'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.footerContainer}>
                    <TouchableOpacity onPress={onNavigateToSignup}>
                      <Text style={styles.linkText}>
                        Hesabınız yok mu? Kayıt olun
                      </Text>
                    </TouchableOpacity>
                    {step === 'password' && (
                      <View style={styles.secondaryLinkContainer}>
                        <TouchableOpacity>
                          <Text style={styles.secondaryLinkText}>
                            Şifrenizi mi unuttunuz?
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
              </Animated.View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  backgroundElement1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(79, 70, 229, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(79, 70, 229, 0.2)',
  },
  backgroundElement2: {
    position: 'absolute',
    bottom: -150,
    left: -150,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: 'rgba(124, 58, 237, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.15)',
  },
  backgroundElement3: {
    position: 'absolute',
    top: height * 0.3,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(236, 72, 153, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(236, 72, 153, 0.12)',
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    backdropFilter: 'blur(10px)',
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoDescription: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  logoSubDescription: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: '#E5E7EB',
    textAlign: 'center',
    marginTop: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  formCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 20,
    },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 30,
    marginHorizontal: 4,
    backdropFilter: 'blur(20px)',
  },
  cardContent: {
    padding: 28,
  },
  formTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 32,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  errorContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 24,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  emailDisplay: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: '#9CA3AF',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  buttonContainer: {
    gap: 16,
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  backButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
    color: '#E5E7EB',
    textAlign: 'center',
  },
  primaryButton: {
    borderRadius: 18,
    shadowColor: '#4F46E5',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  buttonGradient: {
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  footerContainer: {
    marginTop: 28,
    alignItems: 'center',
    gap: 12,
  },
  linkText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: '#A78BFA',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  secondaryLinkContainer: {
    marginTop: 8,
  },
  secondaryLinkText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
    color: '#9CA3AF',
  },
});
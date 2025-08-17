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
  Alert,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Logo } from '../components/Logo';
import { Typography } from '../constants/Typography';
import { authService } from '../services/authService';

const { width, height } = Dimensions.get('window');

type UserType = 'shipper' | 'driver' | null;
type SignupStep = 'userType' | 'personalInfo' | 'contactInfo' | 'password' | 'details';

interface SignupData {
  userType: UserType;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  companyName?: string;
  accountType?: 'bireysel' | 'kurumsal';
  licenseNumber?: string;
  vehicleType?: string;
  vehiclePlate?: string;
}

interface SignupScreenProps {
  onNavigateToLogin: () => void;
  onSignupSuccess: () => void;
}

export default function SignupScreen({ onNavigateToLogin, onSignupSuccess }: SignupScreenProps) {
  const [step, setStep] = useState<SignupStep>('userType');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [signupData, setSignupData] = useState<SignupData>({
    userType: null,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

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

    // Continuous rotation animation
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 25000,
        useNativeDriver: true,
      })
    );
    rotateAnimation.start();

    return () => rotateAnimation.stop();
  }, []);

  const handleUserTypeSelect = (userType: UserType) => {
    setSignupData(prev => ({ ...prev, userType }));
    setStep('personalInfo');
    setError('');
  };

  const handlePersonalInfoSubmit = () => {
    if (!signupData.firstName.trim() || !signupData.lastName.trim()) {
      setError('Ad ve soyad alanları zorunludur');
      return;
    }
    setStep('contactInfo');
    setError('');
  };

  const handleContactInfoSubmit = async () => {
    if (!signupData.email.trim() || !signupData.phone.trim()) {
      setError('E-posta ve telefon alanları zorunludur');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(signupData.email)) {
      setError('Geçerli bir e-posta adresi girin');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await authService.checkEmail(signupData.email);
      if (result.exists) {
        setError('Bu e-posta adresi zaten kullanılıyor');
        setLoading(false);
        return;
      }
      
      setStep('password');
      setError('');
    } catch (error: any) {
      console.error('Email kontrol hatası:', error);
      setError(error.error || 'E-posta kontrolü yapılamadı');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = () => {
    if (signupData.password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır');
      return;
    }
    if (signupData.password !== signupData.confirmPassword) {
      setError('Şifreler eşleşmiyor');
      return;
    }
    if (signupData.userType === 'shipper' || signupData.userType === 'driver') {
      setStep('details');
    } else {
      handleSignupComplete();
    }
    setError('');
  };

  const handleDetailsSubmit = () => {
    if (signupData.userType === 'shipper') {
      if (signupData.accountType === 'kurumsal' && !signupData.companyName?.trim()) {
        setError('Kurumsal hesap için firma adı zorunludur');
        return;
      }
    } else if (signupData.userType === 'driver') {
      if (!signupData.licenseNumber?.trim() || !signupData.vehicleType?.trim() || !signupData.vehiclePlate?.trim()) {
        setError('Ehliyet numarası, araç tipi ve plaka bilgileri zorunludur');
        return;
      }
    }
    handleSignupComplete();
  };

  const handleSignupComplete = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Prepare data for backend
      const registerData = {
        name: `${signupData.firstName} ${signupData.lastName}`,
        email: signupData.email,
        password: signupData.password,
        phone: signupData.phone,
        userType: signupData.userType === 'shipper' ? 'yuk_sahibi' as const : 'sofor' as const,
        ...(signupData.userType === 'shipper' && {
          accountType: signupData.accountType,
          ...(signupData.companyName && { companyName: signupData.companyName }),
        }),
        ...(signupData.userType === 'driver' && {
          licenseNumber: signupData.licenseNumber,
          vehicleType: signupData.vehicleType,
          vehiclePlate: signupData.vehiclePlate,
        }),
      };

      const result = await authService.register(registerData);
      
      Alert.alert(
        'Başarılı!', 
        `Hoş geldiniz ${result.user.name}! Hesabınız oluşturuldu.`,
        [
          {
            text: 'Tamam',
            onPress: () => onSignupSuccess(),
          }
        ]
      );
    } catch (error: any) {
      console.error('Kayıt hatası:', error);
      setError(error.error || 'Kayıt işlemi başarısız');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    const stepOrder: SignupStep[] = ['userType', 'personalInfo', 'contactInfo', 'password', 'details'];
    const currentIndex = stepOrder.indexOf(step);
    if (currentIndex > 0) {
      setStep(stepOrder[currentIndex - 1]);
      setError('');
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 'userType': return 'Hesap Türü Seçin';
      case 'personalInfo': return 'Kişisel Bilgiler';
      case 'contactInfo': return 'İletişim Bilgileri';
      case 'password': return 'Şifre Oluşturun';
      case 'details': return signupData.userType === 'shipper' ? 'Hesap Detayları' : 'Araç Bilgileri';
      default: return 'Kayıt Ol';
    }
  };

  const getProgressPercentage = () => {
    const stepOrder: SignupStep[] = ['userType', 'personalInfo', 'contactInfo', 'password', 'details'];
    const currentIndex = stepOrder.indexOf(step);
    return ((currentIndex + 1) / stepOrder.length) * 100;
  };

  const updateSignupData = (field: keyof SignupData, value: string) => {
    setSignupData(prev => ({ ...prev, [field]: value }));
  };

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const renderUserTypeSelection = () => (
    <View style={styles.userTypeContainer}>
      <TouchableOpacity
        style={styles.userTypeButton}
        onPress={() => handleUserTypeSelect('shipper')}
        disabled={loading}
      >
        <LinearGradient
          colors={['#FF6B35', '#F7931E']}
          style={styles.userTypeGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.userTypeTitle}>Yük Sahibi</Text>
          <Text style={styles.userTypeDescription}>
            Yükünü taşıtmak istiyorsanız
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.userTypeButton}
        onPress={() => handleUserTypeSelect('driver')}
        disabled={loading}
      >
        <LinearGradient
          colors={['#7C3AED', '#EC4899']}
          style={styles.userTypeGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.userTypeTitle}>Şoför</Text>
          <Text style={styles.userTypeDescription}>
            Yük taşımak istiyorsanız
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderPersonalInfo = () => (
    <View style={styles.inputContainer}>
      <TextInput
        style={styles.input}
        placeholder="Adınız"
        placeholderTextColor="#666"
        value={signupData.firstName}
        onChangeText={(value) => updateSignupData('firstName', value)}
        autoCapitalize="words"
        editable={!loading}
      />
      <TextInput
        style={styles.input}
        placeholder="Soyadınız"
        placeholderTextColor="#666"
        value={signupData.lastName}
        onChangeText={(value) => updateSignupData('lastName', value)}
        autoCapitalize="words"
        editable={!loading}
      />
    </View>
  );

  const renderContactInfo = () => (
    <View style={styles.inputContainer}>
      <TextInput
        style={styles.input}
        placeholder="E-posta adresiniz"
        placeholderTextColor="#666"
        value={signupData.email}
        onChangeText={(value) => updateSignupData('email', value)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!loading}
      />
      <TextInput
        style={styles.input}
        placeholder="Telefon numaranız"
        placeholderTextColor="#666"
        value={signupData.phone}
        onChangeText={(value) => updateSignupData('phone', value)}
        keyboardType="phone-pad"
        editable={!loading}
      />
    </View>
  );

  const renderPasswordForm = () => (
    <View style={styles.inputContainer}>
      <TextInput
        style={styles.input}
        placeholder="Şifreniz (en az 6 karakter)"
        placeholderTextColor="#666"
        value={signupData.password}
        onChangeText={(value) => updateSignupData('password', value)}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        editable={!loading}
      />
      <TextInput
        style={styles.input}
        placeholder="Şifrenizi tekrar girin"
        placeholderTextColor="#666"
        value={signupData.confirmPassword}
        onChangeText={(value) => updateSignupData('confirmPassword', value)}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        editable={!loading}
      />
    </View>
  );

  const renderDetailsForm = () => {
    if (signupData.userType === 'shipper') {
      return (
        <View style={styles.inputContainer}>
          <View style={styles.accountTypeContainer}>
            <TouchableOpacity
              style={[
                styles.accountTypeButton,
                signupData.accountType === 'bireysel' && styles.accountTypeButtonActive
              ]}
              onPress={() => updateSignupData('accountType', 'bireysel')}
              disabled={loading}
            >
              <Text style={[
                styles.accountTypeText,
                signupData.accountType === 'bireysel' && styles.accountTypeTextActive
              ]}>
                Bireysel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.accountTypeButton,
                signupData.accountType === 'kurumsal' && styles.accountTypeButtonActive
              ]}
              onPress={() => updateSignupData('accountType', 'kurumsal')}
              disabled={loading}
            >
              <Text style={[
                styles.accountTypeText,
                signupData.accountType === 'kurumsal' && styles.accountTypeTextActive
              ]}>
                Kurumsal
              </Text>
            </TouchableOpacity>
          </View>
          
          {signupData.accountType === 'kurumsal' && (
            <TextInput
              style={styles.input}
              placeholder="Firma adı"
              placeholderTextColor="#666"
              value={signupData.companyName}
              onChangeText={(value) => updateSignupData('companyName', value)}
              autoCapitalize="words"
              editable={!loading}
            />
          )}
        </View>
      );
    } else if (signupData.userType === 'driver') {
      return (
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ehliyet numaranız"
            placeholderTextColor="#666"
            value={signupData.licenseNumber}
            onChangeText={(value) => updateSignupData('licenseNumber', value)}
            autoCapitalize="characters"
            editable={!loading}
          />
          <TextInput
            style={styles.input}
            placeholder="Araç tipi (örn: Kamyon, Kamyonet)"
            placeholderTextColor="#666"
            value={signupData.vehicleType}
            onChangeText={(value) => updateSignupData('vehicleType', value)}
            autoCapitalize="words"
            editable={!loading}
          />
          <TextInput
            style={styles.input}
            placeholder="Araç plakası"
            placeholderTextColor="#666"
            value={signupData.vehiclePlate}
            onChangeText={(value) => updateSignupData('vehiclePlate', value)}
            autoCapitalize="characters"
            editable={!loading}
          />
        </View>
      );
    }
    return null;
  };

  const getNextButtonText = () => {
    switch (step) {
      case 'userType': return 'Devam Et';
      case 'personalInfo': return 'Devam Et';
      case 'contactInfo': return 'Devam Et';
      case 'password': return signupData.userType ? 'Devam Et' : 'Kayıt Ol';
      case 'details': return 'Kayıt Ol';
      default: return 'Devam Et';
    }
  };

  const handleNextStep = () => {
    switch (step) {
      case 'personalInfo':
        handlePersonalInfoSubmit();
        break;
      case 'contactInfo':
        handleContactInfoSubmit();
        break;
      case 'password':
        handlePasswordSubmit();
        break;
      case 'details':
        handleDetailsSubmit();
        break;
    }
  };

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
              transform: [{ rotate }],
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
              {/* Progress Bar */}
              {step !== 'userType' && (
                <Animated.View 
                  style={[
                    styles.progressContainer,
                    {
                      opacity: fadeAnim,
                      transform: [{ translateY: slideAnim }],
                    }
                  ]}
                >
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { width: `${getProgressPercentage()}%` }
                      ]} 
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {Math.round(getProgressPercentage())}% Tamamlandı
                  </Text>
                </Animated.View>
              )}

              {/* Logo */}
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

              {/* Form Card */}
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
                <View style={styles.formHeader}>
                  <Text style={styles.formTitle}>{getStepTitle()}</Text>
                </View>

                {error ? (
                  <Animated.View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                  </Animated.View>
                ) : null}

                {step === 'userType' && renderUserTypeSelection()}
                {step === 'personalInfo' && renderPersonalInfo()}
                {step === 'contactInfo' && renderContactInfo()}
                {step === 'password' && renderPasswordForm()}
                {step === 'details' && renderDetailsForm()}

                {step !== 'userType' && (
                  <View style={styles.buttonContainer}>
                    <TouchableOpacity
                      style={styles.backButton}
                      onPress={handleBack}
                      disabled={loading}
                    >
                      <Text style={styles.backButtonText}>← Geri</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.primaryButton, loading && styles.disabledButton]}
                      onPress={handleNextStep}
                      disabled={loading}
                    >
                      <LinearGradient
                        colors={loading ? ['#666', '#666'] : ['#4F46E5', '#7C3AED', '#EC4899']}
                        style={styles.buttonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        <Text style={styles.primaryButtonText}>
                          {loading ? 'Yükleniyor...' : getNextButtonText()}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.loginLink}
                  onPress={onNavigateToLogin}
                  disabled={loading}
                >
                  <Text style={styles.loginLinkText}>
                    Zaten hesabınız var mı? <Text style={styles.loginLinkHighlight}>Giriş Yapın</Text>
                  </Text>
                </TouchableOpacity>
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
    backgroundColor: '#000000',
  },
  backgroundGradient: {
    flex: 1,
    position: 'relative',
  },
  backgroundElement1: {
    position: 'absolute',
    top: height * 0.1,
    left: width * 0.1,
    width: width * 0.3,
    height: width * 0.3,
    borderRadius: width * 0.15,
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  backgroundElement2: {
    position: 'absolute',
    top: height * 0.3,
    right: width * 0.1,
    width: width * 0.4,
    height: width * 0.4,
    borderRadius: width * 0.2,
    backgroundColor: 'rgba(247, 147, 30, 0.08)',
    shadowColor: '#F7931E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 25,
  },
  backgroundElement3: {
    position: 'absolute',
    bottom: height * 0.2,
    left: width * 0.2,
    width: width * 0.25,
    height: width * 0.25,
    borderRadius: width * 0.125,
    backgroundColor: 'rgba(255, 107, 53, 0.06)',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  progressContainer: {
    marginBottom: 20,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF6B35',
    borderRadius: 2,
  },
  progressText: {
    color: '#CCCCCC',
    fontSize: Typography.fontSize.sm,
    textAlign: 'center',
    marginTop: 8,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoDescription: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 16,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  logoSubDescription: {
    fontSize: Typography.fontSize.lg,
    color: '#CCCCCC',
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.8,
  },
  formCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    padding: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  formTitle: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  errorContainer: {
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(220, 53, 69, 0.3)',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: Typography.fontSize.sm,
    textAlign: 'center',
    fontWeight: Typography.fontWeight.medium,
  },
  userTypeContainer: {
    gap: 16,
    marginBottom: 24,
  },
  userTypeButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  userTypeGradient: {
    padding: 24,
    alignItems: 'center',
  },
  userTypeTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  userTypeDescription: {
    fontSize: Typography.fontSize.md,
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.9,
  },
  inputContainer: {
    gap: 16,
    marginBottom: 24,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 18,
    fontSize: Typography.fontSize.md,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  accountTypeContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  accountTypeButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  accountTypeButtonActive: {
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    borderColor: '#FF6B35',
  },
  accountTypeText: {
    color: '#CCCCCC',
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
  },
  accountTypeTextActive: {
    color: '#FF6B35',
    fontWeight: Typography.fontWeight.bold,
  },
  buttonContainer: {
    gap: 16,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  backButtonText: {
    color: '#CCCCCC',
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
  },
  primaryButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  disabledButton: {
    shadowOpacity: 0.1,
  },
  buttonGradient: {
    paddingVertical: 18,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  loginLink: {
    alignItems: 'center',
    marginTop: 24,
    paddingVertical: 16,
  },
  loginLinkText: {
    color: '#CCCCCC',
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
  },
  loginLinkHighlight: {
    color: '#FF6B35',
    fontWeight: Typography.fontWeight.bold,
  },
});
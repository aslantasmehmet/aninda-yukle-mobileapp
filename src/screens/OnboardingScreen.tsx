import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Animated,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Logo } from '../components/Logo';
import { Typography } from '../constants/Typography';

const { width, height } = Dimensions.get('window');

interface OnboardingScreenProps {
  onComplete: () => void;
}

interface SlideData {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  gradient: string[];
  accentColor: string;
}

const slides: SlideData[] = [
  {
    id: 1,
    title: "Yük Taşımacılığı",
    subtitle: "Artık Çok Kolay",
    description: "Yükünüzü güvenle taşıtın veya yük taşıyarak para kazanın. Tek platformda buluşun!",
    icon: "🚛",
    gradient: ['#FF0080', '#7928CA'],
    accentColor: '#FF0080'
  },
  {
    id: 2,
    title: "Hızlı Eşleştirme",
    subtitle: "Anında Bağlantı",
    description: "Yük sahipleri ve şoförler anında eşleşir. Zaman kaybetmeden işinizi halledin.",
    icon: "⚡",
    gradient: ['#00D4FF', '#0099FF'],
    accentColor: '#00D4FF'
  },
  {
    id: 3,
    title: "Güvenli Ödeme",
    subtitle: "Kolay İşlemler",
    description: "Güvenli ödeme sistemi ile işlemlerinizi kolayca tamamlayın. Paranız güvende!",
    icon: "💳",
    gradient: ['#00FF88', '#00CC6A'],
    accentColor: '#00FF88'
  }
];

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ),
    ]).start();
  }, [currentSlide]);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      const nextSlide = currentSlide + 1;
      setCurrentSlide(nextSlide);
      scrollViewRef.current?.scrollTo({
        x: nextSlide * width,
        animated: true,
      });
      
      // Reset animations for next slide
      fadeAnim.setValue(0);
      slideAnim.setValue(50);
      scaleAnim.setValue(0.8);
      
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const handleScroll = (event: any) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    if (slideIndex !== currentSlide) {
      setCurrentSlide(slideIndex);
    }
  };

  const renderSlide = (slide: SlideData, index: number) => (
    <View key={slide.id} style={styles.slide}>
      <Animated.View
        style={[
          styles.slideContent,
          {
            opacity: fadeAnim,
            transform: [
              { translateY: slideAnim },
              { scale: scaleAnim }
            ],
          },
        ]}
      >
        {/* Modern Icon Container with Glassmorphism */}
        <Animated.View 
          style={[
            styles.iconContainer,
            {
              shadowColor: slide.accentColor,
              shadowOpacity: glowAnim,
            }
          ]}
        >
          <LinearGradient
            colors={[
              'rgba(255, 255, 255, 0.15)',
              'rgba(255, 255, 255, 0.05)'
            ]}
            style={styles.glassEffect}
          >
            <LinearGradient
              colors={slide.gradient}
              style={styles.iconGradient}
            >
              <Text style={styles.icon}>{slide.icon}</Text>
            </LinearGradient>
          </LinearGradient>
        </Animated.View>
        
        {/* Modern Typography */}
        <View style={styles.textContainer}>
          <Text style={[styles.slideTitle, { color: slide.accentColor }]}>
            {slide.title}
          </Text>
          <Text style={styles.slideSubtitle}>{slide.subtitle}</Text>
          <View style={styles.descriptionContainer}>
            <Text style={styles.slideDescription}>{slide.description}</Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );

  const currentSlideData = slides[currentSlide];

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Modern Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Logo size="medium" color="#FFFFFF" />
          </View>
          <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
              style={styles.skipButtonGradient}
            >
              <Text style={styles.skipText}>Geç</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Slides */}
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          style={styles.scrollView}
        >
          {slides.map((slide, index) => renderSlide(slide, index))}
        </ScrollView>

        {/* Modern Dots Indicator */}
        <View style={styles.dotsContainer}>
          {slides.map((slide, index) => (
            <Animated.View
              key={index}
              style={[
                styles.dot,
                index === currentSlide && [
                  styles.activeDot,
                  { backgroundColor: currentSlideData.accentColor }
                ],
              ]}
            />
          ))}
        </View>

        {/* Ultra Modern Button */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
            <LinearGradient
              colors={currentSlideData.gradient}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.buttonContent}>
                <Text style={styles.nextButtonText}>
                  {currentSlide === slides.length - 1 ? 'Başlayalım' : 'Devam Et'}
                </Text>
                <Text style={styles.buttonIcon}>→</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // TAM SİYAH ARKA PLAN
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  logoContainer: {
    padding: 8,
  },
  skipButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  skipButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  skipText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  slideContent: {
    alignItems: 'center',
    maxWidth: 350,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    marginBottom: 48,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 30,
    elevation: 20,
  },
  glassEffect: {
    width: '100%',
    height: '100%',
    borderRadius: 70,
    padding: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  iconGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 67,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 64,
  },
  textContainer: {
    alignItems: 'center',
    width: '100%',
  },
  slideTitle: {
    fontSize: Typography.fontSize['4xl'],
    fontWeight: Typography.fontWeight.black,
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  slideSubtitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.semibold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 32,
    opacity: 0.9,
  },
  descriptionContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  slideDescription: {
    fontSize: Typography.fontSize.lg,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 28,
    fontWeight: Typography.fontWeight.normal,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 6,
    transition: 'all 0.3s ease',
  },
  activeDot: {
    width: 32,
    height: 8,
    borderRadius: 4,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  nextButton: {
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  buttonGradient: {
    paddingVertical: 20,
    paddingHorizontal: 32,
    borderRadius: 25,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginRight: 8,
  },
  buttonIcon: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
  },
});
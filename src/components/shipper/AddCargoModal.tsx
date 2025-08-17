import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { Typography } from '../../constants/Typography';
import { TURKEY_CITIES, getCitiesList, getDistrictsByCity } from '../../constants/TurkeyCities';

const { width } = Dimensions.get('window');

interface AddCargoModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (cargoData: any, isDraft: boolean) => void;
  loading: boolean;
}

// Araç Tipleri
const vehicleTypes = [
  { value: 'cekici', label: 'Çekici Tır', icon: '🚛' },
  { value: 'kirkayak', label: 'Kırk Ayak', icon: '🚚' },
  { value: 'kamyon', label: 'Kamyon', icon: '🚐' },
  { value: 'kamyon_romork', label: 'Kamyon/Römork', icon: '🚛' },
  { value: 'kamyonet', label: 'Kamyonet', icon: '🚐' },
];

// Araç Özellik Tipleri (Araç tipine göre değişecek)
const vehicleFeatures = {
  cekici: [
    { value: 'tenteli', label: 'Tenteli', icon: '🏠' },
    { value: 'tenteli_kayar_cati', label: 'Tenteli Kayar Çatı', icon: '🔄' },
    { value: 'tenteli_kayar_perde', label: 'Tenteli Kayar Perde', icon: '🎭' },
    { value: 'tenteli_yukselir_cati', label: 'Tenteli Yükselir Çatı', icon: '⬆️' },
    { value: 'frigorifik', label: 'Frigorifik', icon: '❄️' },
    { value: 'damperli', label: 'Damperli', icon: '⬇️' },
    { value: 'acik_kasa', label: 'Açık Kasa', icon: '📦' },
    { value: 'tanker', label: 'Tanker', icon: '🛢️' },
    { value: 'tanker_krom_celik', label: 'Tanker Krom Çelik', icon: '✨' },
    { value: 'tanker_aluminyum', label: 'Tanker Alüminyum', icon: '🔘' },
    { value: 'silobas', label: 'Silobas', icon: '🏗️' },
    { value: 'konteyner_tasiyici', label: 'Konteyner Taşıyıcı', icon: '📦' },
    { value: 'havuzlu_dorse', label: 'Havuzlu Dorse', icon: '🚛' },
  ],
  kirkayak: [
    { value: 'tenteli', label: 'Tenteli', icon: '🏠' },
    { value: 'tenteli_kayar_cati', label: 'Tenteli Kayar Çatı', icon: '🔄' },
    { value: 'tenteli_kayar_perde', label: 'Tenteli Kayar Perde', icon: '🎭' },
    { value: 'acik_kasa', label: 'Açık Kasa', icon: '📦' },
    { value: 'konteyner_tasiyici', label: 'Konteyner Taşıyıcı', icon: '📦' },
    { value: 'havuzlu_dorse', label: 'Havuzlu Dorse', icon: '🚛' },
  ],
  kamyon: [
    { value: 'tenteli', label: 'Tenteli', icon: '🏠' },
    { value: 'frigorifik', label: 'Frigorifik', icon: '❄️' },
    { value: 'damperli', label: 'Damperli', icon: '⬇️' },
    { value: 'acik_kasa', label: 'Açık Kasa', icon: '📦' },
    { value: 'tanker', label: 'Tanker', icon: '🛢️' },
  ],
  kamyon_romork: [
    { value: 'tenteli', label: 'Tenteli', icon: '🏠' },
    { value: 'frigorifik', label: 'Frigorifik', icon: '❄️' },
    { value: 'damperli', label: 'Damperli', icon: '⬇️' },
    { value: 'acik_kasa', label: 'Açık Kasa', icon: '📦' },
    { value: 'tanker', label: 'Tanker', icon: '🛢️' },
  ],
  kamyonet: [
    { value: 'tenteli', label: 'Tenteli', icon: '🏠' },
    { value: 'acik_kasa', label: 'Açık Kasa', icon: '📦' },
    { value: 'frigorifik', label: 'Frigorifik', icon: '❄️' },
  ],
};

// Yük Tipleri
const cargoTypes = [
  { value: 'dokme', label: 'Dökme', icon: '🌾' },
  { value: 'paletli', label: 'Paletli', icon: '📦' },
  { value: 'paket', label: 'Paket', icon: '📦' },
  { value: 'koli', label: 'Koli', icon: '📦' },
  { value: 'cuval', label: 'Çuval', icon: '🎒' },
  { value: 'sivi', label: 'Sıvı', icon: '💧' },
  { value: 'soguk_zincir', label: 'Soğuk Zincir', icon: '🧊' },
  { value: 'shoklanmis', label: 'Şoklanmış', icon: '❄️' },
  { value: 'blok_yuk', label: 'Blok Yük', icon: '🧱' },
  { value: 'parca_yuk', label: 'Parça Yük', icon: '🔧' },
  { value: 'diger', label: 'Diğer', icon: '❓' },
];

export function AddCargoModal({ visible, onClose, onSubmit, loading }: AddCargoModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [showPickupDatePicker, setShowPickupDatePicker] = useState(false);
  const [showDeliveryDatePicker, setShowDeliveryDatePicker] = useState(false);
  
  const [formData, setFormData] = useState({
    vehicleType: '',
    vehicleFeature: '',
    cargoType: '',
    cargoTypeOther: '',
    pickupLocation: {
      city: '',
      district: '',
    },
    deliveryLocation: {
      city: '',
      district: '',
    },
    pickupDate: new Date(),
    deliveryDate: new Date(),
    cargoWeight: '',
    transportFee: '',
  });

  const steps = [
    { id: 1, title: 'Araç Tipi', description: 'Araç tipini seçiniz', icon: '🚛' },
    { id: 2, title: 'Araç Özelliği', description: 'Araç özelliğini seçiniz', icon: '⚙️' },
    { id: 3, title: 'Yük Tipi', description: 'Yük tipini seçiniz', icon: '📦' },
    { id: 4, title: 'Lokasyonlar', description: 'Alış ve teslim noktaları', icon: '📍' },
    { id: 5, title: 'Tarihler', description: 'Alış ve teslim tarihleri', icon: '📅' },
    { id: 6, title: 'Yük Bilgileri', description: 'Ağırlık ve ücret', icon: '⚖️' },
  ];

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.vehicleType) {
          Alert.alert('Hata', 'Araç tipi seçiniz.');
          return false;
        }
        return true;
      case 2:
        if (!formData.vehicleFeature) {
          Alert.alert('Hata', 'Araç özelliği seçiniz.');
          return false;
        }
        return true;
      case 3:
        if (!formData.cargoType) {
          Alert.alert('Hata', 'Yük tipi seçiniz.');
          return false;
        }
        if (formData.cargoType === 'diger' && !formData.cargoTypeOther.trim()) {
          Alert.alert('Hata', 'Diğer yük tipini belirtiniz.');
          return false;
        }
        return true;
      case 4:
        if (!formData.pickupLocation.city) {
          Alert.alert('Hata', 'Alış noktası şehrini seçiniz.');
          return false;
        }
        if (!formData.deliveryLocation.city) {
          Alert.alert('Hata', 'Teslim noktası şehrini seçiniz.');
          return false;
        }
        return true;
      case 5:
        if (formData.deliveryDate <= formData.pickupDate) {
          Alert.alert('Hata', 'Teslim tarihi alış tarihinden sonra olmalıdır.');
          return false;
        }
        return true;
      case 6:
        if (!formData.cargoWeight || parseFloat(formData.cargoWeight) <= 0) {
          Alert.alert('Hata', 'Geçerli bir yük miktarı giriniz.');
          return false;
        }
        if (isNaN(parseFloat(formData.cargoWeight))) {
          Alert.alert('Hata', 'Yük miktarı sayısal bir değer olmalıdır.');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleInputChange = (path: string, value: any) => {
    const keys = path.split('.');
    setFormData(prev => {
      const newData = { ...prev };
      let current: any = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < steps.length) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = (isDraft: boolean = false) => {
    if (!isDraft && !validateStep(currentStep)) {
      return;
    }

    const submitData = {
      ...formData,
      cargoType: formData.cargoType === 'diger' ? formData.cargoTypeOther : formData.cargoType,
    };

    onSubmit(submitData, isDraft);
  };

  const resetForm = () => {
    setCurrentStep(1);
    setFormData({
      vehicleType: '',
      vehicleFeature: '',
      cargoType: '',
      cargoTypeOther: '',
      pickupLocation: { city: '', district: '' },
      deliveryLocation: { city: '', district: '' },
      pickupDate: new Date(),
      deliveryDate: new Date(),
      cargoWeight: '',
      transportFee: '',
    });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const isToday = date.toDateString() === today.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();
    
    if (isToday) {
      return '🗓️ Bugün';
    } else if (isTomorrow) {
      return '📅 Yarın';
    } else {
      const dayNames = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
      const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 
                         'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
      
      const dayName = dayNames[date.getDay()];
      const day = date.getDate();
      const month = monthNames[date.getMonth()];
      const year = date.getFullYear();
      
      return `📅 ${day} ${month} ${year} (${dayName})`;
    }
  };

  const onPickupDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowPickupDatePicker(false);
    }
    
    if (selectedDate && (Platform.OS === 'ios' || event.type === 'set')) {
      setFormData(prev => ({ ...prev, pickupDate: selectedDate }));
      if (Platform.OS === 'ios') {
        setShowPickupDatePicker(false);
      }
    }
  };

  const onDeliveryDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDeliveryDatePicker(false);
    }
    
    if (selectedDate && (Platform.OS === 'ios' || event.type === 'set')) {
      setFormData(prev => ({ ...prev, deliveryDate: selectedDate }));
      if (Platform.OS === 'ios') {
        setShowDeliveryDatePicker(false);
      }
    }
  };

  const generateDateOptions = (minDate?: Date) => {
    const options = [];
    const startDate = minDate || new Date();
    
    // Bugün
    const today = new Date();
    if (!minDate || today >= minDate) {
      options.push({
        label: 'Bugün',
        date: new Date(today)
      });
    }
    
    // Yarın
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    if (!minDate || tomorrow >= minDate) {
      options.push({
        label: 'Yarın',
        date: new Date(tomorrow)
      });
    }
    
    // Sonraki 30 gün
    for (let i = 2; i <= 30; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const dayNames = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
      const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 
                         'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
      
      const dayName = dayNames[date.getDay()];
      const day = date.getDate();
      const month = monthNames[date.getMonth()];
      
      options.push({
        label: `${day} ${month} (${dayName})`,
        date: new Date(date)
      });
    }
    
    return options;
  };

  const renderProgressBar = () => {
    const progress = (currentStep / steps.length) * 100;
    
    return (
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <LinearGradient
            colors={['#3B82F6', '#1D4ED8']}
            style={[styles.progressFill, { width: `${progress}%` }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          />
        </View>
        <Text style={styles.progressText}>
          {currentStep} / {steps.length}
        </Text>
      </View>
    );
  };

  const renderStepIndicator = () => {
    return (
      <View style={styles.stepIndicatorContainer}>
        {steps.map((step, index) => (
          <View key={step.id} style={styles.stepIndicatorItem}>
            <View style={[
              styles.stepCircle,
              currentStep === step.id && styles.stepCircleActive,
              currentStep > step.id && styles.stepCircleCompleted
            ]}>
              <Text style={[
                styles.stepNumber,
                currentStep === step.id && styles.stepNumberActive,
                currentStep > step.id && styles.stepNumberCompleted
              ]}>
                {currentStep > step.id ? '✓' : step.id}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View style={[
                styles.stepLine,
                currentStep > step.id && styles.stepLineCompleted
              ]} />
            )}
          </View>
        ))}
      </View>
    );
  };

  const renderOptionCard = (option: any, isSelected: boolean, onPress: () => void) => {
    return (
      <TouchableOpacity
        style={[styles.optionCard, isSelected && styles.optionCardSelected]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={isSelected 
            ? ['#3B82F6', '#1D4ED8'] 
            : ['rgba(255, 255, 255, 0.05)', 'rgba(255, 255, 255, 0.1)']
          }
          style={styles.optionCardGradient}
        >
          <Text style={styles.optionIcon}>{option.icon}</Text>
          <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
            {option.label}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderLocationSelector = (
    title: string,
    cityValue: string,
    districtValue: string,
    onCityChange: (city: string) => void,
    onDistrictChange: (district: string) => void
  ) => {
    const citiesList = getCitiesList();
    const districtsList = cityValue ? getDistrictsByCity(cityValue) : [];

    return (
      <View style={styles.locationSection}>
        <Text style={styles.locationTitle}>{title}</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>İl</Text>
          <ScrollView style={styles.citySelector} showsVerticalScrollIndicator={false}>
            {citiesList.map((city) => (
              <TouchableOpacity
                key={city}
                style={[
                  styles.cityOption,
                  cityValue === city && styles.cityOptionSelected
                ]}
                onPress={() => {
                  onCityChange(city);
                  onDistrictChange(''); // Reset district when city changes
                }}
              >
                <Text style={[
                  styles.cityText,
                  cityValue === city && styles.cityTextSelected
                ]}>
                  {city}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {cityValue && (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>İlçe (Opsiyonel)</Text>
            <TouchableOpacity
              style={[
                styles.districtOption,
                districtValue === 'merkez' && styles.districtOptionSelected
              ]}
              onPress={() => onDistrictChange('merkez')}
            >
              <Text style={[
                styles.districtText,
                districtValue === 'merkez' && styles.districtTextSelected
              ]}>
                Merkez
              </Text>
            </TouchableOpacity>
            <ScrollView style={styles.districtSelector} showsVerticalScrollIndicator={false}>
              {districtsList.map((district) => (
                <TouchableOpacity
                  key={district}
                  style={[
                    styles.districtOption,
                    districtValue === district && styles.districtOptionSelected
                  ]}
                  onPress={() => onDistrictChange(district)}
                >
                  <Text style={[
                    styles.districtText,
                    districtValue === district && styles.districtTextSelected
                  ]}>
                    {district}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>
    );
  };

  const renderStepContent = () => {
    const currentStepData = steps[currentStep - 1];
    
    return (
      <View style={styles.stepContainer}>
        <View style={styles.stepHeader}>
          <Text style={styles.stepIcon}>{currentStepData.icon}</Text>
          <Text style={styles.stepTitle}>{currentStepData.title}</Text>
          <Text style={styles.stepDescription}>{currentStepData.description}</Text>
        </View>

        <View style={styles.stepContent}>
          {currentStep === 1 && (
            <View style={styles.optionsGrid}>
              {vehicleTypes.map((type) => 
                <View key={type.value}>
                  {renderOptionCard(
                    type,
                    formData.vehicleType === type.value,
                    () => handleInputChange('vehicleType', type.value)
                  )}
                </View>
              )}
            </View>
          )}

          {currentStep === 2 && formData.vehicleType && (
            <View style={styles.optionsGrid}>
              {vehicleFeatures[formData.vehicleType as keyof typeof vehicleFeatures]?.map((feature) =>
                <View key={feature.value}>
                  {renderOptionCard(
                    feature,
                    formData.vehicleFeature === feature.value,
                    () => handleInputChange('vehicleFeature', feature.value)
                  )}
                </View>
              )}
            </View>
          )}

          {currentStep === 3 && (
            <View>
              <View style={styles.optionsGrid}>
                {cargoTypes.map((type) =>
                  <View key={type.value}>
                    {renderOptionCard(
                      type,
                      formData.cargoType === type.value,
                      () => handleInputChange('cargoType', type.value)
                    )}
                  </View>
                )}
              </View>
              
              {formData.cargoType === 'diger' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Diğer Yük Tipi</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.cargoTypeOther}
                    onChangeText={(text) => handleInputChange('cargoTypeOther', text)}
                    placeholder="Yük tipini belirtiniz"
                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                  />
                </View>
              )}
            </View>
          )}

          {currentStep === 4 && (
            <View style={styles.locationsContainer}>
              {renderLocationSelector(
                '📍 Alış Noktası',
                formData.pickupLocation.city,
                formData.pickupLocation.district,
                (city) => handleInputChange('pickupLocation.city', city),
                (district) => handleInputChange('pickupLocation.district', district)
              )}
              
              {renderLocationSelector(
                '🎯 Teslim Noktası',
                formData.deliveryLocation.city,
                formData.deliveryLocation.district,
                (city) => handleInputChange('deliveryLocation.city', city),
                (district) => handleInputChange('deliveryLocation.district', district)
              )}
            </View>
          )}

          {currentStep === 5 && (
            <View style={styles.datesContainer}>
              <View style={styles.modernDateCard}>
                <View style={styles.dateCardHeader}>
                  <Text style={styles.dateCardIcon}>🚚</Text>
                  <View style={styles.dateCardTitleContainer}>
                    <Text style={styles.dateCardTitle}>Alış Tarihi</Text>
                    <Text style={styles.dateCardSubtitle}>Yükün alınacağı tarih</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.modernDateButton}
                  onPress={() => setShowPickupDatePicker(true)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#3B82F6', '#1D4ED8']}
                    style={styles.modernDateButtonGradient}
                  >
                    <Text style={styles.modernDateButtonText}>
                      {formatDate(formData.pickupDate)}
                    </Text>
                    <Text style={styles.dateButtonIcon}>📅</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>

              <View style={styles.modernDateCard}>
                <View style={styles.dateCardHeader}>
                  <Text style={styles.dateCardIcon}>🎯</Text>
                  <View style={styles.dateCardTitleContainer}>
                    <Text style={styles.dateCardTitle}>Teslim Tarihi</Text>
                    <Text style={styles.dateCardSubtitle}>Yükün teslim edileceği tarih</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.modernDateButton}
                  onPress={() => setShowDeliveryDatePicker(true)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    style={styles.modernDateButtonGradient}
                  >
                    <Text style={styles.modernDateButtonText}>
                      {formatDate(formData.deliveryDate)}
                    </Text>
                    <Text style={styles.dateButtonIcon}>📅</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {currentStep === 6 && (
            <View style={styles.modernCargoInfoContainer}>
              <View style={styles.modernInfoCard}>
                <View style={styles.infoCardHeader}>
                  <Text style={styles.infoCardIcon}>⚖️</Text>
                  <View style={styles.infoCardTitleContainer}>
                    <Text style={styles.infoCardTitle}>Yük Ağırlığı</Text>
                    <Text style={styles.infoCardSubtitle}>Taşınacak yükün toplam ağırlığı</Text>
                  </View>
                </View>
                <View style={styles.modernInputContainer}>
                  <TextInput
                    style={styles.modernInput}
                    value={formData.cargoWeight}
                    onChangeText={(text) => handleInputChange('cargoWeight', text)}
                    placeholder="Örn: 1500"
                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                    keyboardType="numeric"
                  />
                  <Text style={styles.inputUnit}>kg</Text>
                </View>
              </View>

              <View style={styles.modernInfoCard}>
                <View style={styles.infoCardHeader}>
                  <Text style={styles.infoCardIcon}>💰</Text>
                  <View style={styles.infoCardTitleContainer}>
                    <Text style={styles.infoCardTitle}>Taşıma Ücreti</Text>
                    <Text style={styles.infoCardSubtitle}>Opsiyonel - Beklediğiniz ücret</Text>
                  </View>
                </View>
                <View style={styles.modernInputContainer}>
                  <TextInput
                    style={styles.modernInput}
                    value={formData.transportFee}
                    onChangeText={(text) => handleInputChange('transportFee', text)}
                    placeholder="Örn: 2500"
                    placeholderTextColor="rgba(255, 255, 255, 0.5)"
                    keyboardType="numeric"
                  />
                  <Text style={styles.inputUnit}>₺</Text>
                </View>
              </View>

              <View style={styles.infoNote}>
                <Text style={styles.infoNoteIcon}>💡</Text>
                <Text style={styles.infoNoteText}>
                  Ücret belirtmezseniz, nakliyeciler size teklif verebilir.
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <LinearGradient
        colors={['#000000', '#1a1a1a', '#2d2d2d', '#000000']}
        style={styles.container}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Yeni Yük Ekle</Text>
            <View style={styles.headerSpacer} />
          </View>

          {/* Progress */}
          {renderProgressBar()}
          {renderStepIndicator()}

          {/* Content */}
          <KeyboardAvoidingView
            style={styles.content}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {renderStepContent()}
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
              <View style={styles.footerContent}>
                {currentStep > 1 && (
                  <TouchableOpacity style={styles.prevButton} onPress={handlePrev}>
                    <Text style={styles.prevButtonText}>← Geri</Text>
                  </TouchableOpacity>
                )}
                
                <View style={styles.nextButtons}>
                  {currentStep === steps.length && (
                    <TouchableOpacity
                      style={[styles.button, styles.draftButton]}
                      onPress={() => handleSubmit(true)}
                      disabled={loading}
                    >
                      <LinearGradient
                        colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
                        style={styles.buttonGradient}
                      >
                        <Text style={styles.buttonText}>Taslak Kaydet</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  )}
                  
                  <TouchableOpacity
                    style={[styles.button, styles.nextButton]}
                    onPress={currentStep === steps.length ? () => handleSubmit(false) : handleNext}
                    disabled={loading}
                  >
                    <LinearGradient
                      colors={['#3B82F6', '#1D4ED8']}
                      style={styles.buttonGradient}
                    >
                      <Text style={styles.buttonText}>
                        {currentStep === steps.length ? 'Yayınla' : 'İleri →'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>


        </SafeAreaView>

        {/* Custom Simple Date Picker for Pickup Date */}
        <Modal
          visible={showPickupDatePicker}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowPickupDatePicker(false)}
        >
          <View style={styles.customDatePickerOverlay}>
            <View style={styles.customDatePickerContainer}>
              <View style={styles.customDatePickerHeader}>
                <Text style={styles.customDatePickerTitle}>🚚 Alış Tarihi Seçin</Text>
                <TouchableOpacity 
                  onPress={() => setShowPickupDatePicker(false)}
                  style={styles.customDatePickerCloseButton}
                >
                  <Text style={styles.customDatePickerCloseText}>✕</Text>
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.dateOptionsContainer}>
                {generateDateOptions().map((dateOption, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dateOption,
                      dateOption.date.toDateString() === formData.pickupDate.toDateString() && styles.dateOptionSelected
                    ]}
                    onPress={() => {
                      setFormData(prev => ({ ...prev, pickupDate: dateOption.date }));
                      setShowPickupDatePicker(false);
                    }}
                  >
                    <Text style={[
                      styles.dateOptionText,
                      dateOption.date.toDateString() === formData.pickupDate.toDateString() && styles.dateOptionTextSelected
                    ]}>
                      {dateOption.label}
                    </Text>
                    <Text style={styles.dateOptionDate}>
                      {dateOption.date.toLocaleDateString('tr-TR')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Custom Simple Date Picker for Delivery Date */}
        <Modal
          visible={showDeliveryDatePicker}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowDeliveryDatePicker(false)}
        >
          <View style={styles.customDatePickerOverlay}>
            <View style={styles.customDatePickerContainer}>
              <View style={styles.customDatePickerHeader}>
                <Text style={styles.customDatePickerTitle}>🎯 Teslim Tarihi Seçin</Text>
                <TouchableOpacity 
                  onPress={() => setShowDeliveryDatePicker(false)}
                  style={styles.customDatePickerCloseButton}
                >
                  <Text style={styles.customDatePickerCloseText}>✕</Text>
                </TouchableOpacity>
              </View>
              
              <ScrollView style={styles.dateOptionsContainer}>
                {generateDateOptions(formData.pickupDate).map((dateOption, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dateOption,
                      dateOption.date.toDateString() === formData.deliveryDate.toDateString() && styles.dateOptionSelected
                    ]}
                    onPress={() => {
                      setFormData(prev => ({ ...prev, deliveryDate: dateOption.date }));
                      setShowDeliveryDatePicker(false);
                    }}
                  >
                    <Text style={[
                      styles.dateOptionText,
                      dateOption.date.toDateString() === formData.deliveryDate.toDateString() && styles.dateOptionTextSelected
                    ]}>
                      {dateOption.label}
                    </Text>
                    <Text style={styles.dateOptionDate}>
                      {dateOption.date.toLocaleDateString('tr-TR')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: Typography.fontWeight.bold,
  },
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 40,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    marginRight: 12,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  stepIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  stepIndicatorItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  stepCircleActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  stepCircleCompleted: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  stepNumber: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
  },
  stepNumberActive: {
    color: '#FFFFFF',
  },
  stepNumberCompleted: {
    color: '#FFFFFF',
  },
  stepLine: {
    width: 24,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 4,
  },
  stepLineCompleted: {
    backgroundColor: '#10B981',
  },
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  stepContainer: {
    paddingHorizontal: 20,
  },
  stepHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  stepIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  stepTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: Typography.fontSize.md,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  stepContent: {
    flex: 1,
  },
  optionsGrid: {
    gap: 12,
  },
  optionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 8,
  },
  optionCardSelected: {
    transform: [{ scale: 1.02 }],
  },
  optionCardGradient: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  optionIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  optionLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    color: '#FFFFFF',
    flex: 1,
  },
  optionLabelSelected: {
    fontWeight: Typography.fontWeight.bold,
  },
  locationsContainer: {
    gap: 24,
  },
  locationSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  locationTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: '#3B82F6',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: Typography.fontSize.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  citySelector: {
    maxHeight: 200,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  districtSelector: {
    maxHeight: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cityOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  cityOptionSelected: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  cityText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.md,
  },
  cityTextSelected: {
    color: '#3B82F6',
    fontWeight: Typography.fontWeight.semibold,
  },
  districtOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  districtOptionSelected: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  districtText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
  },
  districtTextSelected: {
    color: '#3B82F6',
    fontWeight: Typography.fontWeight.semibold,
  },
  warningText: {
    color: '#F59E0B',
    fontSize: Typography.fontSize.base,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  footer: {
    padding: 20,
  },
  footerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  prevButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  prevButtonText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.medium,
  },
  nextButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.base,
    fontWeight: Typography.fontWeight.semibold,
  },
  draftButton: {
    marginRight: 8,
  },
  publishButton: {},
  nextButton: {},
  // Modern Date Styles
  modernDateCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    marginBottom: 20,
  },
  dateCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  dateCardIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  dateCardTitleContainer: {
    flex: 1,
  },
  dateCardTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  dateCardSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  modernDateButton: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modernDateButtonGradient: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modernDateButtonText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    flex: 1,
  },
  dateButtonIcon: {
    fontSize: 24,
  },
  // Modern Cargo Info Styles
  modernCargoInfoContainer: {
    gap: 24,
  },
  modernInfoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  infoCardIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  infoCardTitleContainer: {
    flex: 1,
  },
  infoCardTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  infoCardSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  modernInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 4,
  },
  modernInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.medium,
    paddingVertical: 16,
    textAlign: 'center',
  },
  inputUnit: {
    color: '#3B82F6',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginLeft: 12,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  infoNoteIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  infoNoteText: {
    flex: 1,
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: Typography.fontSize.sm,
    lineHeight: 20,
  },
  datesContainer: {
    gap: 24,
  },
  // Custom Date Picker Styles
  customDatePickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  customDatePickerContainer: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  customDatePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  customDatePickerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  customDatePickerCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customDatePickerCloseText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: Typography.fontWeight.bold,
  },
  dateOptionsContainer: {
    maxHeight: 400,
  },
  dateOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  dateOptionSelected: {
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  dateOptionText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    flex: 1,
  },
  dateOptionTextSelected: {
    color: '#3B82F6',
    fontWeight: Typography.fontWeight.bold,
  },
  dateOptionDate: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: Typography.fontSize.sm,
  },
});
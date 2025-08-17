import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Logo } from '../components/Logo';
import { Typography } from '../constants/Typography';
import { authService } from '../services/authService';

const { width, height } = Dimensions.get('window');

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  licenseNumber?: string;
  vehicleType?: string;
  vehiclePlate?: string;
}

interface AvailableCargo {
  _id: string;
  title: string;
  description: string;
  category: string;
  weight: number;
  weightUnit: string;
  pickupLocation: {
    city: string;
    district: string;
    address: string;
    phone: string;
  };
  deliveryLocation: {
    city: string;
    district: string;
    address: string;
    phone: string;
  };
  pickupDate: string;
  deliveryDate: string;
  budget: {
    min: number;
    max: number;
  };
  owner: {
    _id: string;
    name: string;
    companyName?: string;
  };
  status: string;
  createdAt: string;
}

interface DriverDashboardProps {
  onLogout: () => void;
}

export default function DriverDashboard({ onLogout }: DriverDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [availableCargos, setAvailableCargos] = useState<AvailableCargo[]>([]);
  const [cargosLoading, setCargosLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'cargos'>('dashboard');
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    loadUserData();
    if (activeTab === 'cargos') {
      loadAvailableCargos();
    }
  }, [activeTab]);

  const handleAuthError = (error: any) => {
    console.error('Authentication error:', error);
    setAuthError(true);
    
    // Check if it's an authentication error
    if (error?.status === 401 || error?.error?.includes('Token') || error?.error?.includes('Erişim reddedildi')) {
      Alert.alert(
        'Oturum Süresi Doldu',
        'Oturumunuzun süresi dolmuş. Lütfen tekrar giriş yapın.',
        [
          {
            text: 'Tekrar Giriş Yap',
            onPress: async () => {
              try {
                await authService.logout();
                onLogout();
              } catch (logoutError) {
                console.error('Logout error:', logoutError);
                onLogout();
              }
            },
          },
        ]
      );
      return true;
    }
    return false;
  };

  const loadUserData = async () => {
    try {
      setAuthError(false);
      const currentUser = await authService.getCurrentUser();
      
      if (!currentUser) {
        handleAuthError({ error: 'Kullanıcı bilgisi bulunamadı' });
        return;
      }
      
      setUser(currentUser);
    } catch (error) {
      console.error('Kullanıcı bilgileri yüklenemedi:', error);
      
      if (!handleAuthError(error)) {
        Alert.alert('Hata', 'Kullanıcı bilgileri yüklenemedi');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableCargos = async () => {
    try {
      setCargosLoading(true);
      setAuthError(false);
      
      const token = await authService.getToken();
      
      if (!token) {
        handleAuthError({ error: 'Token bulunamadı' });
        return;
      }

      // Fix: Change from /api/cargo/available to /api/cargo
      const response = await fetch('http://192.168.2.8:5000/api/cargo', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 401) {
          handleAuthError({ status: 401, error: errorData.error || 'Yetkilendirme hatası' });
          return;
        }
        
        throw new Error(errorData.error || 'Yükler yüklenemedi');
      }

      const data = await response.json();
      setAvailableCargos(data.cargos || []);
    } catch (error) {
      console.error('Yükler yüklenirken hata:', error);
      
      if (!handleAuthError(error)) {
        Alert.alert('Hata', 'Yükler yüklenemedi. Lütfen tekrar deneyin.');
      }
    } finally {
      setCargosLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUserData();
    if (activeTab === 'cargos' && !authError) {
      await loadAvailableCargos();
    }
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Çıkış Yap',
      'Çıkış yapmak istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: async () => {
            try {
              await authService.logout();
              onLogout();
            } catch (error) {
              console.error('Çıkış hatası:', error);
              onLogout();
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const formatCurrency = (amount: number) => {
    if (amount === 0) {
      return 'Belirtilmemiş';
    }
    return amount.toLocaleString('tr-TR') + ' TL';
  };

  const getVehicleTypeLabel = (vehicleType: string) => {
    const types: { [key: string]: string } = {
      'cekici': 'Çekici Tır',
      'kirkayak': 'Kırk Ayak',
      'kamyon': 'Kamyon',
      'kamyon_romork': 'Kamyon/Römork',
      'kamyonet': 'Kamyonet'
    };
    return types[vehicleType] || vehicleType;
  };

  const getVehicleFeatureLabel = (vehicleFeature: string) => {
    const features: { [key: string]: string } = {
      'tenteli': 'Tenteli',
      'frigorifik': 'Frigorifik',
      'damperli': 'Damperli',
      'acik_kasa': 'Açık Kasa',
      'tanker': 'Tanker',
      'tenteli_kayar_cati': 'Tenteli Kayar Çatı',
      'tenteli_kayar_perde': 'Tenteli Kayar Perde',
      'konteyner_tasiyici': 'Konteyner Taşıyıcı',
      'havuzlu_dorse': 'Havuzlu Dorse'
    };
    return features[vehicleFeature] || vehicleFeature;
  };

  const getCargoTypeLabel = (category: string) => {
    const types: { [key: string]: string } = {
      'dokme': 'Dökme',
      'paletli': 'Paletli',
      'paket': 'Paket',
      'koli': 'Koli',
      'cuval': 'Çuval',
      'sivi': 'Sıvı',
      'soguk_zincir': 'Soğuk Zincir',
      'shoklanmis': 'Şoklanmış',
      'blok_yuk': 'Blok Yük',
      'parca_yuk': 'Parça Yük',
      'diger': 'Diğer'
    };
    return types[category] || category;
  };

  const renderCargoCard = (cargo: AvailableCargo) => (
    <View key={cargo._id} style={styles.cargoCard}>
      <LinearGradient
        colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
        style={styles.cargoCardGradient}
      >
        {/* Header */}
        <View style={styles.cargoHeader}>
          <Text style={styles.cargoTitle}>{cargo.title}</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>Yayınlandı</Text>
          </View>
        </View>

        {/* Description */}
        <Text style={styles.cargoDescription} numberOfLines={2}>
          {cargo.description}
        </Text>

        {/* Location Info */}
        <View style={styles.locationContainer}>
          <View style={styles.locationItem}>
            <Text style={styles.locationLabel}>📍 Alış</Text>
            <Text style={styles.locationText}>
              {cargo.pickupLocation.city}, {cargo.pickupLocation.district}
            </Text>
          </View>
          <View style={styles.locationItem}>
            <Text style={styles.locationLabel}>🎯 Teslim</Text>
            <Text style={styles.locationText}>
              {cargo.deliveryLocation.city}, {cargo.deliveryLocation.district}
            </Text>
          </View>
        </View>

        {/* Cargo Details */}
        <View style={styles.cargoDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>🚛</Text>
            <Text style={styles.detailText}>{getVehicleTypeLabel(cargo.vehicleType)}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>🔧</Text>
            <Text style={styles.detailText}>{getVehicleFeatureLabel(cargo.vehicleFeature)}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>📦</Text>
            <Text style={styles.detailText}>{getCargoTypeLabel(cargo.category)}</Text>
          </View>
        </View>

        {/* Additional Details */}
        <View style={styles.cargoDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>⚖️</Text>
            <Text style={styles.detailText}>{cargo.weight} {cargo.weightUnit}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>💰</Text>
            <Text style={styles.detailText}>
              {cargo.budget.min === 0 && cargo.budget.max === 0 
                ? 'Teklif Bekliyor' 
                : `${formatCurrency(cargo.budget.min)} - ${formatCurrency(cargo.budget.max)}`
              }
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>🏢</Text>
            <Text style={styles.detailText}>
              {cargo.owner.companyName || cargo.owner.name}
            </Text>
          </View>
        </View>

        {/* Dates */}
        <View style={styles.datesContainer}>
          <Text style={styles.dateText}>
            Alış: {formatDate(cargo.pickupDate)}
          </Text>
          <Text style={styles.dateText}>
            Teslim: {formatDate(cargo.deliveryDate)}
          </Text>
        </View>

        {/* Action Button */}
        <TouchableOpacity style={styles.bidButton}>
          <LinearGradient
            colors={['#00FF88', '#00CC6A']}
            style={styles.bidButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.bidButtonText}>Teklif Ver</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );

  const renderAuthError = () => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorIcon}>🔒</Text>
      <Text style={styles.errorTitle}>Oturum Hatası</Text>
      <Text style={styles.errorText}>
        Oturumunuzun süresi dolmuş olabilir. Lütfen tekrar giriş yapın.
      </Text>
      <TouchableOpacity style={styles.retryButton} onPress={handleLogout}>
        <LinearGradient
          colors={['#FF6B35', '#F7931E']}
          style={styles.retryButtonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.retryButtonText}>Tekrar Giriş Yap</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderDashboard = () => {
    if (authError) {
      return renderAuthError();
    }

    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <LinearGradient
            colors={['#4ECDC4', '#44A08D']}
            style={styles.welcomeGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.welcomeTitle}>Hoş Geldiniz</Text>
            <Text style={styles.welcomeName}>{user?.name}</Text>
            <Text style={styles.welcomeRole}>Şoför</Text>
          </LinearGradient>
        </View>

        {/* Vehicle Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Araç Bilgileriniz</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Ehliyet No:</Text>
            <Text style={styles.infoValue}>{user?.licenseNumber || 'Belirtilmemiş'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Araç Tipi:</Text>
            <Text style={styles.infoValue}>{user?.vehicleType || 'Belirtilmemiş'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Plaka:</Text>
            <Text style={styles.infoValue}>{user?.vehiclePlate || 'Belirtilmemiş'}</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => setActiveTab('cargos')}
          >
            <LinearGradient
              colors={['#FF6B35', '#F7931E']}
              style={styles.actionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.actionText}>Mevcut Yükler</Text>
              <Text style={styles.actionSubtext}>Taşıyabileceğiniz yükleri görün</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.actionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.actionText}>Aktif Taşımalarım</Text>
              <Text style={styles.actionSubtext}>Devam eden işlerinizi takip edin</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <LinearGradient
              colors={['#f093fb', '#f5576c']}
              style={styles.actionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.actionText}>Geçmiş İşlerim</Text>
              <Text style={styles.actionSubtext}>Tamamlanan taşımalarınız</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

  const renderCargos = () => {
    if (authError) {
      return renderAuthError();
    }

    return (
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.cargosHeader}>
          <Text style={styles.cargosTitle}>Mevcut Yükler</Text>
          <View style={styles.cargoCount}>
            <Text style={styles.cargoCountText}>{availableCargos.length} Yük</Text>
          </View>
        </View>

        {/* Cargo List */}
        {cargosLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FF88" />
            <Text style={styles.loadingText}>Yükler yükleniyor...</Text>
          </View>
        ) : availableCargos.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>Henüz yük bulunmuyor</Text>
            <Text style={styles.emptyText}>
              Yük verenler yük eklediklerinde burada görünecek.
            </Text>
          </View>
        ) : (
          <View style={styles.cargosList}>
            {availableCargos.map(renderCargoCard)}
          </View>
        )}
      </ScrollView>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00FF88" />
        <Text style={styles.loadingText}>Yükleniyor...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#000000', '#1a1a1a', '#2d2d2d', '#000000']}
        style={styles.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea}>
          {/* Header */}
          <View style={styles.header}>
            <Logo size="small" color="#FFFFFF" />
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <Text style={styles.logoutText}>Çıkış</Text>
            </TouchableOpacity>
          </View>

          {/* Tab Navigation */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'dashboard' && styles.activeTab]}
              onPress={() => setActiveTab('dashboard')}
            >
              <Text style={[styles.tabText, activeTab === 'dashboard' && styles.activeTabText]}>
                Dashboard
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'cargos' && styles.activeTab]}
              onPress={() => setActiveTab('cargos')}
            >
              <Text style={[styles.tabText, activeTab === 'cargos' && styles.activeTabText]}>
                Mevcut Yükler
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          {activeTab === 'dashboard' ? renderDashboard() : renderCargos()}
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
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  // Tab Navigation
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 24,
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 25,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: '#00FF88',
  },
  tabText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
  },
  activeTabText: {
    color: '#000000',
    fontWeight: Typography.fontWeight.bold,
  },
  // Dashboard Styles
  welcomeCard: {
    marginBottom: 24,
    borderRadius: 20,
    overflow: 'hidden',
  },
  welcomeGradient: {
    padding: 24,
    alignItems: 'center',
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: 8,
  },
  welcomeName: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    marginBottom: 4,
  },
  welcomeRole: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: Typography.fontSize.md,
  },
  infoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Typography.fontSize.md,
  },
  infoValue: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
  },
  actionsContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: 16,
  },
  actionButton: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  actionGradient: {
    padding: 20,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: 4,
  },
  actionSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: Typography.fontSize.sm,
  },
  // Cargos Styles
  cargosHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  cargosTitle: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
  },
  cargoCount: {
    backgroundColor: '#00FF88',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  cargoCountText: {
    color: '#000000',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
  },
  cargosList: {
    gap: 16,
  },
  cargoCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cargoCardGradient: {
    padding: 20,
  },
  cargoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cargoTitle: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    backgroundColor: '#00FF88',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    color: '#000000',
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
  },
  cargoDescription: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: Typography.fontSize.sm,
    lineHeight: 20,
    marginBottom: 16,
  },
  locationContainer: {
    marginBottom: 16,
  },
  locationItem: {
    marginBottom: 8,
  },
  locationLabel: {
    color: '#00FF88',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: 2,
  },
  locationText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
  },
  cargoDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  detailIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  detailText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: Typography.fontSize.sm,
  },
  datesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Typography.fontSize.xs,
  },
  bidButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  bidButtonGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  bidButtonText: {
    color: '#000000',
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: 8,
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    lineHeight: 22,
  },
});
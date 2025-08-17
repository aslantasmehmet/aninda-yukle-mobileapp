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

// Shipper bileşenlerini import ediyoruz
import { AddCargoModal } from '../components/shipper/AddCargoModal';

const { width, height } = Dimensions.get('window');

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  companyName?: string;
}

interface Cargo {
  _id: string;
  title: string;
  description: string;
  category: string;
  weight: number;
  weightUnit: string;
  dimensions: {
    length: number;
    width: number;
    height: number;
    unit: string;
  };
  pickupLocation: {
    address: string;
    city: string;
    district: string;
    contactPerson: {
      name: string;
      phone: string;
    };
  };
  deliveryLocation: {
    address: string;
    city: string;
    district: string;
    contactPerson: {
      name: string;
      phone: string;
    };
  };
  pickupDate: string;
  deliveryDate: string;
  budget: {
    min: number;
    max: number;
    currency: string;
  };
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface ShipperDashboardProps {
  onLogout: () => void;
}

export default function ShipperDashboard({ onLogout }: ShipperDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [cargosLoading, setCargosLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'cargos'>('dashboard');
  const [showAddCargoModal, setShowAddCargoModal] = useState(false);
  const [addCargoLoading, setAddCargoLoading] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    draft: 0,
    published: 0,
    assigned: 0,
    inTransit: 0,
    completed: 0
  });

  useEffect(() => {
    loadUserData();
    if (activeTab === 'cargos') {
      loadMyCargos();
    }
  }, [activeTab]);

  const handleAuthError = (error: any) => {
    console.error('Authentication error:', error);
    setAuthError(true);
    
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
      await loadStats();
    } catch (error) {
      console.error('Kullanıcı bilgileri yüklenemedi:', error);
      
      if (!handleAuthError(error)) {
        Alert.alert('Hata', 'Kullanıcı bilgileri yüklenemedi');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const token = await authService.getToken();
      if (!token) return;

      const response = await fetch('http://192.168.2.8:5000/api/cargo/stats/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        const total = (data.draft || 0) + (data.published || 0) + (data.assigned || 0) + (data.inTransit || 0) + (data.completed || 0);
        setStats({
          total: total,
          draft: data.draft || 0,
          published: data.published || 0,
          assigned: data.assigned || 0,
          inTransit: data.inTransit || 0,
          completed: data.completed || 0
        });
      }
    } catch (error) {
      console.error('İstatistikler yüklenemedi:', error);
    }
  };

  const loadMyCargos = async () => {
    try {
      setCargosLoading(true);
      setAuthError(false);
      
      const token = await authService.getToken();
      
      if (!token) {
        handleAuthError({ error: 'Token bulunamadı' });
        return;
      }

      const response = await fetch('http://192.168.2.8:5000/api/cargo/my', {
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
      setCargos(data.cargos || []);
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
      await loadMyCargos();
    }
    setRefreshing(false);
  };

  const handleCreateCargo = async (cargoData: any, isDraft: boolean) => {
    try {
      setAddCargoLoading(true);
      const token = await authService.getToken();
      if (!token) {
        Alert.alert('Hata', 'Oturum süreniz dolmuş');
        return;
      }

      const payload = {
        ...cargoData,
        status: isDraft ? 'draft' : 'published'
      };

      const response = await fetch('http://192.168.2.8:5000/api/cargo', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        Alert.alert('Başarılı', isDraft ? 'Yük taslak olarak kaydedildi' : 'Yük başarıyla oluşturuldu');
        setShowAddCargoModal(false);
        await loadStats();
        if (activeTab === 'cargos') {
          await loadMyCargos();
        }
      } else {
        const errorData = await response.json();
        Alert.alert('Hata', errorData.error || 'Yük oluşturulurken hata oluştu');
      }
    } catch (error) {
      console.error('Yük oluşturma hatası:', error);
      Alert.alert('Hata', 'Yük oluşturulurken hata oluştu');
    } finally {
      setAddCargoLoading(false);
    }
  };

  const handleDeleteCargo = async (cargoId: string, cargoTitle: string) => {
    Alert.alert(
      'Yük Sil',
      `"${cargoTitle}" adlı yükü silmek istediğinizden emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await authService.getToken();
              const response = await fetch(`http://192.168.2.8:5000/api/cargo/${cargoId}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
              });

              if (response.ok) {
                Alert.alert('Başarılı', 'Yük başarıyla silindi');
                await loadMyCargos();
                await loadStats();
              } else {
                const errorData = await response.json();
                Alert.alert('Hata', errorData.error || 'Yük silinirken hata oluştu');
              }
            } catch (error) {
              console.error('Yük silme hatası:', error);
              Alert.alert('Hata', 'Yük silinirken hata oluştu');
            }
          },
        },
      ]
    );
  };

  const handlePublishCargo = async (cargoId: string, cargoTitle: string) => {
    Alert.alert(
      'Yük Yayınla',
      `"${cargoTitle}" adlı yükü yayınlamak istediğinizden emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Yayınla',
          onPress: async () => {
            try {
              const token = await authService.getToken();
              const response = await fetch(`http://192.168.2.8:5000/api/cargo/${cargoId}/publish`, {
                method: 'PUT',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
              });

              if (response.ok) {
                Alert.alert('Başarılı', 'Yük başarıyla yayınlandı');
                await loadMyCargos();
                await loadStats();
              } else {
                const errorData = await response.json();
                Alert.alert('Hata', errorData.error || 'Yük yayınlanırken hata oluştu');
              }
            } catch (error) {
              console.error('Yük yayınlama hatası:', error);
              Alert.alert('Hata', 'Yük yayınlanırken hata oluştu');
            }
          },
        },
      ]
    );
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
              console.error('Çıkış yapılırken hata:', error);
              Alert.alert('Hata', 'Çıkış yapılırken hata oluştu');
            }
          },
        },
      ]
    );
  };

  const formatCurrency = (amount: number, currency: string = 'TRY') => {
    const symbol = currency === 'TRY' ? '₺' : currency === 'USD' ? '$' : '€';
    return `${amount.toLocaleString('tr-TR')} ${symbol}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return ['#059669', '#10B981'];
      case 'draft': return ['#D97706', '#F59E0B'];
      case 'completed': return ['#4F46E5', '#7C3AED'];
      case 'cancelled': return ['#DC2626', '#EF4444'];
      default: return ['#6B7280', '#9CA3AF'];
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'published': return 'Yayınlandı';
      case 'draft': return 'Taslak';
      case 'completed': return 'Tamamlandı';
      case 'cancelled': return 'İptal Edildi';
      default: return status;
    }
  };

  const renderCargoCard = (cargo: Cargo) => (
    <View key={cargo._id} style={styles.cargoCard}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.cargoGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.cargoHeader}>
          <Text style={styles.cargoTitle}>{cargo.title}</Text>
          <LinearGradient
            colors={getStatusColor(cargo.status)}
            style={styles.statusBadge}
          >
            <Text style={styles.statusText}>{getStatusText(cargo.status)}</Text>
          </LinearGradient>
        </View>
        
        <Text style={styles.cargoDescription} numberOfLines={2}>
          {cargo.description}
        </Text>
        
        <View style={styles.cargoDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>⚖️</Text>
            <Text style={styles.detailText}>{cargo.weight} {cargo.weightUnit}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailIcon}>💰</Text>
            <Text style={styles.detailText}>
              {formatCurrency(cargo.budget.min)} - {formatCurrency(cargo.budget.max)}
            </Text>
          </View>
        </View>
        
        <View style={styles.locationInfo}>
          <Text style={styles.locationText}>
            📍 {cargo.pickupLocation.city}/{cargo.pickupLocation.district} → {cargo.deliveryLocation.city}/{cargo.deliveryLocation.district}
          </Text>
        </View>
        
        <Text style={styles.dateText}>
          Oluşturulma: {formatDate(cargo.createdAt)}
        </Text>
        
        <View style={styles.actionButtons}>
          {cargo.status === 'draft' && (
            <TouchableOpacity
              style={styles.publishButton}
              onPress={() => handlePublishCargo(cargo._id, cargo.title)}
            >
              <LinearGradient
                colors={['#00FF88', '#00CC6A']}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.buttonText}>Yayınla</Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteCargo(cargo._id, cargo.title)}
          >
            <LinearGradient
              colors={['#FF6B35', '#F7931E']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.buttonText}>Sil</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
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
        {/* Modern Welcome Card */}
        <View style={styles.modernWelcomeCard}>
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={styles.modernWelcomeGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.welcomeIconContainer}>
              <Text style={styles.welcomeEmoji}>👋</Text>
            </View>
            <Text style={styles.modernWelcomeTitle}>Hoş Geldiniz</Text>
            <Text style={styles.modernWelcomeName}>{user?.name}</Text>
            <View style={styles.modernRoleBadge}>
              <Text style={styles.modernWelcomeRole}>Yük Veren</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Modern Stats Grid */}
        <View style={styles.modernStatsGrid}>
          {/* Toplam Yük */}
          <TouchableOpacity 
            style={styles.modernStatCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('cargos')}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.modernStatGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.statIconWrapper}>
                <Text style={styles.modernStatIcon}>📦</Text>
              </View>
              <Text style={styles.modernStatNumber}>{stats.total}</Text>
              <Text style={styles.modernStatLabel}>Toplam Yük</Text>
              <View style={styles.statIndicatorDot} />
              <View style={styles.statProgressBar}>
                <View style={[styles.statProgress, { width: '100%' }]} />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Taslak */}
          <TouchableOpacity 
            style={styles.modernStatCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('cargos')}
          >
            <LinearGradient
              colors={['#f093fb', '#f5576c']}
              style={styles.modernStatGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.statIconWrapper}>
                <Text style={styles.modernStatIcon}>📝</Text>
              </View>
              <Text style={styles.modernStatNumber}>{stats.draft}</Text>
              <Text style={styles.modernStatLabel}>Taslak</Text>
              <View style={styles.statIndicatorDot} />
              <View style={styles.statProgressBar}>
                <View style={[styles.statProgress, { width: `${stats.total > 0 ? (stats.draft / stats.total) * 100 : 0}%` }]} />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Yayında Olan */}
          <TouchableOpacity 
            style={styles.modernStatCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('cargos')}
          >
            <LinearGradient
              colors={['#4ECDC4', '#44A08D']}
              style={styles.modernStatGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.statIconWrapper}>
                <Text style={styles.modernStatIcon}>📢</Text>
              </View>
              <Text style={styles.modernStatNumber}>{stats.published}</Text>
              <Text style={styles.modernStatLabel}>Yayında Olan</Text>
              <View style={styles.statIndicatorDot} />
              <View style={styles.statProgressBar}>
                <View style={[styles.statProgress, { width: `${stats.total > 0 ? (stats.published / stats.total) * 100 : 0}%` }]} />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Atanan */}
          <TouchableOpacity 
            style={styles.modernStatCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('cargos')}
          >
            <LinearGradient
              colors={['#FF6B35', '#F7931E']}
              style={styles.modernStatGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.statIconWrapper}>
                <Text style={styles.modernStatIcon}>👤</Text>
              </View>
              <Text style={styles.modernStatNumber}>{stats.assigned}</Text>
              <Text style={styles.modernStatLabel}>Atanan</Text>
              <View style={styles.statIndicatorDot} />
              <View style={styles.statProgressBar}>
                <View style={[styles.statProgress, { width: `${stats.total > 0 ? (stats.assigned / stats.total) * 100 : 0}%` }]} />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Yolda */}
          <TouchableOpacity 
            style={styles.modernStatCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('cargos')}
          >
            <LinearGradient
              colors={['#4F46E5', '#7C3AED']}
              style={styles.modernStatGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.statIconWrapper}>
                <Text style={styles.modernStatIcon}>🚛</Text>
              </View>
              <Text style={styles.modernStatNumber}>{stats.inTransit}</Text>
              <Text style={styles.modernStatLabel}>Yolda</Text>
              <View style={styles.statIndicatorDot} />
              <View style={styles.statProgressBar}>
                <View style={[styles.statProgress, { width: `${stats.total > 0 ? (stats.inTransit / stats.total) * 100 : 0}%` }]} />
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Tamamlanan */}
          <TouchableOpacity 
            style={styles.modernStatCard}
            activeOpacity={0.8}
            onPress={() => setActiveTab('cargos')}
          >
            <LinearGradient
              colors={['#059669', '#10B981']}
              style={styles.modernStatGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.statIconWrapper}>
                <Text style={styles.modernStatIcon}>✅</Text>
              </View>
              <Text style={styles.modernStatNumber}>{stats.completed}</Text>
              <Text style={styles.modernStatLabel}>Tamamlanan</Text>
              <View style={styles.statIndicatorDot} />
              <View style={styles.statProgressBar}>
                <View style={[styles.statProgress, { width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%` }]} />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Modern Company Info Card */}
        <View style={styles.modernInfoCard}>
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.1)', 'rgba(255, 255, 255, 0.05)']}
            style={styles.modernInfoGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.modernInfoHeader}>
              <Text style={styles.modernInfoIcon}>🏢</Text>
              <Text style={styles.modernInfoTitle}>Firma Bilgileriniz</Text>
            </View>
            <View style={styles.modernInfoRow}>
              <Text style={styles.modernInfoLabel}>Firma Adı</Text>
              <Text style={styles.modernInfoValue}>{user?.companyName || 'Belirtilmemiş'}</Text>
            </View>
            <View style={styles.modernInfoRow}>
              <Text style={styles.modernInfoLabel}>E-posta</Text>
              <Text style={styles.modernInfoValue}>{user?.email || 'Belirtilmemiş'}</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Modern Quick Actions */}
        <View style={styles.modernActionsContainer}>
          <Text style={styles.modernSectionTitle}>Hızlı İşlemler</Text>
          
          <TouchableOpacity 
            style={styles.modernActionButton}
            onPress={() => setShowAddCargoModal(true)}
          >
            <LinearGradient
              colors={['#FF6B35', '#F7931E']}
              style={styles.modernActionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.modernActionIconContainer}>
                <Text style={styles.modernActionIcon}>➕</Text>
              </View>
              <View style={styles.modernActionContent}>
                <Text style={styles.modernActionText}>Yeni Yük Ekle</Text>
                <Text style={styles.modernActionSubtext}>Taşıtmak istediğiniz yükü ekleyin</Text>
              </View>
              <Text style={styles.modernActionArrow}>→</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.modernActionButton}
            onPress={() => setActiveTab('cargos')}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.modernActionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.modernActionIconContainer}>
                <Text style={styles.modernActionIcon}>📋</Text>
              </View>
              <View style={styles.modernActionContent}>
                <Text style={styles.modernActionText}>Yüklerimi Görüntüle</Text>
                <Text style={styles.modernActionSubtext}>Eklediğiniz yükleri yönetin</Text>
              </View>
              <Text style={styles.modernActionArrow}>→</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.modernActionButton}>
            <LinearGradient
              colors={['#4ECDC4', '#44A08D']}
              style={styles.modernActionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.modernActionIconContainer}>
                <Text style={styles.modernActionIcon}>🔍</Text>
              </View>
              <View style={styles.modernActionContent}>
                <Text style={styles.modernActionText}>Şoför Ara</Text>
                <Text style={styles.modernActionSubtext}>Uygun şoförleri bulun</Text>
              </View>
              <Text style={styles.modernActionArrow}>→</Text>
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
          <Text style={styles.cargosTitle}>Yüklerim</Text>
          <View style={styles.cargoCount}>
            <Text style={styles.cargoCountText}>{cargos.length} Yük</Text>
          </View>
        </View>

        {/* Cargo List */}
        {cargosLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#00FF88" />
            <Text style={styles.loadingText}>Yükler yükleniyor...</Text>
          </View>
        ) : cargos.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>Henüz yük eklenmemiş</Text>
            <Text style={styles.emptyText}>
              İlk yükünüzü eklemek için "Yeni Yük Ekle" butonunu kullanın.
            </Text>
          </View>
        ) : (
          <View style={styles.cargosList}>
            {cargos.map(renderCargoCard)}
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
                Yüklerim
              </Text>
            </TouchableOpacity>
          </View>

          {/* Content */}
          {activeTab === 'dashboard' ? renderDashboard() : renderCargos()}
        </SafeAreaView>
      </LinearGradient>

      {/* Add Cargo Modal */}
      <AddCargoModal
        visible={showAddCargoModal}
        onClose={() => setShowAddCargoModal(false)}
        onSubmit={handleCreateCargo}
        loading={addCargoLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundGradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.md,
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 20,
    borderRadius: 25,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
    fontSize: Typography.fontSize['2xl'],
    fontWeight: Typography.fontWeight.bold,
    marginBottom: 8,
  },
  welcomeName: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: 4,
  },
  welcomeRole: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: Typography.fontSize.md,
  },
  statsContainer: {
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statCard: {
    width: (width - 60) / 2,
    borderRadius: 15,
    overflow: 'hidden',
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: Typography.fontWeight.bold,
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: 5,
    fontWeight: Typography.fontWeight.medium,
  },
  infoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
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
    flex: 1,
    textAlign: 'right',
  },
  actionsContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: 16,
  },
  actionButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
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
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  cargoCountText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  cargosList: {
    gap: 16,
  },
  cargoCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  cargoGradient: {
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.medium,
  },
  cargoDescription: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: Typography.fontSize.md,
    marginBottom: 16,
  },
  cargoDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  detailText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  locationInfo: {
    marginBottom: 12,
  },
  locationText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: Typography.fontSize.sm,
  },
  dateText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Typography.fontSize.xs,
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  publishButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  deleteButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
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
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: 8,
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  errorTitle: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: 8,
  },
  errorText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Typography.fontSize.md,
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 24,
  },
  retryButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  retryButtonGradient: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
  },

  // Modern Welcome Card
  modernWelcomeCard: {
    marginBottom: 32,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  modernWelcomeGradient: {
    padding: 32,
    alignItems: 'center',
  },
  welcomeIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  welcomeEmoji: {
    fontSize: 28,
  },
  modernWelcomeTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  modernWelcomeName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  modernRoleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  modernWelcomeRole: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },

  // Modern Stats Grid
  modernStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 32,
    gap: 16,
  },
  modernStatCard: {
    width: (width - 60) / 2,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    transform: [{ scale: 1 }],
  },
  modernStatGradient: {
    padding: 20,
    alignItems: 'center',
    minHeight: 160,
    justifyContent: 'center',
    position: 'relative',
  },
  statIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  modernStatIcon: {
    fontSize: 28,
  },
  modernStatNumber: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  modernStatLabel: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  statIndicatorDot: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },

  // Modern Info Card
  modernInfoCard: {
    marginBottom: 32,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  modernInfoGradient: {
    padding: 24,
  },
  modernInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  modernInfoIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  modernInfoTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  modernInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modernInfoLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 16,
    fontWeight: '500',
  },
  modernInfoValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },

  // Modern Actions
  modernActionsContainer: {
    marginBottom: 32,
  },
  modernSectionTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
  },
  modernActionButton: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  modernActionGradient: {
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  modernActionIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  modernActionIcon: {
    fontSize: 24,
  },
  modernActionContent: {
    flex: 1,
  },
  modernActionText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  modernActionSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontWeight: '500',
  },
  modernActionArrow: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },

  // Progress Bar Styles
  statProgressBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  statProgress: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 2,
  },
});
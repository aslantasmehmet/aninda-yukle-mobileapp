import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import adminService, { AdminStats, User, Invoice, PremiumPayment } from '../services/adminService';
import { authService } from '../services/authService';
import { apiService } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

type TabType = 'stats' | 'users' | 'drivers' | 'invoices' | 'payments';

interface AdminDashboardProps {
  navigation: any;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<TabType>('stats');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [drivers, setDrivers] = useState<User[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [premiumPayments, setPremiumPayments] = useState<PremiumPayment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Debug: Mevcut kullanıcı ve token bilgilerini kontrol et
      const currentUser = await authService.getCurrentUser();
      const token = await AsyncStorage.getItem('auth_token');
      const isAuthenticated = await authService.isAuthenticated();
      
      console.log('=== DEBUG INFO ===');
      console.log('Current user:', currentUser);
      console.log('Token exists:', !!token);
      console.log('Token preview:', token ? token.substring(0, 20) + '...' : 'No token');
      console.log('Is authenticated:', isAuthenticated);
      console.log('User role:', currentUser?.role);
      
      // Eğer token yoksa, kullanıcıyı tekrar login yapmaya yönlendir
      if (!token) {
        console.log('Token bulunamadı, login gerekli');
        setError('Oturum süresi dolmuş. Lütfen tekrar giriş yapın.');
        return;
      }
      
      await Promise.all([
        loadStats(),
        loadUsers(),
        loadInvoices(),
        loadPremiumPayments()
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
      setError('Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await adminService.getStats();
      setStats(statsData);
    } catch (error) {
      console.error('Error loading stats:', error);
      throw error;
    }
  };

  const loadUsers = async () => {
    try {
      const usersData = await adminService.getUsers();
      setUsers(usersData.filter(user => user.role === 'user'));
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Kullanıcılar yüklenirken hata oluştu');
    }
  };

  const loadDrivers = async () => {
    try {
      const usersData = await adminService.getUsers();
      setDrivers(usersData.filter(user => user.role === 'driver'));
    } catch (error) {
      console.error('Error loading drivers:', error);
      setError('Şoförler yüklenirken hata oluştu');
    }
  };

  const loadInvoices = async () => {
    try {
      const invoicesData = await adminService.getInvoices();
      setInvoices(invoicesData);
    } catch (error) {
      console.error('Error loading invoices:', error);
      setError('Faturalar yüklenirken hata oluştu');
    }
  };

  const loadPremiumPayments = async () => {
    try {
      const paymentsData = await adminService.getPremiumPayments();
      setPremiumPayments(paymentsData);
    } catch (error) {
      console.error('Error loading premium payments:', error);
      setError('Premium ödemeler yüklenirken hata oluştu');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadInitialData();
      if (activeTab === 'users') await loadUsers();
      if (activeTab === 'drivers') await loadDrivers();
      if (activeTab === 'invoices') await loadInvoices();
      if (activeTab === 'payments') await loadPremiumPayments();
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleTabChange = async (tab: TabType) => {
    setActiveTab(tab);
    
    if (tab === 'users' && users.length === 0) {
      await loadUsers();
    } else if (tab === 'drivers' && drivers.length === 0) {
      await loadDrivers();
    } else if (tab === 'invoices' && invoices.length === 0) {
      await loadInvoices();
    } else if (tab === 'payments' && premiumPayments.length === 0) {
      await loadPremiumPayments();
    }
  };

  const handleDeleteUser = (userId: string) => {
    Alert.alert(
      'Kullanıcıyı Sil',
      'Bu kullanıcıyı silmek istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminService.deleteUser(userId);
              await loadUsers();
              Alert.alert('Başarılı', 'Kullanıcı başarıyla silindi');
            } catch (error) {
              Alert.alert('Hata', 'Kullanıcı silinirken hata oluştu');
            }
          },
        },
      ]
    );
  };

  const handleToggleUserStatus = async (userId: string) => {
    try {
      await adminService.toggleUserStatus(userId);
      await loadUsers();
    } catch (error) {
      Alert.alert('Hata', 'Kullanıcı durumu değiştirilirken hata oluştu');
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Çıkış Yap',
      'Çıkış yapmak istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Çıkış Yap',
          onPress: async () => {
            await authService.logout();
            navigation.replace('Login');
          },
        },
      ]
    );
  };

  const handleMakeSelfAdmin = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Hata', 'Token bulunamadı');
        return;
      }
      
      const result = await apiService.makeAdmin(token);
      Alert.alert('Başarılı', result.message);
      
      // Reload user data
      await loadInitialData();
    } catch (error) {
      console.error('Make admin error:', error);
      Alert.alert('Hata', 'Admin yapılırken hata oluştu');
    }
  };

  const handleTokenDebug = async () => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const user = await authService.getCurrentUser();
      const isAuth = await authService.isAuthenticated();
      
      Alert.alert(
        'Token Debug',
        `Token: ${token ? 'Mevcut' : 'Yok'}\n` +
        `User: ${user ? user.name : 'Yok'}\n` +
        `Role: ${user?.role || 'Yok'}\n` +
        `Authenticated: ${isAuth ? 'Evet' : 'Hayır'}`,
        [
          {
            text: 'Token Temizle',
            style: 'destructive',
            onPress: async () => {
              await AsyncStorage.removeItem('auth_token');
              await AsyncStorage.removeItem('user_data');
              Alert.alert('Başarılı', 'Token temizlendi');
            }
          },
          { text: 'Tamam' }
        ]
      );
    } catch (error) {
      console.error('Token debug hatası:', error);
      Alert.alert('Hata', 'Debug işlemi başarısız');
    }
  };

  const handleMakeAdmin = async (userId: string) => {
    Alert.alert(
      'Admin Yap',
      'Bu kullanıcıyı admin yapmak istediğinizden emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Admin Yap',
          onPress: async () => {
            try {
              await adminService.makeAdmin(userId);
              await loadUsers();
              Alert.alert('Başarılı', 'Kullanıcı admin yapıldı');
            } catch (error) {
              console.error('Make admin error:', error);
              Alert.alert('Hata', 'Admin yapılırken hata oluştu');
            }
          },
        },
      ]
    );
  };

  const renderHeader = () => (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.header}
    >
      <SafeAreaView>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Admin Paneli</Text>
            <Text style={styles.headerSubtitle}>Sistem Yönetimi</Text>
          </View>
          <View style={styles.headerButtons}>
            <TouchableOpacity onPress={handleTokenDebug} style={styles.debugButton}>
              <Text style={styles.debugButtonText}>Debug</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleMakeSelfAdmin} style={styles.adminButton}>
              <Text style={styles.adminButtonText}>Admin</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
              <Text style={styles.logoutText}>Çıkış</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {[
          { key: 'stats', label: 'İstatistikler', icon: '📊' },
          { key: 'users', label: 'Yük Verenler', icon: '👥' },
          { key: 'drivers', label: 'Şoförler', icon: '🚛' },
          { key: 'invoices', label: 'Faturalar', icon: '📄' },
          { key: 'payments', label: 'Ödemeler', icon: '💳' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && styles.activeTab,
            ]}
            onPress={() => handleTabChange(tab.key as TabType)}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.activeTabText,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderStatsCard = (title: string, value: string | number, icon: string, color: string) => (
    <View style={[styles.statsCard, { borderLeftColor: color }]}>
      <View style={styles.statsCardContent}>
        <Text style={styles.statsIcon}>{icon}</Text>
        <View style={styles.statsTextContainer}>
          <Text style={styles.statsValue}>{value}</Text>
          <Text style={styles.statsTitle}>{title}</Text>
        </View>
      </View>
    </View>
  );

  const renderStatsTab = () => {
    if (!stats) return null;

    return (
      <View style={styles.tabContent}>
        <Text style={styles.sectionTitle}>Sistem İstatistikleri</Text>
        <View style={styles.statsGrid}>
          {renderStatsCard('Toplam Kullanıcı', stats.totalUsers, '👥', '#3B82F6')}
          {renderStatsCard('Sürücüler', stats.totalDrivers, '🚛', '#10B981')}
          {renderStatsCard('Nakliyeciler', stats.totalShippers, '📦', '#F59E0B')}
          {renderStatsCard('Toplam Yük', stats.totalCargos, '📋', '#8B5CF6')}
          {renderStatsCard('Toplam Teklif', stats.totalBids, '💰', '#EF4444')}
          {renderStatsCard('Aktif Kullanıcı', stats.activeUsers, '✅', '#06B6D4')}
        </View>
      </View>
    );
  };

  const renderUserItem = (user: User) => (
    <View key={user._id} style={styles.listItem}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userEmail}>{user.email}</Text>
        <Text style={styles.userRole}>
          {user.role === 'driver' ? '🚛 Sürücü' : user.role === 'user' ? '📦 Nakliyeci' : '👑 Admin'}
        </Text>
      </View>
      <View style={styles.userActions}>
        <TouchableOpacity
          style={[
            styles.statusButton,
            { backgroundColor: user.isActive ? '#EF4444' : '#10B981' },
          ]}
          onPress={() => handleToggleUserStatus(user._id)}
        >
          <Text style={styles.statusButtonText}>
            {user.isActive ? 'Devre Dışı' : 'Aktif Et'}
          </Text>
        </TouchableOpacity>
        {user.role !== 'admin' && (
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: '#8B5CF6', marginLeft: 8 }]}
            onPress={() => handleMakeAdmin(user._id)}
          >
            <Text style={styles.statusButtonText}>Admin Yap</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteUser(user._id)}
        >
          <Text style={styles.deleteButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderUsersTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Yük Veren Yönetimi</Text>
      {users && users.length > 0 ? (
        users.map(renderUserItem)
      ) : (
        <Text style={styles.userEmail}>Yük veren bulunamadı</Text>
      )}
    </View>
  );

  const renderDriversTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Şoför Yönetimi</Text>
      {drivers && drivers.length > 0 ? (
        drivers.map(renderUserItem)
      ) : (
        <Text style={styles.userEmail}>Şoför bulunamadı</Text>
      )}
    </View>
  );

  const renderInvoiceItem = (invoice: Invoice) => (
    <View key={invoice._id} style={styles.listItem}>
      <View style={styles.invoiceInfo}>
        <Text style={styles.invoiceNumber}>#{invoice.invoiceNumber}</Text>
        <Text style={styles.invoiceAmount}>₺{invoice.amount}</Text>
        <Text style={styles.invoiceDescription}>{invoice.description}</Text>
        <Text style={[
          styles.invoiceStatus,
          {
            color: invoice.status === 'paid' ? '#10B981' : 
                   invoice.status === 'pending' ? '#F59E0B' : '#EF4444'
          }
        ]}>
          {invoice.status === 'paid' ? '✅ Ödendi' : 
           invoice.status === 'pending' ? '⏳ Bekliyor' : '❌ İptal'}
        </Text>
      </View>
    </View>
  );

  const renderInvoicesTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Fatura Yönetimi</Text>
      {invoices && invoices.length > 0 ? (
        invoices.map(renderInvoiceItem)
      ) : (
        <Text style={styles.userEmail}>Fatura bulunamadı</Text>
      )}
    </View>
  );

  const renderPaymentItem = (payment: PremiumPayment) => (
    <View key={payment._id} style={styles.listItem}>
      <View style={styles.paymentInfo}>
        <Text style={styles.paymentUser}>{payment.user.name}</Text>
        <Text style={styles.paymentPlan}>{payment.plan.name}</Text>
        <Text style={styles.paymentAmount}>₺{payment.amount}</Text>
        <Text style={[
          styles.paymentStatus,
          {
            color: payment.status === 'completed' ? '#10B981' : 
                   payment.status === 'pending' ? '#F59E0B' : '#EF4444'
          }
        ]}>
          {payment.status === 'completed' ? '✅ Tamamlandı' : 
           payment.status === 'pending' ? '⏳ Bekliyor' : '❌ Başarısız'}
        </Text>
      </View>
    </View>
  );

  const renderPaymentsTab = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Premium Ödemeler</Text>
      {premiumPayments && premiumPayments.length > 0 ? (
        premiumPayments.map(renderPaymentItem)
      ) : (
        <Text style={styles.userEmail}>Ödeme bulunamadı</Text>
      )}
    </View>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'stats':
        return renderStatsTab();
      case 'users':
        return renderUsersTab();
      case 'drivers':
        return renderDriversTab();
      case 'invoices':
        return renderInvoicesTab();
      case 'payments':
        return renderPaymentsTab();
      default:
        return renderStatsTab();
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Admin paneli yükleniyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadInitialData}>
          <Text style={styles.retryButtonText}>Tekrar Dene</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderTabs()}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderContent()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  adminButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  adminButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  debugButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  debugButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  logoutButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  logoutText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    backgroundColor: 'white',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  activeTab: {
    backgroundColor: '#667eea',
  },
  tabIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  activeTabText: {
    color: 'white',
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  statsGrid: {
    gap: 12,
  },
  statsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statsCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  statsTextContainer: {
    flex: 1,
  },
  statsValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  statsTitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  listItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  userEmail: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  userRole: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  userActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  statusButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
  },
  deleteButtonText: {
    fontSize: 16,
  },
  invoiceInfo: {
    flex: 1,
  },
  invoiceNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  invoiceAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#059669',
    marginTop: 4,
  },
  invoiceDescription: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  invoiceStatus: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentUser: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  paymentPlan: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  paymentAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#059669',
    marginTop: 4,
  },
  paymentStatus: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
});

export default AdminDashboard;
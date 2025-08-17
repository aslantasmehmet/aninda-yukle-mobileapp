import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Typography } from '../../constants/Typography';

interface Cargo {
  _id: string;
  title: string;
  description: string;
  category: string;
  weight: number;
  weightUnit: string;
  pickupLocation: {
    city: string;
    district: string;
  };
  deliveryLocation: {
    city: string;
    district: string;
  };
  budget: {
    min: number;
    max: number;
    currency: string;
  };
  status: string;
  createdAt: string;
}

interface CargoListProps {
  cargos: Cargo[];
  loading: boolean;
  onRefresh: () => void;
  onPublishCargo: (cargoId: string) => void;
  onDeleteCargo: (cargoId: string) => void;
}

export function CargoList({ 
  cargos, 
  loading, 
  onRefresh, 
  onPublishCargo, 
  onDeleteCargo 
}: CargoListProps) {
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

  const formatCurrency = (amount: number, currency: string) => {
    const symbol = currency === 'TRY' ? '₺' : currency === 'USD' ? '$' : '€';
    return `${amount.toLocaleString('tr-TR')} ${symbol}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const handlePublish = (cargo: Cargo) => {
    Alert.alert(
      'Yük Yayınla',
      `"${cargo.title}" adlı yükü yayınlamak istediğinizden emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Yayınla', onPress: () => onPublishCargo(cargo._id) }
      ]
    );
  };

  const handleDelete = (cargo: Cargo) => {
    Alert.alert(
      'Yük Sil',
      `"${cargo.title}" adlı yükü silmek istediğinizden emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: () => onDeleteCargo(cargo._id) }
      ]
    );
  };

  const renderCargoItem = ({ item }: { item: Cargo }) => (
    <View style={styles.cargoCard}>
      <View style={styles.cargoHeader}>
        <Text style={styles.cargoTitle}>{item.title}</Text>
        <LinearGradient
          colors={getStatusColor(item.status)}
          style={styles.statusBadge}
        >
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </LinearGradient>
      </View>
      
      <Text style={styles.cargoDescription} numberOfLines={2}>
        {item.description}
      </Text>
      
      <View style={styles.cargoDetails}>
        <Text style={styles.detailText}>
          📦 {item.weight} {item.weightUnit}
        </Text>
        <Text style={styles.detailText}>
          💰 {formatCurrency(item.budget.min, item.budget.currency)} - {formatCurrency(item.budget.max, item.budget.currency)}
        </Text>
      </View>
      
      <View style={styles.locationInfo}>
        <Text style={styles.locationText}>
          📍 {item.pickupLocation.city}/{item.pickupLocation.district} → {item.deliveryLocation.city}/{item.deliveryLocation.district}
        </Text>
      </View>
      
      <Text style={styles.dateText}>
        Oluşturulma: {formatDate(item.createdAt)}
      </Text>
      
      <View style={styles.actionButtons}>
        {item.status === 'draft' && (
          <TouchableOpacity
            style={styles.publishButton}
            onPress={() => handlePublish(item)}
          >
            <Text style={styles.buttonText}>Yayınla</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}
        >
          <Text style={styles.buttonText}>Sil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Yükler yükleniyor...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={cargos}
      renderItem={renderCargoItem}
      keyExtractor={(item) => item._id}
      onRefresh={onRefresh}
      refreshing={loading}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContainer}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Henüz yük eklenmemiş</Text>
          <Text style={styles.emptySubText}>İlk yükünüzü eklemek için "Yeni Yük Ekle" butonunu kullanın</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  listContainer: {
    padding: 20,
  },
  cargoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cargoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cargoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    flex: 1,
    marginRight: 10,
    fontFamily: Typography.fontFamily.bold,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Typography.fontFamily.semiBold,
  },
  cargoDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    fontFamily: Typography.fontFamily.regular,
  },
  cargoDetails: {
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
    fontFamily: Typography.fontFamily.medium,
  },
  locationInfo: {
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#4F46E5',
    fontFamily: Typography.fontFamily.medium,
  },
  dateText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 12,
    fontFamily: Typography.fontFamily.regular,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  publishButton: {
    backgroundColor: '#059669',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Typography.fontFamily.semiBold,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6B7280',
    fontFamily: Typography.fontFamily.medium,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    fontFamily: Typography.fontFamily.bold,
  },
  emptySubText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    fontFamily: Typography.fontFamily.regular,
  },
});
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Typography } from '../../constants/Typography';

const { width } = Dimensions.get('window');

interface QuickActionsProps {
  onAddCargo: () => void;
  onViewCargos: () => void;
}

export function QuickActions({ onAddCargo, onViewCargos }: QuickActionsProps) {
  return (
    <View style={styles.quickActionsContainer}>
      <Text style={styles.sectionTitle}>Hızlı İşlemler</Text>
      
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionButton} onPress={onAddCargo}>
          <LinearGradient
            colors={['#4F46E5', '#7C3AED']}
            style={styles.actionGradient}
          >
            <Text style={styles.actionText}>Yeni Yük Ekle</Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton} onPress={onViewCargos}>
          <LinearGradient
            colors={['#059669', '#10B981']}
            style={styles.actionGradient}
          >
            <Text style={styles.actionText}>Yüklerimi Görüntüle</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity style={styles.fullWidthButton}>
        <LinearGradient
          colors={['#DC2626', '#EF4444']}
          style={styles.actionGradient}
        >
          <Text style={styles.actionText}>Şoför Ara</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  quickActionsContainer: {
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: Typography.fontWeight.bold,
    color: '#1F2937',
    marginBottom: 15,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  actionButton: {
    width: (width - 60) / 2,
  },
  fullWidthButton: {
    width: '100%',
  },
  actionGradient: {
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: Typography.fontWeight.semibold,
  },
});
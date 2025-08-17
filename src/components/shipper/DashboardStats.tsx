import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Typography } from '../../constants/Typography';

const { width } = Dimensions.get('window');

interface DashboardStatsProps {
  stats: {
    active: number;
    completed: number;
    draft: number;
    published: number;
  };
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <View style={styles.statsContainer}>
      <View style={styles.statsRow}>
        <LinearGradient
          colors={['#4F46E5', '#7C3AED']}
          style={styles.statCard}
        >
          <Text style={styles.statNumber}>{stats.published}</Text>
          <Text style={styles.statLabel}>Yayınlanan</Text>
        </LinearGradient>
        
        <LinearGradient
          colors={['#059669', '#10B981']}
          style={styles.statCard}
        >
          <Text style={styles.statNumber}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Tamamlanan</Text>
        </LinearGradient>
      </View>
      
      <View style={styles.statsRow}>
        <LinearGradient
          colors={['#DC2626', '#EF4444']}
          style={styles.statCard}
        >
          <Text style={styles.statNumber}>{stats.active}</Text>
          <Text style={styles.statLabel}>Aktif</Text>
        </LinearGradient>
        
        <LinearGradient
          colors={['#D97706', '#F59E0B']}
          style={styles.statCard}
        >
          <Text style={styles.statNumber}>{stats.draft}</Text>
          <Text style={styles.statLabel}>Taslak</Text>
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statsContainer: {
    marginVertical: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  statCard: {
    width: (width - 60) / 2,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
});
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Typography } from '../constants/Typography';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
}

export const Logo: React.FC<LogoProps> = ({ 
  size = 'medium', 
  color = '#FFFFFF' 
}) => {
  const getFontSize = () => {
    switch (size) {
      case 'small': return 18; // text-lg
      case 'medium': return 20; // text-xl
      case 'large': return 36; // text-3xl
      default: return 20;
    }
  };

  const getIconFontSize = () => {
    switch (size) {
      case 'small': return 12;
      case 'medium': return 14;
      case 'large': return 20;
      default: return 14;
    }
  };

  const fontSize = getFontSize();
  const iconFontSize = getIconFontSize();

  return (
    <View style={styles.container}>
      <View style={styles.logoRow}>
        {/* "A" Letter with Upload Icon */}
        <View style={styles.letterContainer}>
          <Text style={[styles.letterA, { fontSize }]}>a</Text>
          <Text style={[styles.uploadIconBlue, { fontSize: iconFontSize }]}>↑</Text>
        </View>
        
        {/* "nında" text */}
        <Text style={[styles.normalText, { fontSize, color }]}>nında</Text>
        
        {/* Space between words */}
        <Text style={[styles.normalText, { fontSize, color }]}> </Text>
        
        {/* "Y" Letter with Upload Icon */}
        <View style={styles.letterContainer}>
          <Text style={[styles.letterY, { fontSize }]}>y</Text>
          <Text style={[styles.uploadIconRed, { fontSize: iconFontSize }]}>↑</Text>
        </View>
        
        {/* "ükle" text */}
        <Text style={[styles.normalText, { fontSize, color }]}>ükle</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  letterContainer: {
    position: 'relative',
    marginRight: 2,
  },
  letterA: {
    color: '#60A5FA', // text-blue-400 - Web sitesindeki aynı renk
    fontWeight: Typography.fontWeight.extrabold,
    letterSpacing: Typography.letterSpacing.tight,
  },
  letterY: {
    color: '#F87171', // text-red-400 - Web sitesindeki aynı renk
    fontWeight: Typography.fontWeight.extrabold,
    letterSpacing: Typography.letterSpacing.tight,
    marginLeft: 4,
  },
  normalText: {
    fontWeight: Typography.fontWeight.medium, // Web sitesindeki font-medium
    letterSpacing: Typography.letterSpacing.tight,
  },
  uploadIconBlue: {
    color: '#60A5FA', // Mavi upload ikonu
    fontWeight: Typography.fontWeight.extrabold,
    position: 'absolute',
    top: -4, // Web sitesindeki -top-1
    right: -4, // Web sitesindeki -right-1
  },
  uploadIconRed: {
    color: '#F87171', // Kırmızı upload ikonu
    fontWeight: Typography.fontWeight.extrabold,
    position: 'absolute',
    top: -4, // Web sitesindeki -top-1
    right: -4, // Web sitesindeki -right-1
  },
});
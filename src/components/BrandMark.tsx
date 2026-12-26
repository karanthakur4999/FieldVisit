import React from 'react';
import {Image, StyleSheet, View} from 'react-native';
import {colors} from '../theme/tokens';

const splashMark = require('../../assets/FieldVisitSplashMark.png');

interface BrandMarkProps {
  size?: number;
  variant?: 'hero' | 'badge';
}

export function BrandMark({size = 44, variant = 'hero'}: BrandMarkProps) {
  const iconSize = Math.round(size * 0.72);
  const borderRadius = Math.round(size * 0.3);

  return (
    <View
      style={[
        styles.container,
        variant === 'hero' ? styles.hero : styles.badge,
        {width: size, height: size, borderRadius},
      ]}>
      <Image
        source={splashMark}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
        style={{width: iconSize, height: iconSize}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(166, 244, 207, 0.28)',
  },
  badge: {
    backgroundColor: colors.brand,
  },
});

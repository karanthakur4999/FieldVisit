import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors, radius, shadow} from '../theme/tokens';

export function VisitListSkeleton() {
  const insets = useSafeAreaInsets();
  const {width} = useWindowDimensions();
  const horizontal = width < 360 ? 16 : width > 700 ? 32 : 20;
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.95,
          duration: 720,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.55,
          duration: 720,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading visits"
      style={styles.page}>
      <View
        style={[
          styles.hero,
          {paddingTop: insets.top + 14, paddingHorizontal: horizontal},
        ]}>
        <View style={styles.container}>
          <Animated.View style={[styles.heroRow, {opacity}]}>
            <View style={styles.heroBrandBlock}>
              <View style={styles.heroMark} />
              <View style={styles.heroTextCol}>
                <View style={[styles.heroBlock, styles.heroTitle]} />
                <View style={[styles.heroBlock, styles.heroSubtitle]} />
              </View>
            </View>
            <View style={[styles.heroBlock, styles.heroDate]} />
          </Animated.View>
          <Animated.View style={[styles.heroBlock, styles.heroPill, {opacity}]} />
        </View>
      </View>

      <Animated.View
        style={[styles.body, {paddingHorizontal: horizontal, opacity}]}>
        <View style={styles.container}>
          <View style={styles.summary}>
            {[0, 1].map(item => (
              <View key={item} style={styles.metric}>
                <View style={[styles.block, styles.number]} />
                <View style={[styles.block, styles.caption]} />
              </View>
            ))}
          </View>

          <View style={styles.listHeader}>
            <View style={[styles.block, styles.heading]} />
            <View style={[styles.block, styles.count]} />
          </View>

          {[0, 1, 2].map(item => (
            <View key={item} style={styles.card}>
              <View style={styles.cardRail} />
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <View style={[styles.block, styles.avatar]} />
                  <View style={styles.cardLines}>
                    <View style={styles.cardRow}>
                      <View style={[styles.block, styles.shop]} />
                      <View style={[styles.block, styles.status]} />
                    </View>
                    <View style={[styles.block, styles.outcome]} />
                  </View>
                </View>
                {item === 1 && <View style={[styles.block, styles.note]} />}
              </View>
            </View>
          ))}
        </View>
      </Animated.View>

      <View
        style={[
          styles.ctaArea,
          {
            paddingHorizontal: horizontal,
            paddingBottom: insets.bottom + 24,
          },
        ]}>
        <View style={styles.container}>
          <Animated.View style={[styles.block, styles.button, {opacity}]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  container: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  hero: {
    backgroundColor: colors.brand,
    paddingBottom: 42,
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroBrandBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroMark: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  heroTextCol: {
    gap: 7,
  },
  heroBlock: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
  },
  heroTitle: {
    width: 122,
    height: 24,
  },
  heroSubtitle: {
    width: 140,
    height: 12,
  },
  heroDate: {
    width: 78,
    height: 28,
    borderRadius: radius.pill,
  },
  heroPill: {
    height: 36,
    width: 240,
    borderRadius: radius.pill,
    marginTop: 16,
  },
  body: {
    flex: 1,
  },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    marginTop: -24,
    zIndex: 2,
    padding: 18,
    flexDirection: 'row',
    gap: 24,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.elevated,
  },
  metric: {
    flex: 1,
    gap: 8,
  },
  block: {
    backgroundColor: '#DCE5E3',
    borderRadius: 8,
  },
  number: {
    width: 44,
    height: 30,
  },
  caption: {
    width: 66,
    height: 11,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 14,
  },
  heading: {
    width: 146,
    height: 20,
  },
  count: {
    width: 62,
    height: 24,
    borderRadius: radius.pill,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadow.card,
  },
  cardRail: {
    width: 4,
    backgroundColor: '#C9D6D4',
  },
  cardBody: {
    flex: 1,
    padding: 14,
    gap: 11,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
  },
  cardLines: {
    flex: 1,
    gap: 8,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  shop: {
    width: '48%',
    height: 16,
  },
  status: {
    width: '28%',
    height: 20,
    borderRadius: radius.pill,
  },
  outcome: {
    width: '46%',
    height: 14,
  },
  note: {
    width: '100%',
    height: 34,
    borderRadius: radius.sm,
  },
  ctaArea: {
    paddingTop: 10,
  },
  button: {
    height: 56,
    borderRadius: radius.lg,
  },
});

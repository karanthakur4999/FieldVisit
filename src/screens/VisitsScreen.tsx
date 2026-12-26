import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Animated,
  Easing,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../App';
import {useVisitStore} from '../store/visitStore';
import {isToday} from '../utils/date';
import {VisitCard} from '../components/VisitCard';
import {DevSyncControls} from '../components/DevSyncControls';
import {VisitListSkeleton} from '../components/VisitListSkeleton';
import {BrandMark} from '../components/BrandMark';
import {PressableScale} from '../components/PressableScale';
import {PulsingDot} from '../components/PulsingDot';
import {colors, radius, shadow} from '../theme/tokens';

const splashMark = require('../../assets/FieldVisitSplashMark.png');

type Props = NativeStackScreenProps<RootStackParamList, 'Visits'>;
type FilterKey = 'all' | 'pending' | 'synced' | 'failed';

function formatHeaderDate(): string {
  return new Date()
    .toLocaleDateString([], {weekday: 'short', month: 'short', day: 'numeric'})
    .toUpperCase();
}

export function VisitsScreen({navigation}: Props) {
  const insets = useSafeAreaInsets();
  const {width} = useWindowDimensions();
  const {visits, ready, error, retry, online} = useVisitStore();
  const [filter, setFilter] = useState<FilterKey>('all');

  const today = useMemo(
    () => visits.filter(v => isToday(v.createdAt)),
    [visits],
  );
  const pending = useMemo(
    () => visits.filter(v => v.syncStatus !== 'synced').length,
    [visits],
  );
  const todaySynced = useMemo(
    () => today.filter(v => v.syncStatus === 'synced').length,
    [today],
  );
  const todayPending = useMemo(
    () =>
      today.filter(
        v => v.syncStatus === 'pending' || v.syncStatus === 'syncing',
      ).length,
    [today],
  );
  const todayFailed = useMemo(
    () => today.filter(v => v.syncStatus === 'failed').length,
    [today],
  );

  const filteredVisits = useMemo(() => {
    if (filter === 'pending') {
      return today.filter(
        v => v.syncStatus === 'pending' || v.syncStatus === 'syncing',
      );
    }
    if (filter === 'synced') {
      return today.filter(v => v.syncStatus === 'synced');
    }
    if (filter === 'failed') {
      return today.filter(v => v.syncStatus === 'failed');
    }
    return today;
  }, [filter, today]);

  const horizontal = width < 360 ? 16 : width > 700 ? 32 : 20;
  const syncRatio = today.length > 0 ? todaySynced / today.length : 0;

  const contentFade = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const countPop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!ready) {
      return;
    }
    Animated.timing(contentFade, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [contentFade, ready]);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: syncRatio,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progressAnim, syncRatio]);

  useEffect(() => {
    countPop.setValue(1.12);
    Animated.spring(countPop, {
      toValue: 1,
      tension: 240,
      friction: 14,
      useNativeDriver: true,
    }).start();
  }, [countPop, today.length, pending]);

  useEffect(() => {
    if (today.length > 0) {
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -6,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim, today.length]);

  if (!ready) {
    return <VisitListSkeleton />;
  }

  const connectionLabel =
    online === null
      ? 'Checking connection…'
      : online
      ? 'Online · visits save on this device'
      : 'Offline · visits save on this device';

  const connectionDotColor =
    online === null ? '#CBD5E1' : online ? colors.mint : colors.warningDot;

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const filterItems: Array<{key: FilterKey; label: string; count: number}> = [
    {key: 'all', label: 'All', count: today.length},
    {key: 'pending', label: 'Pending', count: todayPending},
    {key: 'synced', label: 'Synced', count: todaySynced},
    {key: 'failed', label: 'Failed', count: todayFailed},
  ];

  const remainingToday = today.length - todaySynced;

  return (
    <View style={styles.page}>
      <View
        style={[
          styles.hero,
          {paddingTop: insets.top + 12, paddingHorizontal: horizontal},
        ]}>
        <View pointerEvents="none" style={styles.heroOrbTop} />
        <View pointerEvents="none" style={styles.heroOrbBottom} />

        <View style={styles.container}>
          <View style={styles.heroHeaderRow}>
            <View style={styles.brandCluster}>
              <BrandMark size={44} variant="hero" />
              <View>
                <Text style={styles.brand}>FieldVisit</Text>
                <Text style={styles.subtitle}>Your day in the field</Text>
              </View>
            </View>
            <View style={styles.datePill}>
              <Text style={styles.dateText}>{formatHeaderDate()}</Text>
            </View>
          </View>

          <View
            style={[
              styles.connectionPill,
              online === false && styles.connectionPillOffline,
            ]}>
            <PulsingDot
              color={connectionDotColor}
              size={7}
              pulse={online === true}
            />
            <Text
              style={[
                styles.connectionText,
                online === false && styles.connectionTextOffline,
              ]}
              numberOfLines={1}>
              {connectionLabel}
            </Text>
          </View>
        </View>
      </View>

      <Animated.View
        style={[
          styles.body,
          {
            paddingHorizontal: horizontal,
            opacity: contentFade,
            transform: [
              {
                translateY: contentFade.interpolate({
                  inputRange: [0, 1],
                  outputRange: [10, 0],
                }),
              },
            ],
          },
        ]}>
        <View style={styles.bodyInner}>
          <View style={styles.summaryCard}>
            <View style={styles.metricsRow}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={`${today.length} visits today`}
                onPress={() => setFilter('all')}
                scaleTo={0.96}
                containerStyle={styles.metricWrap}
                style={styles.metric}>
                <Animated.Text
                  style={[
                    styles.metricNumber,
                    {transform: [{scale: countPop}]},
                  ]}>
                  {today.length}
                </Animated.Text>
                <Text style={styles.metricCaption}>TODAY</Text>
              </PressableScale>

              <View style={styles.metricDivider} />

              <PressableScale
                accessibilityRole="button"
                accessibilityLabel={`${pending} visits to sync`}
                onPress={() =>
                  setFilter(prev =>
                    prev === 'pending' || pending === 0 ? 'all' : 'pending',
                  )
                }
                scaleTo={0.96}
                containerStyle={styles.metricWrap}
                style={styles.metric}>
                <View style={styles.metricValueRow}>
                  <Animated.Text
                    style={[
                      styles.metricNumber,
                      pending > 0 ? styles.metricAmber : styles.metricSynced,
                      {transform: [{scale: countPop}]},
                    ]}>
                    {pending}
                  </Animated.Text>
                  {today.length > 0 && pending === 0 && (
                    <View style={styles.allSyncedChip}>
                      <Text style={styles.allSyncedText}>✓</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.metricCaption}>TO SYNC</Text>
              </PressableScale>
            </View>

            {today.length > 0 && (
              <View style={styles.progressSection}>
                <View style={styles.progressTrack}>
                  <Animated.View
                    style={[styles.progressFill, {width: progressWidth}]}
                  />
                </View>
                <View style={styles.progressMeta}>
                  <Text style={styles.progressLabel}>
                    {todaySynced} of {today.length} synced today
                  </Text>
                  <Text
                    style={[
                      styles.progressStatus,
                      remainingToday === 0
                        ? styles.progressStatusDone
                        : styles.progressStatusPending,
                    ]}>
                    {remainingToday === 0
                      ? 'All caught up'
                      : `${remainingToday} remaining`}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {!!error && (
            <View accessibilityRole="alert" style={styles.errorBanner}>
              <Text style={styles.errorIcon}>!</Text>
              <Text style={styles.errorText}>Storage issue: {error}</Text>
            </View>
          )}

          <View style={styles.listHeader}>
            <Text style={styles.heading}>Today’s visits</Text>
            <View style={styles.countPill}>
              <Text style={styles.countText}>{today.length} total</Text>
            </View>
          </View>

          {__DEV__ && <DevSyncControls />}

          {today.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
              style={styles.filterScroll}>
              {filterItems.map(item => {
                const active = filter === item.key;
                return (
                  <PressableScale
                    key={item.key}
                    accessibilityRole="button"
                    accessibilityState={{selected: active}}
                    onPress={() => setFilter(item.key)}
                    scaleTo={0.95}
                    style={[
                      styles.filterChip,
                      active && styles.filterChipActive,
                    ]}>
                    <Text
                      style={[
                        styles.filterLabel,
                        active && styles.filterLabelActive,
                      ]}>
                      {item.label}
                    </Text>
                    <View
                      style={[
                        styles.filterCount,
                        active && styles.filterCountActive,
                        !active &&
                          item.key === 'failed' &&
                          item.count > 0 &&
                          styles.filterCountFailed,
                      ]}>
                      <Text
                        style={[
                          styles.filterCountText,
                          active && styles.filterCountTextActive,
                          !active &&
                            item.key === 'failed' &&
                            item.count > 0 &&
                            styles.filterCountTextFailed,
                        ]}>
                        {item.count}
                      </Text>
                    </View>
                  </PressableScale>
                );
              })}
            </ScrollView>
          )}

          <FlatList
            style={styles.visitList}
            data={filteredVisits}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={
              filteredVisits.length ? styles.list : styles.emptyContainer
            }
            renderItem={({item, index}) => (
              <VisitCard
                visit={item}
                index={index}
                footer={
                  item.syncStatus === 'failed' ? (
                    <PressableScale
                      accessibilityRole="button"
                      onPress={() => {
                        retry(item.id).catch(() => undefined);
                      }}
                      scaleTo={0.95}
                      rippleColor="rgba(2, 92, 88, 0.12)"
                      style={styles.retryButton}>
                      <Text style={styles.retryGlyph}>↻</Text>
                      <Text style={styles.retryText}>Retry sync</Text>
                    </PressableScale>
                  ) : undefined
                }
              />
            )}
            ListEmptyComponent={
              today.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Animated.View
                    style={[
                      styles.emptyRingOuter,
                      {transform: [{translateY: floatAnim}]},
                    ]}>
                    <View style={styles.emptyRingInner}>
                      <Image
                        source={splashMark}
                        resizeMode="contain"
                        accessibilityIgnoresInvertColors
                        style={styles.emptyIcon}
                      />
                    </View>
                  </Animated.View>
                  <Text style={styles.emptyTitle}>No visits yet</Text>
                  <Text style={styles.muted}>
                    Log your first shop visit to get started.
                  </Text>
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => navigation.navigate('LogVisit')}
                    scaleTo={0.96}
                    style={styles.emptyShortcut}>
                    <Text style={styles.emptyShortcutText}>
                      ＋  Log first visit
                    </Text>
                  </PressableScale>
                </View>
              ) : (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyTitle}>
                    No {filter} visits today
                  </Text>
                  <Text style={styles.muted}>
                    Switch back to All to view every visit logged today.
                  </Text>
                  <PressableScale
                    accessibilityRole="button"
                    onPress={() => setFilter('all')}
                    scaleTo={0.96}
                    style={styles.emptyShortcut}>
                    <Text style={styles.emptyShortcutText}>
                      Show all visits
                    </Text>
                  </PressableScale>
                </View>
              )
            }
          />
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
          <PressableScale
            accessibilityRole="button"
            onPress={() => navigation.navigate('LogVisit')}
            scaleTo={0.975}
            rippleColor="rgba(166, 244, 207, 0.25)"
            containerStyle={styles.ctaShadow}
            style={styles.ctaButton}>
            <View style={styles.ctaIconBadge}>
              <Text style={styles.ctaIconText}>＋</Text>
            </View>
            <Text style={styles.ctaText}>Log a visit</Text>
          </PressableScale>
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
    overflow: 'hidden',
  },
  heroOrbTop: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    top: -70,
    right: -55,
    backgroundColor: 'rgba(166, 244, 207, 0.1)',
  },
  heroOrbBottom: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    bottom: -45,
    left: -35,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brand: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.mint,
    marginTop: 1,
  },
  datePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dateText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.7,
    fontVariant: ['tabular-nums'],
  },
  connectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.mintSoft,
    borderWidth: 1,
    borderColor: colors.mintBorder,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginTop: 16,
    gap: 6,
    maxWidth: '100%',
  },
  connectionPillOffline: {
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderColor: 'rgba(251, 191, 36, 0.45)',
  },
  connectionText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
    flexShrink: 1,
  },
  connectionTextOffline: {
    color: '#FEF3C7',
  },
  body: {
    flex: 1,
  },
  bodyInner: {
    flex: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    marginTop: -24,
    zIndex: 2,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.elevated,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricWrap: {
    flex: 1,
  },
  metric: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metricNumber: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
  },
  metricAmber: {
    color: colors.warning,
  },
  metricSynced: {
    color: colors.ink,
  },
  allSyncedChip: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  allSyncedText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.success,
  },
  metricCaption: {
    fontSize: 11,
    letterSpacing: 1,
    color: colors.inkMuted,
    marginTop: 2,
    fontWeight: '700',
  },
  metricDivider: {
    width: 1,
    height: 44,
    backgroundColor: colors.divider,
    marginHorizontal: 10,
  },
  progressSection: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    gap: 7,
  },
  progressTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceInset,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.brand,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkMuted,
    fontVariant: ['tabular-nums'],
  },
  progressStatus: {
    fontSize: 12,
    fontWeight: '700',
  },
  progressStatusDone: {
    color: colors.success,
  },
  progressStatusPending: {
    color: colors.warning,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 14,
    gap: 9,
  },
  errorIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.danger,
    color: colors.white,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 20,
    overflow: 'hidden',
  },
  errorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 10,
  },
  heading: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.ink,
    letterSpacing: -0.3,
  },
  countPill: {
    backgroundColor: colors.brandSoft,
    borderWidth: 1,
    borderColor: colors.brandBorder,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countText: {
    color: colors.brand,
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  filterScroll: {
    flexGrow: 0,
    marginBottom: 12,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 7,
    paddingLeft: 12,
    paddingRight: 8,
  },
  filterChipActive: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.inkSecondary,
  },
  filterLabelActive: {
    color: colors.white,
  },
  filterCount: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    backgroundColor: colors.surfaceInset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterCountActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  filterCountFailed: {
    backgroundColor: colors.dangerSoft,
  },
  filterCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.inkMuted,
    fontVariant: ['tabular-nums'],
  },
  filterCountTextActive: {
    color: colors.white,
  },
  filterCountTextFailed: {
    color: colors.danger,
  },
  visitList: {
    flex: 1,
  },
  list: {
    paddingTop: 2,
    paddingBottom: 16,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  emptyBox: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  emptyRingOuter: {
    width: 102,
    height: 102,
    borderRadius: 51,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: colors.brandBorder,
  },
  emptyRingInner: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.cta,
  },
  emptyIcon: {
    width: 50,
    height: 50,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.ink,
    marginBottom: 6,
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  muted: {
    fontSize: 14,
    color: colors.inkMuted,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 260,
  },
  emptyShortcut: {
    marginTop: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.brandBorder,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 10,
    ...shadow.card,
  },
  emptyShortcutText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brandSoft,
    borderWidth: 1,
    borderColor: colors.brandBorder,
    borderRadius: radius.pill,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  retryGlyph: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.brand,
  },
  retryText: {
    color: colors.brand,
    fontSize: 12,
    fontWeight: '700',
  },
  ctaArea: {
    paddingTop: 10,
  },
  ctaShadow: {
    borderRadius: radius.lg,
    backgroundColor: colors.brand,
    ...shadow.cta,
  },
  ctaButton: {
    flexDirection: 'row',
    backgroundColor: colors.brand,
    borderRadius: radius.lg,
    minHeight: 56,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    overflow: 'hidden',
  },
  ctaIconBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaIconText: {
    color: colors.brandDark,
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 19,
  },
  ctaText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.1,
  },
});

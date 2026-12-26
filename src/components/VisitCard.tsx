import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, StyleSheet, Text, View} from 'react-native';
import {Visit} from '../types/visit';
import {
  colors,
  outcomeMeta,
  radius,
  shadow,
  syncStatusMeta,
} from '../theme/tokens';
import {PressableScale} from './PressableScale';
import {PulsingDot} from './PulsingDot';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return 'S';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatFullDateTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

interface VisitCardProps {
  visit: Visit;
  index?: number;
  footer?: React.ReactNode;
}

export function VisitCard({visit, index = 0, footer}: VisitCardProps) {
  const [expanded, setExpanded] = useState(false);
  const entrance = useRef(new Animated.Value(0)).current;
  const detailAnim = useRef(new Animated.Value(0)).current;

  const status = syncStatusMeta[visit.syncStatus];
  const outcome = outcomeMeta[visit.outcome];
  const initials = getInitials(visit.shopName);

  useEffect(() => {
    const delay = Math.min(index * 45, 225);
    Animated.timing(entrance, {
      toValue: 1,
      duration: 320,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [entrance, index]);

  function toggleExpanded() {
    const next = !expanded;
    setExpanded(next);
    Animated.timing(detailAnim, {
      toValue: next ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }

  return (
    <Animated.View
      style={[
        styles.outer,
        {
          opacity: entrance,
          transform: [
            {
              translateY: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [12, 0],
              }),
            },
          ],
        },
      ]}>
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{expanded}}
        accessibilityHint="Shows visit timestamp and sync details"
        onPress={toggleExpanded}
        scaleTo={0.985}
        rippleColor="rgba(2, 92, 88, 0.06)"
        containerStyle={styles.cardShadow}
        style={styles.cardInner}>
        <View style={[styles.accentRail, {backgroundColor: status.accent}]} />
        <View style={styles.body}>
          <View style={styles.headerRow}>
            <View
              style={[
                styles.avatar,
                {backgroundColor: outcome.bg, borderColor: outcome.border},
              ]}>
              <Text style={[styles.avatarText, {color: outcome.color}]}>
                {initials}
              </Text>
            </View>

            <View style={styles.titleBlock}>
              <View style={styles.nameRow}>
                <Text style={styles.name} numberOfLines={1}>
                  {visit.shopName}
                </Text>
                <View
                  style={[
                    styles.statusPill,
                    {backgroundColor: status.bg, borderColor: status.border},
                  ]}>
                  {visit.syncStatus === 'syncing' ? (
                    <PulsingDot color={status.accent} size={6} pulse />
                  ) : (
                    <Text style={[styles.statusGlyph, {color: status.text}]}>
                      {status.glyph}
                    </Text>
                  )}
                  <Text style={[styles.statusText, {color: status.text}]}>
                    {status.label}
                  </Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View
                  style={[
                    styles.outcomeChip,
                    {backgroundColor: outcome.bg, borderColor: outcome.border},
                  ]}>
                  <Text style={[styles.outcomeGlyph, {color: outcome.color}]}>
                    {outcome.glyph}
                  </Text>
                  <Text style={[styles.outcomeText, {color: outcome.color}]}>
                    {visit.outcome}
                  </Text>
                </View>
                <Text style={styles.time}>{formatTime(visit.createdAt)}</Text>
                <Animated.View
                  style={[
                    styles.chevronWrap,
                    {
                      transform: [
                        {
                          rotate: detailAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0deg', '180deg'],
                          }),
                        },
                      ],
                    },
                  ]}>
                  <View style={styles.chevron} />
                </Animated.View>
              </View>
            </View>
          </View>

          {!!visit.note && (
            <View style={styles.noteBox}>
              <View style={styles.noteRail} />
              <Text style={styles.note}>{visit.note}</Text>
            </View>
          )}

          {!!visit.lastSyncError && (
            <View style={styles.errorBox}>
              <Text style={styles.errorIcon}>!</Text>
              <Text style={styles.error}>{visit.lastSyncError}</Text>
            </View>
          )}

          {expanded && (
            <Animated.View
              style={[
                styles.detailsDrawer,
                {
                  opacity: detailAnim,
                  transform: [
                    {
                      translateY: detailAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-4, 0],
                      }),
                    },
                  ],
                },
              ]}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Logged</Text>
                <Text style={styles.detailValue}>
                  {formatFullDateTime(visit.createdAt)}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Sync attempts</Text>
                <Text style={styles.detailValue}>{visit.retryCount}</Text>
              </View>
            </Animated.View>
          )}

          {footer && <View style={styles.footer}>{footer}</View>}
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    marginBottom: 12,
  },
  cardShadow: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  cardInner: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  accentRail: {
    width: 4,
  },
  body: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  titleBlock: {
    flex: 1,
    gap: 7,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexShrink: 0,
  },
  statusGlyph: {
    fontSize: 10,
    fontWeight: '800',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  outcomeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.xs,
    borderWidth: 1,
  },
  outcomeGlyph: {
    fontSize: 10,
    fontWeight: '800',
  },
  outcomeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  time: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.inkMuted,
    fontVariant: ['tabular-nums'],
    marginLeft: 'auto',
  },
  chevronWrap: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevron: {
    width: 8,
    height: 8,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.inkSecondary,
    transform: [{translateY: -1.5}, {rotate: '45deg'}],
  },
  noteBox: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceInset,
    borderRadius: radius.sm,
    marginTop: 11,
    paddingVertical: 9,
    paddingRight: 12,
    paddingLeft: 10,
    gap: 9,
  },
  noteRail: {
    width: 2.5,
    borderRadius: 2,
    backgroundColor: colors.brandBorder,
  },
  note: {
    flex: 1,
    fontSize: 13,
    color: colors.inkSecondary,
    lineHeight: 19,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    borderRadius: radius.sm,
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },
  errorIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.danger,
    color: colors.white,
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 18,
    overflow: 'hidden',
  },
  error: {
    flex: 1,
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  detailsDrawer: {
    marginTop: 11,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: colors.inkMuted,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 12,
    color: colors.ink,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    marginTop: 11,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});

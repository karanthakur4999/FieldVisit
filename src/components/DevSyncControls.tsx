import React, {useRef, useState} from 'react';
import {Animated, Easing, StyleSheet, Text, View} from 'react-native';
import {failNextSyncs} from '../services/mockApi';
import {syncPendingVisits} from '../services/syncService';
import {colors, radius} from '../theme/tokens';
import {PressableScale} from './PressableScale';

export function DevSyncControls() {
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState('');
  const panelAnim = useRef(new Animated.Value(0)).current;

  function setFailureCount(count: number) {
    failNextSyncs(count);
    setMessage(
      count === 0
        ? 'Simulated failures cleared.'
        : `Configured to simulate ${count} request failure${
            count === 1 ? '' : 's'
          }.`,
    );
  }

  function toggleExpanded() {
    const next = !expanded;
    setExpanded(next);
    Animated.timing(panelAnim, {
      toValue: next ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }

  return (
    <View style={styles.container}>
      <PressableScale
        accessibilityRole="button"
        accessibilityState={{expanded}}
        onPress={toggleExpanded}
        scaleTo={0.96}
        containerStyle={styles.toggleWrap}
        style={[styles.toggle, expanded && styles.toggleActive]}>
        <View style={styles.devBadge}>
          <Text style={styles.devBadgeText}>DEV</Text>
        </View>
        <Text style={styles.toggleText}>
          Sync testing {expanded ? '−' : '+'}
        </Text>
      </PressableScale>

      {expanded && (
        <Animated.View
          style={[
            styles.panel,
            {
              opacity: panelAnim,
              transform: [
                {
                  translateY: panelAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-6, 0],
                  }),
                },
              ],
            },
          ]}>
          <Text style={styles.caption}>
            DEVELOPMENT ONLY · Does not change saved visits
          </Text>
          <View style={styles.actions}>
            <PressableScale
              accessibilityRole="button"
              onPress={() => {
                setFailureCount(0);
                syncPendingVisits().catch(() => undefined);
              }}
              scaleTo={0.95}
              style={[styles.action, styles.actionPrimary]}>
              <Text style={styles.actionPrimaryText}>Normal sync</Text>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              onPress={() => setFailureCount(1)}
              scaleTo={0.95}
              style={styles.action}>
              <Text style={styles.actionText}>Fail next 1</Text>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              onPress={() => setFailureCount(3)}
              scaleTo={0.95}
              style={styles.action}>
              <Text style={styles.actionText}>Fail next 3</Text>
            </PressableScale>
            <PressableScale
              accessibilityRole="button"
              onPress={() => setFailureCount(0)}
              scaleTo={0.95}
              style={styles.action}>
              <Text style={styles.actionText}>Reset failures</Text>
            </PressableScale>
          </View>
          {!!message && (
            <View style={styles.messageBox}>
              <Text accessibilityLiveRegion="polite" style={styles.message}>
                {message}
              </Text>
            </View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  toggleWrap: {
    alignSelf: 'flex-start',
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceInset,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleActive: {
    backgroundColor: colors.brandSoft,
    borderColor: colors.brandBorder,
  },
  devBadge: {
    backgroundColor: colors.inkSecondary,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  devBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: 0.6,
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.inkSecondary,
  },
  panel: {
    backgroundColor: colors.surfaceInset,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    marginTop: 8,
  },
  caption: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.inkMuted,
    letterSpacing: 0.4,
    marginBottom: 9,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  action: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingVertical: 8,
    paddingHorizontal: 11,
  },
  actionPrimary: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  actionPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand,
  },
  messageBox: {
    marginTop: 9,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  message: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkSecondary,
  },
});

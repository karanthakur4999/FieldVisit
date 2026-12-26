import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {failNextSyncs} from '../services/mockApi';
import {syncPendingVisits} from '../services/syncService';

export function DevSyncControls() {
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState('');

  function setFailureCount(count: number) {
    failNextSyncs(count);
    setMessage(count === 0 ? 'Simulated failures cleared.' : `Configured to simulate ${count} request failure${count === 1 ? '' : 's'}.`);
  }

  return <View style={styles.container}>
    <Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={() => setExpanded(value => !value)} style={styles.toggle}>
      <Text style={styles.toggleText}>DEV · Sync testing {expanded ? '−' : '+'}</Text>
    </Pressable>
    {expanded && <View style={styles.panel}>
      <Text style={styles.caption}>DEVELOPMENT ONLY · Does not change saved visits</Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" style={styles.action} onPress={() => {setFailureCount(0); syncPendingVisits().catch(() => undefined);}}><Text style={styles.actionText}>Normal sync</Text></Pressable>
        <Pressable accessibilityRole="button" style={styles.action} onPress={() => setFailureCount(1)}><Text style={styles.actionText}>Fail next 1</Text></Pressable>
        <Pressable accessibilityRole="button" style={styles.action} onPress={() => setFailureCount(3)}><Text style={styles.actionText}>Fail next 3</Text></Pressable>
        <Pressable accessibilityRole="button" style={styles.action} onPress={() => setFailureCount(0)}><Text style={styles.actionText}>Reset failures</Text></Pressable>
      </View>
      {!!message && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  container: {marginTop: 8},
  toggle: {alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 2},
  toggleText: {fontSize: 11, fontWeight: '700', color: '#64718a'},
  panel: {backgroundColor: '#eef2f8', borderRadius: 12, padding: 10, marginBottom: 4},
  caption: {fontSize: 10, fontWeight: '700', color: '#64718a', marginBottom: 8},
  actions: {flexDirection: 'row', flexWrap: 'wrap', gap: 6},
  action: {backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#dfe5ef', paddingVertical: 8, paddingHorizontal: 10},
  actionText: {fontSize: 12, fontWeight: '600', color: '#29469c'},
  message: {fontSize: 11, color: '#526078', marginTop: 7},
});

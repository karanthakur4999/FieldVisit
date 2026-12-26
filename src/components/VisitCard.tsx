import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {Visit} from '../types/visit';
const colors: Record<Visit['syncStatus'], string> = {pending: '#b7791f', syncing: '#2563eb', synced: '#15803d', failed: '#b91c1c'};
const labels: Record<Visit['syncStatus'], string> = {pending: 'Waiting to sync', syncing: 'Syncing…', synced: 'Synced', failed: 'Sync failed'};
export function VisitCard({visit}: {visit: Visit}) {
  return <View style={styles.card}><View style={styles.row}><Text style={styles.name}>{visit.shopName}</Text><Text style={[styles.status, {color: colors[visit.syncStatus]}]}>{labels[visit.syncStatus]}</Text></View>
    <Text style={styles.outcome}>{visit.outcome} · {new Date(visit.createdAt).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})}</Text>
    {!!visit.note && <Text style={styles.note}>{visit.note}</Text>}{!!visit.lastSyncError && <Text style={styles.error}>{visit.lastSyncError}</Text>}</View>;
}
const styles = StyleSheet.create({card: {backgroundColor: '#fff', padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e7ebf2'}, row: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8}, name: {fontSize: 16, fontWeight: '700', color: '#162033', flex: 1}, status: {fontSize: 12, fontWeight: '700'}, outcome: {color: '#526078', marginTop: 7}, note: {color: '#354158', marginTop: 9, lineHeight: 20}, error: {color: '#b91c1c', fontSize: 12, marginTop: 6}});

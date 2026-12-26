import React from 'react';
import {View, Text, Pressable, FlatList, StyleSheet, ActivityIndicator, useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../App';
import {useVisitStore} from '../store/visitStore';
import {isToday} from '../utils/date';
import {VisitCard} from '../components/VisitCard';
import {DevSyncControls} from '../components/DevSyncControls';

type Props = NativeStackScreenProps<RootStackParamList, 'Visits'>;
export function VisitsScreen({navigation}: Props) {
  const {width} = useWindowDimensions();
  const {visits, ready, error, retry, online} = useVisitStore();
  const today = visits.filter(v => isToday(v.createdAt));
  const pending = visits.filter(v => v.syncStatus !== 'synced').length;
  const horizontal = width < 360 ? 16 : width > 700 ? 32 : 22;

  if (!ready) return <SafeAreaView style={styles.center} edges={['top', 'bottom']}><ActivityIndicator color="#3157d5"/><Text style={styles.muted}>Loading your visits…</Text></SafeAreaView>;

  return <SafeAreaView style={styles.page} edges={['top', 'bottom']}>
    <View style={[styles.content, {paddingHorizontal: horizontal}]}>
      <View style={styles.header}><Text style={styles.brand}>FieldVisit</Text><Text style={styles.subtitle}>Your day in the field</Text></View>
      <View style={styles.banner}><View style={[styles.dot, !online && styles.offlineDot]}/><Text style={styles.bannerText}>{online === null ? 'Checking connection…' : online ? 'Online · visits save on this device' : 'Offline · visits save on this device'}</Text></View>
      <View style={styles.summary}>
        <View style={styles.metric}><Text style={styles.number}>{today.length}</Text><Text style={styles.caption}>TODAY</Text></View>
        <View style={styles.metric}><Text style={styles.number}>{pending}</Text><Text style={styles.caption}>TO SYNC</Text></View>
      </View>
      {!!error && <Text accessibilityRole="alert" style={styles.error}>Storage issue: {error}</Text>}
      <View style={styles.listHeader}><Text style={styles.heading}>Today’s visits</Text><Text style={styles.count}>{today.length} total</Text></View>
      {__DEV__ && <DevSyncControls />}
      <FlatList
        style={styles.visitList}
        data={today}
        keyExtractor={item => item.id}
        contentContainerStyle={today.length ? styles.list : styles.empty}
        renderItem={({item}) => <View><VisitCard visit={item}/>{item.syncStatus === 'failed' && <Pressable accessibilityRole="button" style={styles.retry} onPress={() => {retry(item.id).catch(() => undefined);}}><Text style={styles.retryText}>Retry sync</Text></Pressable>}</View>}
        ListEmptyComponent={<View style={styles.emptyBox}><Text style={styles.emptyTitle}>No visits yet</Text><Text style={styles.muted}>Log your first shop visit to get started.</Text></View>}
      />
      <Pressable accessibilityRole="button" style={styles.button} onPress={() => navigation.navigate('LogVisit')}><Text style={styles.buttonText}>＋  Log a visit</Text></Pressable>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  page: {flex: 1, backgroundColor: '#f5f7fb'},
  content: {flex: 1, width: '100%', maxWidth: 680, alignSelf: 'center', paddingTop: 12},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f7fb'},
  header: {marginBottom: 16},
  brand: {fontSize: 28, fontWeight: '800', color: '#17233c', letterSpacing: -0.7},
  subtitle: {fontSize: 14, color: '#68758b', marginTop: 3},
  banner: {flexDirection: 'row', alignItems: 'center', backgroundColor: '#eaf0ff', padding: 12, borderRadius: 12, gap: 9, minHeight: 46},
  dot: {height: 8, width: 8, backgroundColor: '#3157d5', borderRadius: 5},
  offlineDot: {backgroundColor: '#d97706'},
  bannerText: {fontSize: 13, color: '#29469c', fontWeight: '600', flexShrink: 1},
  summary: {backgroundColor: '#fff', borderRadius: 16, marginTop: 14, padding: 16, flexDirection: 'row', gap: 24, borderWidth: 1, borderColor: '#e7ebf2'},
  metric: {flex: 1},
  number: {fontSize: 24, fontWeight: '800', color: '#17233c'},
  caption: {fontSize: 10, letterSpacing: 1.1, color: '#738097', marginTop: 3, fontWeight: '700'},
  listHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10},
  heading: {fontSize: 18, fontWeight: '700', color: '#17233c'},
  count: {color: '#7c879b', fontSize: 13},
  visitList: {flex: 1},
  list: {paddingBottom: 8},
  empty: {flexGrow: 1},
  emptyBox: {alignItems: 'center', paddingTop: 44, paddingHorizontal: 12},
  emptyTitle: {fontSize: 17, fontWeight: '700', color: '#27334a', marginBottom: 7, textAlign: 'center'},
  muted: {color: '#77839a', marginTop: 8, textAlign: 'center'},
  button: {backgroundColor: '#3157d5', borderRadius: 15, minHeight: 54, paddingHorizontal: 16, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', marginTop: 10, marginBottom: 8},
  buttonText: {color: '#fff', fontWeight: '700', fontSize: 16},
  retry: {alignSelf: 'flex-end', padding: 8, marginTop: -10, marginBottom: 8},
  retryText: {color: '#3157d5', fontWeight: '700'},
  error: {color: '#b91c1c', marginTop: 8},
});

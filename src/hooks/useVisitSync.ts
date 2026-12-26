import {useEffect} from 'react';
import NetInfo from '@react-native-community/netinfo';
import {useVisitStore} from '../store/visitStore';
import {configureSync, setSyncConnectivity, syncPendingVisits} from '../services/syncService';

export function useVisitSync() {
  const hydrate = useVisitStore(s => s.hydrate);
  useEffect(() => {
    configureSync(visits => useVisitStore.getState().setVisits(visits));
    const applyConnectivity = (state: Awaited<ReturnType<typeof NetInfo.fetch>>) => {
      const connected = Boolean(state.isConnected && state.isInternetReachable !== false);
      setSyncConnectivity(connected);
      useVisitStore.getState().setOnline(state.isConnected === null ? null : connected);
      if (connected && useVisitStore.getState().ready) syncPendingVisits().catch(() => undefined);
    };
    const unsubscribe = NetInfo.addEventListener(applyConnectivity);
    hydrate().then(() => NetInfo.fetch()).then(applyConnectivity).catch(() => undefined);
    return unsubscribe;
  }, [hydrate]);
}

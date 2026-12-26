import {create} from 'zustand';
import {Visit} from '../types/visit';
import {mutateVisits} from '../services/storageService';
import {syncPendingVisits} from '../services/syncService';

interface VisitState { visits: Visit[]; ready: boolean; saving: boolean; online: boolean | null; error: string | null;
  hydrate: () => Promise<void>; addVisit: (visit: Visit) => Promise<void>; setVisits: (visits: Visit[]) => void; setOnline: (online: boolean | null) => void; retry: (id: string) => Promise<void>; }
export const useVisitStore = create<VisitState>((set, get) => ({
  visits: [], ready: false, saving: false, online: null, error: null,
  hydrate: async () => { try { const visits = await mutateVisits(current => current.map(v => v.syncStatus === 'syncing' ? {...v, syncStatus: 'pending' as const} : v)); set({visits, ready: true, error: null}); } catch (e) {set({ready: true, error: e instanceof Error ? e.message : 'Could not load visits.'});} },
  addVisit: async visit => {
    if (get().saving) throw new Error('A visit is already being saved.');
    set({saving: true, error: null});
    try { const visits = await mutateVisits(current => [visit, ...current]); set({visits}); syncPendingVisits().catch(() => undefined); }
    catch (e) {const message = e instanceof Error ? e.message : 'Visit could not be saved.'; set({error: message}); throw new Error(message);}
    finally {set({saving: false});}
  },
  setVisits: visits => set({visits}),
  setOnline: online => set({online}),
  retry: async id => { const visits: Visit[] = await mutateVisits(current => current.map(v => v.id === id ? {...v, syncStatus: 'pending' as const, retryCount: 0} : v)); set({visits}); await syncPendingVisits(true, id); },
}));

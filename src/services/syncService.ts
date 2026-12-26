import {loadVisits, mutateVisits} from './storageService';
import {sendVisit} from './mockApi';
import {Visit} from '../types/visit';

export const MAX_AUTOMATIC_ATTEMPTS = 3;
export const RETRY_DELAYS_MS = [500, 1000] as const;
let runner: Promise<void> | null = null;
let connected = false;
let rescanRequested = false;
const manualVisitIds = new Set<string>();
let publish: ((visits: Visit[]) => void) | undefined;

export function configureSync(onVisits: (visits: Visit[]) => void) { publish = onVisits; }
export function setSyncConnectivity(isConnected: boolean) { connected = isConnected; }

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Manual requests are scoped to a visit; calls during an active run request another scan. */
export function syncPendingVisits(manual = false, manualVisitId?: string): Promise<void> {
  if (manual && manualVisitId) manualVisitIds.add(manualVisitId);
  if (runner) {
    rescanRequested = true;
    return runner;
  }
  runner = run().finally(() => { runner = null; });
  return runner;
}

async function run(): Promise<void> {
  do {
    rescanRequested = false;
    while (connected) {
      const manualId = manualVisitIds.values().next().value as string | undefined;
      if (manualId) {
        manualVisitIds.delete(manualId);
        await syncVisit(manualId, true);
        continue;
      }

      // This read only selects an ID. Every status mutation rereads the latest collection atomically.
      const visits = await loadVisits();
      const pending = visits.find(visit => visit.syncStatus === 'pending');
      if (!pending) break;
      await syncVisit(pending.id, false);
    }
  } while (connected && (rescanRequested || manualVisitIds.size > 0));
}

async function syncVisit(id: string, manual: boolean): Promise<void> {
  const maxAttempts = manual ? 1 : MAX_AUTOMATIC_ATTEMPTS;
  let attempts = 0;

  while (connected && attempts < maxAttempts) {
    let started = false;
    const syncingVisits = await mutateVisits(current => current.map(visit => {
      const eligible = visit.id === id && (visit.syncStatus === 'pending' || ((manual || attempts > 0) && visit.syncStatus === 'failed'));
      if (!eligible) return visit;
      started = true;
      return {...visit, syncStatus: 'syncing', retryCount: visit.retryCount + 1, lastSyncError: undefined};
    }));
    publish?.(syncingVisits);
    if (!started) return;
    attempts += 1;

    const visit = syncingVisits.find(item => item.id === id);
    if (!visit) return;
    let requestFailed = false;
    let requestError: unknown;
    try { await sendVisit(visit); } catch (error) { requestFailed = true; requestError = error; }

    if (!requestFailed && connected) {
      const syncedVisits = await mutateVisits(current => current.map(item => item.id === id && item.syncStatus === 'syncing'
        ? {...item, syncStatus: 'synced', lastSyncError: undefined}
        : item));
      publish?.(syncedVisits);
      return;
    }

    if (!connected) {
      const pendingVisits = await mutateVisits(current => current.map(item => item.id === id && item.syncStatus === 'syncing'
        ? {...item, syncStatus: 'pending', lastSyncError: undefined}
        : item));
      publish?.(pendingVisits);
      return;
    }

    const message = requestError instanceof Error ? requestError.message : 'Sync failed.';
    const failedVisits = await mutateVisits(current => current.map(item => item.id === id && item.syncStatus === 'syncing'
      ? {...item, syncStatus: 'failed', lastSyncError: message}
      : item));
    publish?.(failedVisits);
    if (manual || attempts >= maxAttempts) return;
    await wait(RETRY_DELAYS_MS[attempts - 1]);
  }
}

jest.mock('@react-native-async-storage/async-storage', () => {
  let value: string | null = null;
  return {__esModule: true, default: {getItem: jest.fn(async () => value), setItem: jest.fn(async (_key: string, next: string) => {value = next;}), removeItem: jest.fn(async () => {value = null;})}};
});
import AsyncStorage from '@react-native-async-storage/async-storage';
import {configureSync, RETRY_DELAYS_MS, setSyncConnectivity, syncPendingVisits} from '../src/services/syncService';
import {failNextSyncs} from '../src/services/mockApi';
import {mutateVisits} from '../src/services/storageService';
import {useVisitStore} from '../src/store/visitStore';
import {Visit} from '../src/types/visit';

const storage = AsyncStorage as unknown as {getItem: jest.Mock; setItem: jest.Mock};
const visit = (id: string): Visit => ({id, shopName: `Shop ${id}`, outcome: 'Other', note: '', createdAt: new Date().toISOString(), syncStatus: 'pending', retryCount: 0});
let memory = '';

beforeEach(() => {
  storage.getItem.mockImplementation(async () => memory);
  storage.setItem.mockClear();
  storage.setItem.mockImplementation(async (_key: string, value: string) => {memory = value;});
  memory = JSON.stringify([visit('v1')]);
  failNextSyncs(0);
  setSyncConnectivity(true);
  configureSync(() => undefined);
});

test('syncs a pending visit successfully', async () => {
  await syncPendingVisits();
  expect(JSON.parse(memory)[0].syncStatus).toBe('synced');
});

test('retries one temporary failure and stops after success', async () => {
  failNextSyncs(1);
  await syncPendingVisits();
  expect(JSON.parse(memory)[0].syncStatus).toBe('synced');
  expect(JSON.parse(memory)[0].retryCount).toBe(2);
  expect(RETRY_DELAYS_MS).toEqual([500, 1000]);
});

test('exhausts exactly three automatic attempts and preserves the local visit', async () => {
  failNextSyncs(3);
  await syncPendingVisits();
  const [saved] = JSON.parse(memory) as Visit[];
  expect(saved).toMatchObject({id: 'v1', syncStatus: 'failed', retryCount: 3});
  expect(saved.shopName).toBe('Shop v1');
});

test('manual retry makes one attempt and can sync a failed visit', async () => {
  failNextSyncs(3);
  await syncPendingVisits();
  useVisitStore.setState({visits: JSON.parse(memory) as Visit[]});
  failNextSyncs(1);
  await useVisitStore.getState().retry('v1');
  expect(JSON.parse(memory)[0]).toMatchObject({syncStatus: 'failed', retryCount: 1});
  failNextSyncs(0);
  await useVisitStore.getState().retry('v1');
  expect(JSON.parse(memory)[0].syncStatus).toBe('synced');
});

test('concurrent visit creation and sync status updates preserve both records', async () => {
  const syncing = syncPendingVisits();
  const created = mutateVisits(current => [visit('v2'), ...current]);
  await Promise.all([syncing, created]);
  const saved = JSON.parse(memory) as Visit[];
  expect(saved).toHaveLength(2);
  expect(saved.find(item => item.id === 'v1')?.syncStatus).toBe('synced');
  expect(saved.find(item => item.id === 'v2')?.shopName).toBe('Shop v2');
});

test('concurrent synchronization calls share a runner without duplicate attempts', async () => {
  const first = syncPendingVisits();
  const second = syncPendingVisits();
  expect(second).toBe(first);
  await Promise.all([first, second]);
  expect(JSON.parse(memory)[0].retryCount).toBe(1);
});

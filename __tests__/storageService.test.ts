jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {getItem: jest.fn(), setItem: jest.fn()},
}));
import AsyncStorage from '@react-native-async-storage/async-storage';
import {mutateVisits} from '../src/services/storageService';
import {Visit} from '../src/types/visit';

const storage = AsyncStorage as unknown as {getItem: jest.Mock; setItem: jest.Mock};
const makeVisit = (id: string): Visit => ({id, shopName: id, outcome: 'Other', note: '', createdAt: new Date().toISOString(), syncStatus: 'pending', retryCount: 0});
let persisted: string;

beforeEach(() => {
  persisted = JSON.stringify([makeVisit('existing')]);
  storage.getItem.mockImplementation(async () => persisted);
  storage.setItem.mockImplementation(async (_key: string, value: string) => {persisted = value;});
});

test('serialized read-modify-write operations use the latest persisted collection', async () => {
  let releaseFirstWrite: () => void = () => undefined;
  let markFirstWriteStarted: () => void = () => undefined;
  const firstWriteStarted = new Promise<void>(resolve => {markFirstWriteStarted = resolve;});
  const firstWriteBlocked = new Promise<void>(resolve => {releaseFirstWrite = resolve;});
  storage.setItem.mockImplementationOnce(async (_key: string, value: string) => {
    markFirstWriteStarted();
    await firstWriteBlocked;
    persisted = value;
  });

  const create = mutateVisits(current => [makeVisit('new'), ...current]);
  await firstWriteStarted;
  const syncExisting = mutateVisits(current => current.map(item => item.id === 'existing' ? {...item, syncStatus: 'synced'} : item));
  releaseFirstWrite();
  await Promise.all([create, syncExisting]);

  const saved = JSON.parse(persisted) as Visit[];
  expect(saved.map(item => item.id).sort()).toEqual(['existing', 'new']);
  expect(saved.find(item => item.id === 'existing')?.syncStatus).toBe('synced');
});

test('the mutation queue recovers after an individual storage write fails', async () => {
  storage.setItem.mockRejectedValueOnce(new Error('disk full'));
  await expect(mutateVisits(current => [makeVisit('not-written'), ...current])).rejects.toThrow('disk full');

  await mutateVisits(current => [makeVisit('after-failure'), ...current]);
  const saved = JSON.parse(persisted) as Visit[];
  expect(saved.map(item => item.id).sort()).toEqual(['after-failure', 'existing']);
});

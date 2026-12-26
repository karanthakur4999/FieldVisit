import AsyncStorage from '@react-native-async-storage/async-storage';
import {Visit} from '../types/visit';

const KEY = '@fieldvisit/visits-v1';
let mutationQueue: Promise<void> = Promise.resolve();

async function readVisitsFromStorage(): Promise<Visit[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error('Saved visits have an invalid format.');
  return parsed as Visit[];
}

export async function loadVisits(): Promise<Visit[]> {
  return readVisitsFromStorage();
}

/** Reads, changes and persists the latest collection as one serialized operation. */
export function mutateVisits(mutator: (current: Visit[]) => Visit[]): Promise<Visit[]> {
  const operation = mutationQueue.then(async () => {
    const current = await readVisitsFromStorage();
    const updated = mutator(current);
    await AsyncStorage.setItem(KEY, JSON.stringify(updated));
    return updated;
  });

  // Keep the queue usable after a failed read, mutation, or storage write.
  mutationQueue = operation.then(() => undefined, () => undefined);
  return operation;
}


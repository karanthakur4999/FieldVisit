import {Visit} from '../types/visit';

let failuresRemaining = 0;
export function failNextSyncs(count: number) { failuresRemaining = Math.max(0, Math.floor(count)); }
export async function sendVisit(_visit: Visit): Promise<void> {
  await new Promise<void>(resolve => setTimeout(resolve, 350));
  if (failuresRemaining > 0) { failuresRemaining -= 1; throw new Error('Simulated temporary server failure.'); }
}

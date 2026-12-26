export const outcomes = ['Order placed', 'Follow-up required', 'Not interested', 'Shop closed', 'Other'] as const;
export type VisitOutcome = (typeof outcomes)[number];
export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed';
export interface Visit {
  id: string;
  shopName: string;
  outcome: VisitOutcome;
  note: string;
  createdAt: string;
  syncStatus: SyncStatus;
  retryCount: number;
  lastSyncError?: string;
}

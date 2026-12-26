import {Platform} from 'react-native';
import type {SyncStatus, VisitOutcome} from '../types/visit';

export const colors = {
  // Core FieldVisit brand palette (matches launcher icon & splash screen)
  brand: '#025C58',
  brandDark: '#014643',
  brandMid: '#0A756F',
  brandSoft: '#E6F4F2',
  brandBorder: '#B9DFDA',
  mint: '#A6F4CF',
  mintSoft: 'rgba(166, 244, 207, 0.16)',
  mintBorder: 'rgba(166, 244, 207, 0.34)',

  // Neutrals
  canvas: '#F2F6F5',
  surface: '#FFFFFF',
  surfaceInset: '#EEF3F2',
  border: '#E0E8E6',
  borderStrong: '#C8D6D3',
  divider: '#EAEFEE',

  // Typography
  ink: '#0D1F1E',
  inkSecondary: '#475E5B',
  inkMuted: '#6E8380',
  inkSubtle: '#8DA19E',
  white: '#FFFFFF',

  // Feedback
  danger: '#B91C1C',
  dangerSoft: '#FDECEC',
  dangerBorder: '#F5C4C4',
  warning: '#B45309',
  warningSoft: '#FEF4E4',
  warningDot: '#F59E0B',
  success: '#0D6B41',
  successSoft: '#E6F6EE',
  info: '#1D4ED8',
  infoSoft: '#E8F1FE',
} as const;

export const radius = {
  xs: 8,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 28,
  pill: 999,
} as const;

export const shadow = {
  card: Platform.select({
    ios: {
      shadowColor: '#042A28',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    default: {
      elevation: 2,
    },
  }),
  elevated: Platform.select({
    ios: {
      shadowColor: '#042A28',
      shadowOffset: {width: 0, height: 8},
      shadowOpacity: 0.11,
      shadowRadius: 18,
    },
    default: {
      elevation: 6,
    },
  }),
  cta: Platform.select({
    ios: {
      shadowColor: '#025C58',
      shadowOffset: {width: 0, height: 6},
      shadowOpacity: 0.24,
      shadowRadius: 12,
    },
    default: {
      elevation: 5,
    },
  }),
  dock: Platform.select({
    ios: {
      shadowColor: '#042A28',
      shadowOffset: {width: 0, height: -4},
      shadowOpacity: 0.06,
      shadowRadius: 12,
    },
    default: {
      elevation: 10,
    },
  }),
} as const;

export const syncStatusMeta: Record<
  SyncStatus,
  {
    label: string;
    shortLabel: string;
    glyph: string;
    accent: string;
    text: string;
    bg: string;
    border: string;
  }
> = {
  pending: {
    label: 'Waiting to sync',
    shortLabel: 'Pending',
    glyph: '◷',
    accent: '#D9820B',
    text: '#925407',
    bg: '#FEF5E6',
    border: '#F5DDA8',
  },
  syncing: {
    label: 'Syncing…',
    shortLabel: 'Syncing',
    glyph: '↻',
    accent: '#2563EB',
    text: '#1D4ED8',
    bg: '#E8F1FE',
    border: '#BBD6FA',
  },
  synced: {
    label: 'Synced',
    shortLabel: 'Synced',
    glyph: '✓',
    accent: '#158055',
    text: '#0D6B41',
    bg: '#E6F6EE',
    border: '#B8E5CE',
  },
  failed: {
    label: 'Sync failed',
    shortLabel: 'Failed',
    glyph: '!',
    accent: '#DC2626',
    text: '#A61B1B',
    bg: '#FDECEC',
    border: '#F5C4C4',
  },
};

export const outcomeMeta: Record<
  VisitOutcome,
  {
    glyph: string;
    hint: string;
    color: string;
    bg: string;
    border: string;
  }
> = {
  'Order placed': {
    glyph: '✓',
    hint: 'Confirmed a new order',
    color: '#025C58',
    bg: '#E6F4F2',
    border: '#B9DFDA',
  },
  'Follow-up required': {
    glyph: '↻',
    hint: 'Plan a revisit or callback',
    color: '#B45309',
    bg: '#FEF4E4',
    border: '#F5D8A8',
  },
  'Not interested': {
    glyph: '—',
    hint: 'No order needed right now',
    color: '#475569',
    bg: '#F0F4F8',
    border: '#CBD5E1',
  },
  'Shop closed': {
    glyph: '◷',
    hint: 'Closed during this visit',
    color: '#5B4B8A',
    bg: '#F3F0FA',
    border: '#D5CBEB',
  },
  Other: {
    glyph: '•',
    hint: 'Log context in the note',
    color: '#3F6260',
    bg: '#EDF3F2',
    border: '#C8D8D6',
  },
};

import { SizeCode } from '../types/studio';

export interface SizeMeasurementRow {
  size: SizeCode;
  chestWidthCm: number;
  bodyLengthCm: number;
  shoulderWidthCm: number;
  shortSleeveCm: number;
  longSleeveCm: number;
}

export const ALL_SIZE_CODES: SizeCode[] = [
  'S',
  'M',
  'L',
  'XL',
  'XXL',
  '3XL',
  '4XL',
  '5XL',
];

export const SALAWASNA_SIZE_CHART: SizeMeasurementRow[] = [
  { size: 'S', chestWidthCm: 48, bodyLengthCm: 68, shoulderWidthCm: 42, shortSleeveCm: 21, longSleeveCm: 58 },
  { size: 'M', chestWidthCm: 51, bodyLengthCm: 70, shoulderWidthCm: 44, shortSleeveCm: 22, longSleeveCm: 59 },
  { size: 'L', chestWidthCm: 54, bodyLengthCm: 72, shoulderWidthCm: 46, shortSleeveCm: 23, longSleeveCm: 61 },
  { size: 'XL', chestWidthCm: 57, bodyLengthCm: 74, shoulderWidthCm: 48, shortSleeveCm: 24, longSleeveCm: 62 },
  { size: 'XXL', chestWidthCm: 60, bodyLengthCm: 76, shoulderWidthCm: 50, shortSleeveCm: 25, longSleeveCm: 63 },
  { size: '3XL', chestWidthCm: 63, bodyLengthCm: 78, shoulderWidthCm: 52, shortSleeveCm: 26, longSleeveCm: 64 },
  { size: '4XL', chestWidthCm: 66, bodyLengthCm: 80, shoulderWidthCm: 54, shortSleeveCm: 27, longSleeveCm: 65 },
  { size: '5XL', chestWidthCm: 69, bodyLengthCm: 82, shoulderWidthCm: 56, shortSleeveCm: 28, longSleeveCm: 66 },
];

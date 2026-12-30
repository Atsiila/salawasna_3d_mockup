import { ALL_SIZE_CODES } from '../data/sizeChart';
import { RosterEntry, SizeCode, SleeveStyle } from '../types/studio';

export interface CsvParseResult {
  entries: RosterEntry[];
  errors: string[];
  totalRowsRead: number;
}

const VALID_SIZES = new Set<string>(ALL_SIZE_CODES);

function normalizeSleeveInput(raw: string): SleeveStyle | undefined {
  const clean = raw.trim().toLowerCase();
  if (!clean) return undefined;
  if (clean === 'pendek' || clean === 'short') return 'pendek';
  if (clean === 'panjang' || clean === 'long') return 'panjang';
  if (clean.includes('skoder') || clean === 'panjang_skoder') return 'panjang_skoder';
  return undefined;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Mengurai teks CSV daftar nama dada & ukuran seragam secara aman tanpa crash.
 * Mendukung delimiter `,` maupun `;` (umum pada Excel locale Indonesia).
 */
export function parseRosterCsv(csvText: string): CsvParseResult {
  const cleanText = csvText.replace(/^\uFEFF/, '').trim();
  if (!cleanText) {
    return {
      entries: [],
      errors: ['File CSV kosong. Unduh template CSV terlebih dahulu untuk melihat contoh format.'],
      totalRowsRead: 0,
    };
  }

  const lines = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { entries: [], errors: ['Tidak ada baris data yang ditemukan.'], totalRowsRead: 0 };
  }

  const firstLine = lines[0];
  const delimiter =
    firstLine.split(';').length > firstLine.split(',').length ? ';' : ',';

  const firstCells = splitCsvLine(firstLine, delimiter).map((c) => c.toLowerCase());
  const hasHeader =
    firstCells.some((c) => c.includes('nama')) ||
    firstCells.some((c) => c.includes('ukuran') || c.includes('size'));

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const entries: RosterEntry[] = [];
  const errors: string[] = [];

  dataLines.forEach((line, idx) => {
    const rowNumber = hasHeader ? idx + 2 : idx + 1;
    const cols = splitCsvLine(line, delimiter);

    // Deteksi apakah kolom pertama adalah nomor urut ("No") atau langsung "Nama Dada"
    let offset = 0;
    if (cols.length >= 3 && /^\d+$/.test(cols[0]) && !VALID_SIZES.has(cols[1].toUpperCase())) {
      offset = 1;
    }

    const rawName = (cols[offset] ?? '').trim();
    const rawSize = (cols[offset + 1] ?? '').trim().toUpperCase();
    const rawSleeve = (cols[offset + 2] ?? '').trim();
    const rawNote = (cols[offset + 3] ?? '').trim();

    if (!rawName && !rawSize) {
      errors.push(`Baris ${rowNumber}: Nama dada dan ukuran sama-sama kosong.`);
      return;
    }

    if (!VALID_SIZES.has(rawSize)) {
      errors.push(
        `Baris ${rowNumber} (${rawName || 'Tanpa Nama'}): Ukuran "${rawSize || '-'}" tidak valid. Gunakan S, M, L, XL, XXL, 3XL, 4XL, atau 5XL.`
      );
      return;
    }

    const parsedSleeve = normalizeSleeveInput(rawSleeve);
    if (rawSleeve && !parsedSleeve) {
      errors.push(
        `Baris ${rowNumber} (${rawName}): Model lengan "${rawSleeve}" diabaikan (gunakan: pendek, panjang, atau panjang_skoder).`
      );
    }

    entries.push({
      id: `roster-${Date.now()}-${idx}`,
      chestName: rawName || `Anggota #${entries.length + 1}`,
      size: rawSize as SizeCode,
      sleeveOverride: parsedSleeve,
      note: rawNote || undefined,
    });
  });

  return {
    entries,
    errors,
    totalRowsRead: dataLines.length,
  };
}

export function generateRosterCsvTemplate(): string {
  const rows = [
    ['No', 'Nama Dada', 'Ukuran', 'Model Lengan Opsional', 'Catatan'],
    ['1', 'ANDI PRATAMA', 'L', 'panjang_skoder', 'Divisi Lapangan'],
    ['2', 'SITI RAHMAWATI', 'M', 'panjang', ''],
    ['3', 'BUDI SANTOSO', 'XXL', 'pendek', 'Request bahu agak longgar'],
  ];
  return rows.map((r) => r.join(',')).join('\n');
}

export function serializeRosterToCsv(roster: RosterEntry[]): string {
  const escapeCsv = (val: string) =>
    val.includes(',') || val.includes('"')
      ? `"${val.replace(/"/g, '""')}"`
      : val;

  const header = ['No', 'Nama Dada', 'Ukuran', 'Model Lengan Opsional', 'Catatan'].join(',');
  const body = roster.map((entry, idx) =>
    [
      String(idx + 1),
      escapeCsv(entry.chestName),
      entry.size,
      entry.sleeveOverride ?? '',
      escapeCsv(entry.note ?? ''),
    ].join(',')
  );

  return [header, ...body].join('\n');
}

export interface BgRemovalResult {
  ok: boolean;
  dataUrl?: string;
  cancelled?: boolean;
  error?: string;
}

/**
 * Menghapus background gambar secara client-side menggunakan `@imgly/background-removal`
 * yang dimuat secara lazy (dynamic import) hanya ketika tombol ditekan.
 */
export async function removeArtworkBackground(
  sourceDataUrl: string,
  options: {
    onProgress?: (statusText: string, percent: number) => void;
    signal?: AbortSignal;
  } = {}
): Promise<BgRemovalResult> {
  const { onProgress, signal } = options;

  if (signal?.aborted) {
    return { ok: false, cancelled: true };
  }

  try {
    onProgress?.('Memuat modul AI penghapus background...', 12);
    const { removeBackground } = await import('@imgly/background-removal');

    if (signal?.aborted) {
      return { ok: false, cancelled: true };
    }

    onProgress?.('Memproses pemisahan latar gambar...', 35);

    //Timeout pengaman 45 detik agar perangkat lambat tidak menggantung
    const timeoutPromise = new Promise<never>((_, reject) => {
      const id = window.setTimeout(() => {
        window.clearTimeout(id);
        reject(new Error('TIMEOUT'));
      }, 45000);
    });

    const blobPromise = removeBackground(sourceDataUrl, {
      progress: (_key: string, current: number, total: number) => {
        if (signal?.aborted) return;
        const pct = total > 0 ? Math.min(92, Math.round(35 + (current / total) * 55)) : 60;
        onProgress?.('Membersihkan tepi logo...', pct);
      },
    });

    const resultBlob = await Promise.race([blobPromise, timeoutPromise]);

    if (signal?.aborted) {
      return { ok: false, cancelled: true };
    }

    onProgress?.('Menyelesaikan gambar transparan...', 96);
    const compressedUrl = await blobToCompressedPngDataUrl(resultBlob, 560);

    return { ok: true, dataUrl: compressedUrl };
  } catch (err) {
    if (signal?.aborted) {
      return { ok: false, cancelled: true };
    }
    const isTimeout = err instanceof Error && err.message === 'TIMEOUT';
    return {
      ok: false,
      error: isTimeout
        ? 'Proses hapus background terlalu lama di perangkat ini. Anda tetap bisa memakai gambar asli atau mengunggah PNG transparan.'
        : 'Gagal memproses penghapusan background otomatis di browser. Silakan gunakan gambar asli atau file PNG transparan.',
    };
  }
}

async function blobToCompressedPngDataUrl(blob: Blob, maxDimension: number): Promise<string> {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await loadImage(objectUrl);
    const scale =
      Math.max(img.width, img.height) > maxDimension
        ? maxDimension / Math.max(img.width, img.height)
        : 1;
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return objectUrl;
    ctx.drawImage(img, 0, 0, targetW, targetH);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar hasil.'));
    img.src = src;
  });
}

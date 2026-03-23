import { useCallback, useEffect, useRef, useState } from 'react';
import type { QuaggaJSResultObject } from '@ericblade/quagga2';

type QuaggaModule = (typeof import('@ericblade/quagga2'))['default'];

type BarcodeScannerProps = {
  isIdentifying: boolean;
  onIdentifyBarcode: (barcode: string) => void;
  onFallbackSearch: (query: string) => void;
};

export function BarcodeScanner({ isIdentifying, onFallbackSearch, onIdentifyBarcode }: BarcodeScannerProps) {
  const [barcode, setBarcode] = useState('012345678905');
  const [isScannerActive, setIsScannerActive] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [detectedCode, setDetectedCode] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const quaggaRef = useRef<QuaggaModule | null>(null);
  const detectedHandlerRef = useRef<((result: QuaggaJSResultObject) => void) | null>(null);

  const stopScanner = useCallback(async () => {
    const quagga = quaggaRef.current;
    const handler = detectedHandlerRef.current;

    if (quagga && handler) {
      quagga.offDetected(handler);
      detectedHandlerRef.current = null;
    }

    if (quagga) {
      await quagga.stop();
    }

    setIsScannerActive(false);
  }, []);

  const startScanner = useCallback(async () => {
    if (!viewportRef.current) {
      return;
    }

    setScannerError(null);
    setDetectedCode(null);

    try {
      const quaggaModule = await import('@ericblade/quagga2');
      const quagga = quaggaModule.default;
      quaggaRef.current = quagga;

      await quagga.init({
        decoder: {
          readers: ['ean_reader', 'ean_8_reader', 'upc_reader', 'upc_e_reader'],
        },
        inputStream: {
          constraints: {
            facingMode: 'environment',
          },
          target: viewportRef.current,
          type: 'LiveStream',
        },
        locator: {
          halfSample: true,
          patchSize: 'medium',
        },
      });

      const detectedHandler = (result: QuaggaJSResultObject) => {
        const nextCode = result.codeResult?.code?.trim() ?? '';

        if (!nextCode) {
          return;
        }

        setBarcode(nextCode);
        setDetectedCode(nextCode);
        onIdentifyBarcode(nextCode);
        void stopScanner();
      };

      detectedHandlerRef.current = detectedHandler;
      quagga.onDetected(detectedHandler);
      await quagga.start();
      setIsScannerActive(true);
    } catch (error) {
      setScannerError(
        error instanceof Error
          ? `Camera scanning could not start: ${error.message}`
          : 'Camera scanning could not start.',
      );
      await stopScanner();
    }
  }, [onIdentifyBarcode, stopScanner]);

  useEffect(() => {
    return () => {
      void stopScanner();
    };
  }, [stopScanner]);

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h3 className="font-display text-2xl text-sand">Barcode Scanner</h3>
      <p className="mt-2 text-sm text-sand/70">
        Scan UPC or EAN codes in the browser, or enter one manually and fall back to search if lookup is empty.
      </p>

      <div className="mt-4 overflow-hidden rounded-3xl border border-white/10 bg-black/20">
        <div
          ref={viewportRef}
          className={`flex min-h-48 items-center justify-center px-4 py-6 text-sm text-sand/55 ${isScannerActive ? 'bg-black' : 'bg-black/20'}`}
        >
          {isScannerActive ? 'Point the camera at a barcode' : 'Camera preview appears here when scanning starts'}
        </div>
      </div>

      {scannerError ? (
        <div className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100">
          {scannerError}
        </div>
      ) : null}

      {detectedCode ? (
        <div className="mt-4 rounded-2xl border border-moss/30 bg-moss/10 p-4 text-sm text-sand/85">
          Detected barcode: {detectedCode}
        </div>
      ) : null}

      <input
        className="mt-4 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-sand outline-none transition focus:border-rust/70"
        onChange={(event) => setBarcode(event.target.value)}
        placeholder="Enter UPC or EAN"
        type="text"
        value={barcode}
      />

      <div className="mt-4 rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-sand/70">
        If barcode lookup does not return a useful item, continue with manual search instead of blocking the workflow.
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          className="rounded-2xl bg-rust px-4 py-3 text-sm font-semibold text-ink transition hover:bg-rust/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isIdentifying || isScannerActive}
          onClick={() => void startScanner()}
          type="button"
        >
          Start camera scan
        </button>
        <button
          className="rounded-2xl border border-white/10 bg-black/10 px-4 py-3 text-sm font-semibold text-sand/80 transition hover:border-white/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!isScannerActive}
          onClick={() => void stopScanner()}
          type="button"
        >
          Stop scan
        </button>
        <button
          className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-sand transition hover:border-rust/70 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isIdentifying || isScannerActive || barcode.trim().length === 0}
          onClick={() => onIdentifyBarcode(barcode)}
          type="button"
        >
          {isIdentifying ? 'Identifying...' : 'Lookup barcode'}
        </button>
        <button
          className="rounded-2xl bg-rust px-4 py-3 text-sm font-semibold text-ink transition hover:bg-rust/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={barcode.trim().length === 0}
          onClick={() => onFallbackSearch(barcode)}
          type="button"
        >
          Fallback to search
        </button>
      </div>
    </section>
  );
}

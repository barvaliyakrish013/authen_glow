import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader, IScannerControls } from "@zxing/browser";
import { DecodeHintType, BarcodeFormat } from "@zxing/library";
import { X, ScanLine, Camera, RefreshCw, ImagePlus, Loader2 } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onDetected: (code: string) => void;
}

const BarcodeScanner = ({ open, onClose, onDetected }: Props) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(true);
  const [decodingFile, setDecodingFile] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setError(null);
    setStarting(true);

    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.QR_CODE,
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.DATA_MATRIX,
    ]);
    const reader = new BrowserMultiFormatReader(hints);

    (async () => {
      try {
        const controls = await reader.decodeFromVideoDevice(
          undefined,
          videoRef.current!,
          (result, err, ctrl) => {
            if (result && !cancelled) {
              const text = result.getText().trim().toUpperCase();
              ctrl.stop();
              onDetected(text);
            }
          }
        );
        if (cancelled) {
          controls.stop();
          return;
        }
        controlsRef.current = controls;
        setStarting(false);
      } catch (e: any) {
        if (cancelled) return;
        setStarting(false);
        setError(
          e?.name === "NotAllowedError"
            ? "Camera permission denied. Allow access in your browser settings."
            : "Couldn't start camera. Try another device or use manual entry."
        );
      }
    })();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [open, onDetected]);

  const handleFile = async (file: File) => {
    setFileError(null);
    setDecodingFile(true);
    const url = URL.createObjectURL(file);
    try {
      const hints = new Map();
      hints.set(DecodeHintType.POSSIBLE_FORMATS, [
        BarcodeFormat.QR_CODE,
        BarcodeFormat.EAN_13,
        BarcodeFormat.EAN_8,
        BarcodeFormat.CODE_128,
        BarcodeFormat.CODE_39,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
        BarcodeFormat.DATA_MATRIX,
        BarcodeFormat.PDF_417,
        BarcodeFormat.AZTEC,
        BarcodeFormat.ITF,
      ]);
      hints.set(DecodeHintType.TRY_HARDER, true);
      const reader = new BrowserMultiFormatReader(hints);
      const result = await reader.decodeFromImageUrl(url);
      controlsRef.current?.stop();
      onDetected(result.getText().trim().toUpperCase());
    } catch {
      setFileError("Couldn't read a code in that image. Try a clearer, well-lit shot.");
    } finally {
      setDecodingFile(false);
      URL.revokeObjectURL(url);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-foreground/95 backdrop-blur-sm flex justify-center">
      <div className="relative w-full max-w-[440px] flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 text-background">
          <div>
            <p className="text-[11px] uppercase tracking-widest opacity-70">AuthenGlow</p>
            <p className="font-display text-lg font-semibold">Scan batch / barcode</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-background/15 backdrop-blur flex items-center justify-center"
            aria-label="Close scanner"
          >
            <X className="w-5 h-5 text-background" />
          </button>
        </div>

        {/* Camera area */}
        <div className="relative flex-1 mx-5 rounded-3xl overflow-hidden bg-black">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            muted
            playsInline
            autoPlay
          />

          {/* Reticle */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="relative w-64 h-40">
              <Corner className="top-0 left-0" />
              <Corner className="top-0 right-0 rotate-90" />
              <Corner className="bottom-0 right-0 rotate-180" />
              <Corner className="bottom-0 left-0 -rotate-90" />
              {!error && !starting && (
                <div className="absolute left-2 right-2 h-0.5 bg-primary-foreground shadow-glow top-1/2 animate-pulse" />
              )}
            </div>
          </div>

          {/* Status overlay */}
          {(starting || error) && (
            <div className="absolute inset-0 bg-foreground/60 flex flex-col items-center justify-center text-background px-6 text-center">
              {starting && !error && (
                <>
                  <Camera className="w-8 h-8 mb-3 animate-pulse" />
                  <p className="text-sm">Starting camera…</p>
                </>
              )}
              {error && (
                <>
                  <RefreshCw className="w-8 h-8 mb-3" />
                  <p className="text-sm max-w-[28ch]">{error}</p>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer: hint + upload */}
        <div className="px-5 py-5 text-background space-y-3">
          <div className="flex items-center justify-center gap-2 text-xs opacity-80">
            <ScanLine className="w-4 h-4" />
            Center the barcode or QR inside the frame
          </div>

          <button
            onClick={() => fileRef.current?.click()}
            disabled={decodingFile}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-background/15 backdrop-blur border border-background/20 text-background text-sm font-semibold disabled:opacity-60"
          >
            {decodingFile ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Reading image…</>
            ) : (
              <><ImagePlus className="w-4 h-4" /> Scan from photo</>
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          {fileError && (
            <p className="text-xs text-center text-background/80">{fileError}</p>
          )}
        </div>
      </div>
    </div>
  );
};

const Corner = ({ className = "" }: { className?: string }) => (
  <span
    className={`absolute w-6 h-6 border-l-2 border-t-2 border-primary-foreground rounded-tl-md ${className}`}
  />
);

export default BarcodeScanner;

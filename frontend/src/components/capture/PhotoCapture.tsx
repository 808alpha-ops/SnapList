import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

type PhotoCaptureProps = {
  isIdentifying: boolean;
  onIdentifyPhoto: (imageBase64?: string) => void;
};

export function PhotoCapture({ isIdentifying, onIdentifyPhoto }: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

    setPreview(dataUrl);
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
        },
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setIsCameraActive(true);
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : 'Camera access failed.');
      stopCamera();
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');

    if (!context) {
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    setPreview(canvas.toDataURL('image/jpeg', 0.92));
    stopCamera();
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h3 className="font-display text-2xl text-sand">Photo Capture</h3>
      <p className="mt-2 text-sm text-sand/70">
        Upload an item photo, preview it, then generate a review draft. You can replace or clear the photo before continuing.
      </p>

      <input
        ref={inputRef}
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileChange}
        type="file"
      />

      {isCameraActive ? (
        <div className="mt-4 overflow-hidden rounded-3xl border border-white/10 bg-black/20 p-3">
          <video ref={videoRef} autoPlay className="h-48 w-full rounded-2xl object-cover" muted playsInline />
        </div>
      ) : preview ? (
        <div className="mt-4 overflow-hidden rounded-3xl border border-white/10 bg-black/20 p-3">
          <img alt="Selected item" className="h-48 w-full rounded-2xl object-cover" src={preview} />
        </div>
      ) : (
        <div className="mt-4 rounded-3xl border border-dashed border-white/15 bg-black/10 p-6 text-sm text-sand/60">
          No photo selected yet.
        </div>
      )}

      {cameraError ? (
        <div className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100">
          {cameraError}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          className="rounded-2xl bg-rust px-4 py-3 text-sm font-semibold text-ink transition hover:bg-rust/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isCameraActive}
          onClick={() => void startCamera()}
          type="button"
        >
          Start camera
        </button>
        <button
          className="rounded-2xl border border-white/10 bg-black/10 px-4 py-3 text-sm font-semibold text-sand/80 transition hover:border-white/20 hover:text-white disabled:opacity-50"
          disabled={!isCameraActive}
          onClick={capturePhoto}
          type="button"
        >
          Capture photo
        </button>
        <button
          className="rounded-2xl border border-white/10 bg-black/10 px-4 py-3 text-sm font-semibold text-sand/80 transition hover:border-white/20 hover:text-white disabled:opacity-50"
          disabled={!isCameraActive}
          onClick={stopCamera}
          type="button"
        >
          Retake / stop
        </button>
        <button
          className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-sand transition hover:border-rust/70 hover:text-white"
          onClick={() => inputRef.current?.click()}
          type="button"
        >
          {preview ? 'Replace photo' : 'Choose photo'}
        </button>
        <button
          className="rounded-2xl border border-white/10 bg-black/10 px-4 py-3 text-sm font-semibold text-sand/80 transition hover:border-white/20 hover:text-white disabled:opacity-50"
          disabled={!preview}
          onClick={() => {
            setPreview(null);
            stopCamera();
            if (inputRef.current) {
              inputRef.current.value = '';
            }
          }}
          type="button"
        >
          Clear photo
        </button>
      </div>

      <button
        className="mt-4 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm font-semibold text-sand transition hover:border-rust/70 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isIdentifying}
        onClick={() => onIdentifyPhoto(preview ? preview.split(',')[1] : undefined)}
        type="button"
      >
        {isIdentifying ? 'Identifying...' : 'Generate Draft From Photo'}
      </button>
    </section>
  );
}

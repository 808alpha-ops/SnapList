export function LoadingOverlay({ message }: { message: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-black/30 p-6 text-sm text-sand/80">
      {message}
    </div>
  );
}

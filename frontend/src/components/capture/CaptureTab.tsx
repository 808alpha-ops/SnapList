const tabs = ['Photo', 'Barcode', 'Search'] as const;

export function CaptureTab() {
  return (
    <div className="flex flex-wrap gap-3">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          className="rounded-full border border-white/15 px-4 py-2 text-sm text-sand/80 transition hover:border-rust hover:text-sand"
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

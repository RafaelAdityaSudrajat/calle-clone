export const FullScreenLoader = ({ label = "Memuat…" }: { label?: string }) => (
  <div role="status" aria-live="polite" className="grid min-h-screen place-items-center">
    <span className="border-4 border-gray-200 rounded-full size-8 animate-spin border-t-indigo-600" />
    <span className="sr-only">{label}</span>
  </div>
);
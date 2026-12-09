import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-950 shadow-lg md:bottom-4"
    >
      <WifiOff aria-hidden="true" className="size-4 shrink-0 text-amber-700" />
      <span>Sin conexión a internet. Algunas acciones en garita y pases requieren red.</span>
    </div>
  );
}
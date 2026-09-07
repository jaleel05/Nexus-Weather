'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="route-error">
      <div className="route-error__icon">
        <AlertTriangle size={22} />
      </div>
      <h2>Something went wrong</h2>
      <p>Nexus Weather hit an unexpected error. It has been logged.</p>
      <button type="button" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
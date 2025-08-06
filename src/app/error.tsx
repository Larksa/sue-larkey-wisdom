'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center space-y-4 px-4">
        <h1 className="text-6xl font-bold text-gray-900">Oops!</h1>
        <h2 className="text-2xl font-semibold text-gray-700">
          Something went wrong
        </h2>
        <p className="text-gray-600 max-w-md mx-auto">
          We encountered an unexpected error. Please try again, or contact support if the problem persists.
        </p>
        <button
          onClick={reset}
          className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
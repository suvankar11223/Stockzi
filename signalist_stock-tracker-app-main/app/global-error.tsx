'use client';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <html lang="en" className="dark">
            <body className="bg-gray-950 text-gray-100 antialiased">
                <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
                    <h2 className="text-2xl font-bold">Application Error</h2>
                    <p className="max-w-md text-sm text-gray-400">
                        {error?.message || "A critical error occurred. Please reload the page."}
                    </p>
                    <button
                        type="button"
                        onClick={reset}
                        className="rounded-lg bg-yellow-400 px-6 py-2.5 text-sm font-medium text-gray-950 hover:bg-yellow-500 cursor-pointer"
                    >
                        Reload
                    </button>
                </div>
            </body>
        </html>
    );
}

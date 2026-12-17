'use client';

import Link from 'next/link';
import { SearchX, SlidersHorizontal } from 'lucide-react';

export function NoResults({ onRelax }: { onRelax: () => void }) {
    return (
        <div className="card-surface flex flex-col items-center px-6 py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                <SearchX className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                No hostels currently match all your required preferences.
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-300">
                Try relaxing your budget, removing required facilities, lowering the
                minimum rating, or changing availability.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
                <button
                    type="button"
                    onClick={onRelax}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                    <SlidersHorizontal className="h-4 w-4" />
                    Relax Filters
                </button>
                <Link
                    href="/hostels"
                    className="inline-flex h-11 items-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200"
                >
                    View All Hostels
                </Link>
            </div>
        </div>
    );
}
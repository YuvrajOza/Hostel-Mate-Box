'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import { RecommendationCard } from './recommendation-card';
import { NoResults } from './no-results';
import type {
    RecommendationResponse,
    RecommendedHostel,
} from '@/lib/recommendations/types';

type SortOption =
    | 'match'
    | 'lowest-rent'
    | 'highest-rating'
    | 'most-reviewed';

const SORT_LABELS: Record<SortOption, string> = {
    match: 'Match Score',
    'lowest-rent': 'Lowest Rent',
    'highest-rating': 'Highest Google Rating',
    'most-reviewed': 'Most Reviewed',
};

interface Props {
    results: RecommendationResponse;
    favouriteIds: Set<string>;
    onRelax: () => void;
}

export function RecommendationResults({
    results,
    favouriteIds,
    onRelax,
}: Props) {
    const [sort, setSort] = useState<SortOption>('match');

    const sorted: RecommendedHostel[] = useMemo(() => {
        const list = [...results.data];
        switch (sort) {
            case 'lowest-rent':
                return list.sort(
                    (a, b) =>
                        (a.monthlyRent ?? Number.POSITIVE_INFINITY) -
                        (b.monthlyRent ?? Number.POSITIVE_INFINITY),
                );
            case 'highest-rating':
                return list.sort(
                    (a, b) => (b.googleRating ?? 0) - (a.googleRating ?? 0),
                );
            case 'most-reviewed':
                return list.sort(
                    (a, b) => (b.googleReviewCount ?? 0) - (a.googleReviewCount ?? 0),
                );
            case 'match':
            default:
                return list.sort((a, b) => b.matchScore - a.matchScore);
        }
    }, [results.data, sort]);

    return (
        <div className="space-y-6">
            {/* Fallback notice — only if LLM call failed */}
            {results.fallbackUsed && results.message && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{results.message}</span>
                </div>
            )}

            {/* Transparency note */}
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                    HostelMate compares your preferences with available hostel information
                    such as budget, location, facilities, ratings, availability and
                    verification status. Missing hostel information is not treated as a
                    positive match.
                </span>
            </div>

            {/* Header row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                    Your HostelMate Recommendations
                </h2>

                {results.total > 0 && (
                    <label className="inline-flex items-center gap-2 text-sm">
                        <span className="text-slate-500 dark:text-slate-400">Sort by</span>
                        <select
                            value={sort}
                            onChange={(e) => setSort(e.target.value as SortOption)}
                            className="h-10 rounded-lg border border-slate-200 bg-white px-3 pr-8 text-sm font-medium text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-[#0B1220] dark:text-white"
                        >
                            {(Object.keys(SORT_LABELS) as SortOption[]).map((k) => (
                                <option key={k} value={k}>
                                    {SORT_LABELS[k]}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
            </div>

            {/* Body */}
            {results.total === 0 ? (
                <NoResults onRelax={onRelax} />
            ) : (
                <>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        {results.total}{' '}
                        {results.total === 1
                            ? 'hostel matches your requirements.'
                            : 'hostels match your requirements.'}
                    </p>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
                        {sorted.map((h) => (
                            <RecommendationCard
                                key={h.id}
                                hostel={h}
                                favouriteIds={favouriteIds}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
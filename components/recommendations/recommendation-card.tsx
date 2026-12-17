'use client';

import { Sparkles, Star, TrendingUp } from 'lucide-react';
import { HostelCard } from '@/components/hostel-card';
import { useCompare } from '@/lib/compare-store';
import type { RecommendedHostel } from '@/lib/recommendations/types';

interface Props {
    hostel: RecommendedHostel;
    favouriteIds: Set<string>;
}

export function RecommendationCard({ hostel, favouriteIds }: Props) {
    const { ids: compareIds, toggle: toggleCompare } = useCompare();
    const compareSet = new Set(compareIds);

    return (
        <div className="space-y-3">
            {/* Match badge + AI explanation above the standard card */}
            <div className="card-surface p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 dark:bg-brand-900/30">
                        <TrendingUp className="h-4 w-4 text-brand-600 dark:text-brand-300" />
                        <span className="text-lg font-bold tracking-tight text-brand-700 dark:text-brand-300">
                            {Math.round(hostel.matchScore)}% Match
                        </span>
                    </div>

                    {hostel.googleRating != null && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-sm font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                            <Star className="h-3.5 w-3.5 fill-current" />
                            {hostel.googleRating.toFixed(1)}
                        </span>
                    )}
                </div>

                {hostel.aiExplanation && (
                    <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-500 dark:text-brand-400" />
                        <span>{hostel.aiExplanation}</span>
                    </p>
                )}

                {hostel.reasons.length > 0 && (
                    <div className="mt-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Why this matches
                        </p>
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                            {hostel.reasons.map((r) => (
                                <li
                                    key={r.label}
                                    className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                                >
                                    ✓ {r.label}
                                    {r.detail ? ` · ${r.detail}` : ''}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <p className="mt-3 text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
                    Match Score shows how closely this hostel matches your selected
                    preferences. It is not a Google rating.
                </p>
            </div>

            <HostelCard
                hostel={hostel}
                selectedForCompare={compareSet.has(hostel.id)}
                onToggleCompare={toggleCompare}
                compareDisabled={compareIds.length >= 3}
                initialSaved={favouriteIds.has(hostel.id)}
            />
        </div>
    );
}
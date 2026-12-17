'use client';

import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { RecommendationWizard } from './recommendation-wizard';
import { PreferencesSummary } from './preferences-summary';
import { RecommendationResults } from './recommendation-results';
import { useUser } from '@/components/auth/use-user';
import { HowItWorks } from './how-it-works';
import type {
    RecommendationRequest,
    RecommendationResponse,
} from '@/lib/recommendations/types';

export function RecommendationPageClient() {
    const { user } = useUser();
    const [results, setResults] = useState<RecommendationResponse | null>(null);
    const [request, setRequest] = useState<RecommendationRequest | null>(null);
    const [favouriteIds, setFavouriteIds] = useState<Set<string>>(new Set());

    // Fetch the user's favourite IDs so the Save button shows the right state.
    useEffect(() => {
        if (!user) {
            setFavouriteIds(new Set());
            return;
        }
        let cancelled = false;
        fetch('/api/favourites')
            .then((r) => (r.ok ? r.json() : { hostelIds: [] }))
            .then((data: { hostelIds?: string[] }) => {
                if (cancelled) return;
                setFavouriteIds(new Set(data.hostelIds ?? []));
            })
            .catch(() => { });
        return () => {
            cancelled = true;
        };
    }, [user]);

    function onResults(
        payload: RecommendationResponse,
        req: RecommendationRequest,
    ) {
        setResults(payload);
        setRequest(req);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function onEdit() {
        setResults(null);
        setRequest(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    return (
        <div className="container-page py-10 sm:py-14">
            <header className="mx-auto max-w-3xl text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700 dark:border-brand-800 dark:bg-brand-900/30 dark:text-brand-300">
                    <Sparkles className="h-3 w-3" /> AI Hostel Recommendation
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Find Your Ideal Hostel
                </h1>
                <p className="mt-3 text-slate-600 dark:text-slate-300">
                    Tell us what matters to you, and HostelMate will find hostels that
                    match your requirements.
                </p>
            </header>

            <div className="mx-auto mt-10 max-w-6xl">
                {!results && (
                    <div className="mx-auto max-w-3xl">
                        <RecommendationWizard onResults={onResults} />
                    </div>
                )}

                {results && request && (
                    <div className="space-y-8">
                        <PreferencesSummary req={request} onEdit={onEdit} />
                        <RecommendationResults
                            results={results}
                            favouriteIds={favouriteIds}
                            onRelax={onEdit}
                        />
                    </div>
                )}
            </div>
            {/* always show at the bottom */}
            <HowItWorks />
        </div>
    );
}
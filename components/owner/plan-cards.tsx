import Link from 'next/link';
import { Check, Sparkles, Star } from 'lucide-react';
import type { AdvertisingSettings } from '@/lib/owner/types';

const FREE_FEATURES = [
    'Submit one hostel for admin review',
    'Standard hostel details and facilities',
    'Normal inclusion in organic search results after approval',
    'Hostel details page on HostelMate',
    'Contact information and website, subject to verification',
    'Listing management dashboard',
    'Basic status tracking',
];

const PREMIUM_FEATURES = [
    'Everything in Free Listing',
    'Eligible for Sponsored placement on the homepage',
    'Eligible for Featured placement on the city page',
    'Sponsored placement in designated search-result positions',
    'A visible "Sponsored" label on every placement',
    'Campaign duration configured by HostelMate admin',
    'Advertising campaign status in your dashboard',
];

export function PlanCards({
    settings,
}: {
    settings: AdvertisingSettings;
}) {
    const price = settings.premiumPriceInr;

    return (
        <section id="plans" className="container-page py-14 sm:py-16">
            <header className="mx-auto max-w-2xl text-center">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                    Advertising Plans
                </h2>
                <p className="mt-3 text-slate-600 dark:text-slate-300">
                    Choose a Free Listing or request Premium Advertising. All submissions
                    are reviewed by HostelMate before publication.
                </p>
            </header>

            <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Free */}
                <article className="card-surface flex flex-col p-6 sm:p-8">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <Check className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Free Listing
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        Get your hostel on HostelMate at no cost.
                    </p>

                    <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        ₹0
                    </p>

                    <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                        {FREE_FEATURES.map((f) => (
                            <li key={f} className="flex items-start gap-2.5">
                                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                                <span className="text-slate-700 dark:text-slate-300">{f}</span>
                            </li>
                        ))}
                    </ul>

                    <Link
                        href="/list-your-hostel/submit?plan=free"
                        className="mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                        Choose Free Plan
                    </Link>
                </article>

                {/* Premium */}
                <article className="card-surface relative flex flex-col overflow-hidden border-brand-200 p-6 sm:p-8 dark:border-brand-800/60">
                    <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                        <Sparkles className="h-3 w-3" /> Premium
                    </span>

                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                        <Star className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Premium Advertising
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        Increase your listing's visibility on HostelMate.
                    </p>

                    <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {price != null ? (
                            <>
                                ₹{price.toLocaleString('en-IN')}
                                <span className="ml-1 text-base font-normal text-slate-500 dark:text-slate-400">
                                    / campaign
                                </span>
                            </>
                        ) : (
                            <span className="text-xl font-semibold text-slate-600 dark:text-slate-300">
                                Contact Us for Pricing
                            </span>
                        )}
                    </p>

                    <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                        {PREMIUM_FEATURES.map((f) => (
                            <li key={f} className="flex items-start gap-2.5">
                                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                                <span className="text-slate-700 dark:text-slate-300">{f}</span>
                            </li>
                        ))}
                    </ul>

                    <Link
                        href="/list-your-hostel/submit?plan=premium"
                        className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                        <Sparkles className="h-4 w-4" />
                        Choose Premium
                    </Link>

                    <p className="mt-4 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        Placement requests go through admin approval. If a payment gateway
                        is not yet active, our team will contact you to complete payment.
                    </p>
                </article>
            </div>

            <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Premium advertising provides eligible promotional placement on
                HostelMate. Sponsored placement is separate from organic search ranking.
                Approval, availability, and campaign duration are subject to review and
                the selected advertising terms. HostelMate does not guarantee a specific
                number of enquiries, bookings, or customers.
            </p>
        </section>
    );
}
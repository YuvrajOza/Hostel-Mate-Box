import Link from 'next/link';
import type { Metadata } from 'next';
import {
    ArrowRight,
    BarChart3,
    Building2,
    Megaphone,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { PlanCards } from '@/components/owner/plan-cards';
import { getAdvertisingSettings } from '@/lib/owner/advertising-service';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export const metadata: Metadata = {
    title: 'List Your Hostel — HostelMate',
    description:
        'Connect your hostel with students searching for accommodation in Gujarat.',
};

export const dynamic = 'force-dynamic';

export default async function ListYourHostelPage() {
    const supabase = getSupabaseServerClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    const settings = await getAdvertisingSettings();

    return (
        <>
            <Navbar />
            <main>
                {/* Hero */}
                <section className="border-b border-slate-200/70 bg-white/60 dark:border-slate-800 dark:bg-[#0B1220]/60">
                    <div className="container-page py-14 sm:py-20">
                        <div className="mx-auto max-w-3xl text-center">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700 dark:border-brand-800 dark:bg-brand-900/30 dark:text-brand-300">
                                <Building2 className="h-3 w-3" /> For Hostel Owners
                            </span>
                            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-5xl">
                                List Your Hostel on HostelMate
                            </h1>
                            <p className="mx-auto mt-4 max-w-2xl text-slate-600 dark:text-slate-300">
                                Connect your hostel with students searching for accommodation.
                                Submit your property for verification and choose an advertising
                                plan to increase its visibility.
                            </p>

                            <div className="mt-8 flex flex-wrap justify-center gap-3">
                                {user ? (
                                    <Link
                                        href="/list-your-hostel/submit"
                                        className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700"
                                    >
                                        List Your Hostel
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <Link
                                        href="/login?redirect=/list-your-hostel/submit"
                                        className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700"
                                    >
                                        List Your Hostel
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                )}
                                <a
                                    href="#plans"
                                    className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    View Advertising Plans
                                </a>
                            </div>

                            <p className="mx-auto mt-6 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                All hostel listings are reviewed by the HostelMate admin team
                                before publication. Selecting a Premium plan does not guarantee
                                verification, approval, bookings, or a specific number of
                                enquiries.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Benefits */}
                <section className="container-page py-14 sm:py-16">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                        <Benefit
                            icon={<BarChart3 className="h-5 w-5" />}
                            title="Reach students in Gujarat"
                            description="Get discovered by students actively searching for hostels in Ahmedabad, Anand, and Vadodara."
                        />
                        <Benefit
                            icon={<ShieldCheck className="h-5 w-5" />}
                            title="Manage your listing"
                            description="A dedicated dashboard shows your submission status, verification, and publication progress."
                        />
                        <Benefit
                            icon={<Megaphone className="h-5 w-5" />}
                            title="Optional promotion"
                            description="Choose Premium to request featured and sponsored placements that increase visibility."
                        />
                    </div>
                </section>

                {/* Plans */}
                <PlanCards settings={settings} />

                {/* Transparency */}
                <section className="border-t border-slate-200/70 bg-white/60 dark:border-slate-800 dark:bg-[#0B1220]/60">
                    <div className="container-page py-14 sm:py-16">
                        <div className="mx-auto max-w-3xl">
                            <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                                <Sparkles className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                                Advertising transparency
                            </h2>
                            <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                                <li>
                                    Premium placement is separate from organic search ranking.
                                    HostelMate does not increase a hostel's organic score because
                                    Premium is purchased.
                                </li>
                                <li>
                                    Every sponsored card is clearly labelled with a{' '}
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                        Sponsored
                                    </span>{' '}
                                    badge.
                                </li>
                                <li>
                                    Approval of a listing is a separate decision from approval of
                                    advertising. Paying does not publish or verify a hostel
                                    automatically.
                                </li>
                                <li>
                                    HostelMate does not guarantee a specific number of enquiries,
                                    bookings, or customers.
                                </li>
                            </ul>
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}

function Benefit({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    description: string;
}) {
    return (
        <article className="card-surface p-6">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                {icon}
            </span>
            <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                {title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {description}
            </p>
        </article>
    );
}
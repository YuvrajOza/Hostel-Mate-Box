import Link from 'next/link';
import type { Metadata } from 'next';
import {
    Building2,
    CheckCircle2,
    Clock,
    Megaphone,
    Plus,
    XCircle,
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { StatusBadge } from '@/components/owner/status-badge';
import { requireOwnerPage } from '@/lib/owner/require-owner';
import {
    listOwnSubmissions,
    listOwnHostels,
} from '@/lib/owner/submissions-service';
import { listOwnPromotions } from '@/lib/owner/promotions-service';

export const metadata: Metadata = {
    title: 'My Hostel Dashboard — HostelMate',
    description: 'Manage your HostelMate submissions and advertising campaigns.',
};

export const dynamic = 'force-dynamic';

export default async function OwnerDashboardPage() {
    const owner = await requireOwnerPage('/owner/dashboard');

    const [submissions, promotions, hostels] = await Promise.all([
        listOwnSubmissions(owner.id),
        listOwnPromotions(owner.id),
        listOwnHostels(owner.id),
    ]);

    const pendingCount = submissions.filter(
        (s) => s.applicationStatus === 'Pending Review',
    ).length;
    const approvedCount = submissions.filter(
        (s) => s.applicationStatus === 'Approved',
    ).length;
    const rejectedCount = submissions.filter(
        (s) => s.applicationStatus === 'Rejected',
    ).length;
    const activeCampaigns = promotions.filter((p) => p.status === 'Active').length;

    return (
        <>
            <Navbar />
            <main className="container-page py-10">
                <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                            My Hostel Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            Manage your hostel submissions, listings, and advertising
                            campaigns.
                        </p>
                    </div>
                    <Link
                        href="/list-your-hostel/submit"
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                        <Plus className="h-4 w-4" /> Submit a Hostel
                    </Link>
                </header>

                {/* Stat cards */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                    <Stat
                        label="Submitted"
                        value={submissions.length}
                        icon={<Building2 className="h-5 w-5" />}
                    />
                    <Stat
                        label="Pending"
                        value={pendingCount}
                        icon={<Clock className="h-5 w-5" />}
                        tone="amber"
                    />
                    <Stat
                        label="Approved"
                        value={approvedCount}
                        icon={<CheckCircle2 className="h-5 w-5" />}
                        tone="emerald"
                    />
                    <Stat
                        label="Rejected"
                        value={rejectedCount}
                        icon={<XCircle className="h-5 w-5" />}
                        tone="rose"
                    />
                    <Stat
                        label="Active Campaigns"
                        value={activeCampaigns}
                        icon={<Megaphone className="h-5 w-5" />}
                    />
                </div>

                {/* Submissions table */}
                <section className="mt-10">
                    <h2 className="mb-4 text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                        My Submissions
                    </h2>

                    {submissions.length === 0 ? (
                        <div className="card-surface flex flex-col items-center px-6 py-12 text-center">
                            <Building2 className="h-8 w-8 text-slate-400" />
                            <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                                You haven't submitted a hostel yet.
                            </p>
                            <Link
                                href="/list-your-hostel/submit"
                                className="mt-5 inline-flex h-10 items-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
                            >
                                List Your Hostel
                            </Link>
                        </div>
                    ) : (
                        <div className="card-surface overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[860px] text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
                                            <th className="px-4 py-3">Reference</th>
                                            <th className="px-4 py-3">Hostel</th>
                                            <th className="px-4 py-3">City</th>
                                            <th className="px-4 py-3">Plan</th>
                                            <th className="px-4 py-3">Application</th>
                                            <th className="px-4 py-3">Advertising</th>
                                            <th className="px-4 py-3">Payment</th>
                                            <th className="px-4 py-3">Submitted</th>
                                            <th className="px-4 py-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {submissions.map((s) => (
                                            <tr
                                                key={s.id}
                                                className="border-b border-slate-100 last:border-0 dark:border-slate-800/70"
                                            >
                                                <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                                                    {s.referenceId}
                                                </td>
                                                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                                                    {s.hostelName}
                                                </td>
                                                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                                                    {s.city}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                        {s.selectedPlan}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge value={s.applicationStatus} />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge value={s.advertisingStatus} />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge value={s.paymentStatus} />
                                                </td>
                                                <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                                                    {new Date(s.createdAt).toLocaleDateString('en-IN', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric',
                                                    })}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <Link
                                                        href={`/owner/submissions/${s.id}`}
                                                        className="inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10"
                                                    >
                                                        View
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </section>

                {/* Owned hostels + Promote */}
                {hostels.length > 0 && (
                    <section className="mt-10">
                        <h2 className="mb-4 text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            My Published Listings
                        </h2>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {hostels.map((h) => (
                                <article key={h.id} className="card-surface p-5">
                                    <h3 className="truncate font-semibold text-slate-900 dark:text-white">
                                        {h.name}
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        {h.area ? `${h.area}, ` : ''}
                                        {h.city}
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <StatusBadge value={h.verification_status} />
                                        <StatusBadge
                                            value={h.is_published ? 'Active' : 'Pending Review'}
                                        />
                                    </div>
                                    <div className="mt-4 flex gap-2">
                                        <Link
                                            href={`/hostels/${h.id}`}
                                            className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200"
                                        >
                                            View Listing
                                        </Link>
                                        <Link
                                            href={`/owner/hostels/${h.id}/promote`}
                                            className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
                                        >
                                            Promote
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                )}

                {/* Promotions */}
                {promotions.length > 0 && (
                    <section className="mt-10">
                        <h2 className="mb-4 text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            Advertising Campaigns
                        </h2>

                        <div className="card-surface overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[760px] text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
                                            <th className="px-4 py-3">Hostel ID</th>
                                            <th className="px-4 py-3">Placements</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3">Payment</th>
                                            <th className="px-4 py-3">Window</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {promotions.map((p) => (
                                            <tr
                                                key={p.id}
                                                className="border-b border-slate-100 last:border-0 dark:border-slate-800/70"
                                            >
                                                <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                                                    {p.hostelId}
                                                </td>
                                                <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
                                                    {p.approvedPlacements.length > 0
                                                        ? p.approvedPlacements.join(', ')
                                                        : p.requestedPlacements.join(', ') || '—'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge value={p.status} />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge value={p.paymentStatus} />
                                                </td>
                                                <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                                                    {p.approvedStart && p.approvedEnd
                                                        ? `${new Date(p.approvedStart).toLocaleDateString('en-IN')} → ${new Date(p.approvedEnd).toLocaleDateString('en-IN')}`
                                                        : 'Not scheduled'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                )}
            </main>
            <Footer />
        </>
    );
}

function Stat({
    label,
    value,
    icon,
    tone = 'brand',
}: {
    label: string;
    value: number;
    icon: React.ReactNode;
    tone?: 'brand' | 'emerald' | 'amber' | 'rose';
}) {
    const toneClass =
        tone === 'emerald'
            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300'
            : tone === 'amber'
                ? 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300'
                : tone === 'rose'
                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300'
                    : 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300';

    return (
        <div className="card-surface p-4">
            <span
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${toneClass}`}
            >
                {icon}
            </span>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {value}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
        </div>
    );
}
import { cn } from '@/lib/utils';

const TONES: Record<string, string> = {
    // Application
    'Pending Review': 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    'Info Requested': 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300',
    Approved: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    Rejected: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
    Withdrawn: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',

    // Advertising / promotion
    'Not Requested': 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    'Awaiting Payment': 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    'Payment Pending Verification': 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    Active: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    Completed: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    Cancelled: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
    Paused: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',

    // Payment
    'Not Applicable': 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    'Not Paid': 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
    Pending: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    Paid: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    Failed: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
    Refunded: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',

    // Verification (existing, reused)
    Verified: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300',
    'Partially Verified': 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300',
    'Not Verified': 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

export function StatusBadge({ value }: { value: string }) {
    const tone =
        TONES[value] ??
        'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                tone,
            )}
        >
            {value}
        </span>
    );
}
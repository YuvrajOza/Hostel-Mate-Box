'use client';

import { Pencil } from 'lucide-react';
import type { RecommendationRequest } from '@/lib/recommendations/types';

export function PreferencesSummary({
    req,
    onEdit,
}: {
    req: RecommendationRequest;
    onEdit: () => void;
}) {
    const chips: string[] = [];

    chips.push(req.city);
    if (req.area) chips.push(req.area);
    if (req.college) chips.push(req.college);

    if (req.minBudget != null || req.maxBudget != null) {
        chips.push(
            `₹${(req.minBudget ?? 0).toLocaleString('en-IN')}–₹${req.maxBudget != null
                ? req.maxBudget.toLocaleString('en-IN')
                : '∞'
            }`,
        );
    }

    if (req.gender && req.gender !== 'Any') chips.push(req.gender);
    if (req.roomType) chips.push(req.roomType);
    if (req.minimumRating != null) chips.push(`${req.minimumRating}+ rating`);
    if (req.availability && req.availability !== 'Any') {
        chips.push(req.availability === 'Available' ? 'Available only' : 'Available or Limited');
    }

    const facilityLabels: Record<string, string> = {
        wifi: 'Wi-Fi',
        food: 'Food',
        ac: 'AC',
        laundry: 'Laundry',
        parking: 'Parking',
        cctv: 'CCTV',
        security24x7: '24/7 Security',
        studyRoom: 'Study Room',
    };

    for (const f of req.preferredFacilities) chips.push(`Preferred: ${facilityLabels[f] ?? f}`);
    for (const f of req.requiredFacilities) chips.push(`Required: ${facilityLabels[f] ?? f}`);
    for (const p of req.priorities) chips.push(`Priority: ${p}`);

    return (
        <div className="card-surface p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Your preferences
                    </h2>
                    <ul className="mt-3 flex flex-wrap gap-2">
                        {chips.map((c) => (
                            <li
                                key={c}
                                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-[#0B1220] dark:text-slate-200"
                            >
                                {c}
                            </li>
                        ))}
                    </ul>
                </div>

                <button
                    type="button"
                    onClick={onEdit}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200"
                >
                    <Pencil className="h-3.5 w-3.5" /> Edit Preferences
                </button>
            </div>
        </div>
    );
}
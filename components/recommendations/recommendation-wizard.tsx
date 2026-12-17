'use client';

import { useState } from 'react';
import {
    ArrowLeft,
    ArrowRight,
    Loader2,
    Sparkles,
} from 'lucide-react';
import { StepIndicator } from './step-indicator';
import { toast } from '@/components/ui/toast';
import {
    CITIES,
} from '@/lib/utils';
import {
    PRIORITY_KEYS,
    type RecommendationRequest,
    type RecommendationResponse,
} from '@/lib/recommendations/types';

const STEP_LABELS = [
    'Location',
    'Budget',
    'Gender',
    'Room',
    'Facilities',
    'Rating',
    'Availability',
    'Priorities',
];

const ROOM_TYPES = ['Single', 'Double', 'Triple', 'Shared', 'Any'];

const FACILITIES: { key: string; label: string }[] = [
    { key: 'wifi', label: 'Wi-Fi' },
    { key: 'food', label: 'Food' },
    { key: 'ac', label: 'AC' },
    { key: 'laundry', label: 'Laundry' },
    { key: 'parking', label: 'Parking' },
    { key: 'cctv', label: 'CCTV' },
    { key: 'security24x7', label: '24x7 Security' },
    { key: 'studyRoom', label: 'Study Room' },
];

interface Props {
    onResults: (payload: RecommendationResponse, req: RecommendationRequest) => void;
}

export function RecommendationWizard({ onResults }: Props) {
    const [step, setStep] = useState(0);
    const [submitting, setSubmitting] = useState(false);

    // Form state
    const [city, setCity] = useState('');
    const [area, setArea] = useState('');
    const [college, setCollege] = useState('');
    const [minBudget, setMinBudget] = useState('');
    const [maxBudget, setMaxBudget] = useState('');
    const [gender, setGender] = useState<'Any' | 'Boys' | 'Girls' | 'Co-ed'>('Any');
    const [roomType, setRoomType] = useState('Any');
    const [preferredFacilities, setPreferredFacilities] = useState<string[]>([]);
    const [requiredFacilities, setRequiredFacilities] = useState<string[]>([]);
    const [minimumRating, setMinimumRating] = useState<0 | 3.5 | 4 | 4.5>(0);
    const [availability, setAvailability] =
        useState<'Any' | 'Available' | 'Limited'>('Any');
    const [priorities, setPriorities] = useState<string[]>([]);

    const [errors, setErrors] = useState<Record<string, string>>({});

    function toggleFacility(key: string, mode: 'preferred' | 'required') {
        if (mode === 'required') {
            setRequiredFacilities((prev) =>
                prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
            );
            setPreferredFacilities((prev) => prev.filter((k) => k !== key));
        } else {
            setPreferredFacilities((prev) =>
                prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
            );
            setRequiredFacilities((prev) => prev.filter((k) => k !== key));
        }
    }

    function togglePriority(p: string) {
        setPriorities((prev) => {
            if (prev.includes(p)) return prev.filter((x) => x !== p);
            if (prev.length >= 3) return prev;
            return [...prev, p];
        });
    }

    function validateStep(): boolean {
        const e: Record<string, string> = {};
        if (step === 0 && !city) e.city = 'Please select a city.';
        if (step === 1) {
            const min = minBudget === '' ? null : Number(minBudget);
            const max = maxBudget === '' ? null : Number(maxBudget);
            if (min != null && (Number.isNaN(min) || min < 0))
                e.minBudget = 'Minimum budget must be 0 or greater.';
            if (max != null && (Number.isNaN(max) || max < 0))
                e.maxBudget = 'Maximum budget must be 0 or greater.';
            if (min != null && max != null && min > max)
                e.maxBudget = 'Maximum must be at least the minimum.';
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    }

    function next() {
        if (!validateStep()) return;
        setStep((s) => Math.min(s + 1, STEP_LABELS.length - 1));
    }

    function back() {
        setErrors({});
        setStep((s) => Math.max(s - 1, 0));
    }

    async function submit() {
        if (submitting) return;
        if (!city) {
            setStep(0);
            setErrors({ city: 'Please select a city.' });
            return;
        }

        setSubmitting(true);
        try {
            const payload: RecommendationRequest = {
                city,
                area: area.trim() || undefined,
                college: college.trim() || undefined,
                minBudget: minBudget === '' ? undefined : Number(minBudget),
                maxBudget: maxBudget === '' ? undefined : Number(maxBudget),
                gender,
                roomType: roomType === 'Any' ? undefined : roomType,
                preferredFacilities,
                requiredFacilities,
                minimumRating: minimumRating === 0 ? undefined : minimumRating,
                availability,
                priorities,
            };

            const res = await fetch('/api/recommendations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                toast(body?.error ?? 'Unable to load recommendations.');
                return;
            }

            const data = (await res.json()) as RecommendationResponse;
            onResults(data, payload);
        } catch {
            toast('Unable to load recommendations.');
        } finally {
            setSubmitting(false);
        }
    }

    const inputCls =
        'h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-[#0B1220] dark:text-white dark:placeholder:text-slate-500';
    const labelCls =
        'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400';

    return (
        <div className="card-surface p-6 sm:p-8">
            <StepIndicator steps={STEP_LABELS} current={step} />

            <div className="mt-8 min-h-[280px]">
                {step === 0 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            Where do you want to stay?
                        </h2>
                        <div>
                            <label className={labelCls}>City *</label>
                            <select
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className={inputCls}
                            >
                                <option value="">Select city</option>
                                {CITIES.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                            {errors.city && (
                                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                                    {errors.city}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className={labelCls}>Preferred area (optional)</label>
                            <input
                                type="text"
                                value={area}
                                onChange={(e) => setArea(e.target.value)}
                                placeholder="e.g. Navrangpura"
                                className={inputCls}
                            />
                        </div>
                        <div>
                            <label className={labelCls}>College / University (optional)</label>
                            <input
                                type="text"
                                value={college}
                                onChange={(e) => setCollege(e.target.value)}
                                placeholder="e.g. Gujarat University"
                                className={inputCls}
                            />
                        </div>
                    </div>
                )}

                {step === 1 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            What is your monthly budget?
                        </h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className={labelCls}>Minimum (₹)</label>
                                <input
                                    type="number"
                                    inputMode="numeric"
                                    value={minBudget}
                                    onChange={(e) => setMinBudget(e.target.value)}
                                    placeholder="e.g. 5000"
                                    className={inputCls}
                                />
                                {errors.minBudget && (
                                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                                        {errors.minBudget}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className={labelCls}>Maximum (₹)</label>
                                <input
                                    type="number"
                                    inputMode="numeric"
                                    value={maxBudget}
                                    onChange={(e) => setMaxBudget(e.target.value)}
                                    placeholder="e.g. 12000"
                                    className={inputCls}
                                />
                                {errors.maxBudget && (
                                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                                        {errors.maxBudget}
                                    </p>
                                )}
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Leave blank if you have no budget preference.
                        </p>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            What type of hostel are you looking for?
                        </h2>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {(['Any', 'Boys', 'Girls', 'Co-ed'] as const).map((g) => (
                                <button
                                    key={g}
                                    type="button"
                                    onClick={() => setGender(g)}
                                    className={`h-11 rounded-xl border text-sm font-medium transition ${gender === g
                                            ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-300'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200 dark:hover:bg-slate-800'
                                        }`}
                                >
                                    {g}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            What room type do you prefer?
                        </h2>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                            {ROOM_TYPES.map((rt) => (
                                <button
                                    key={rt}
                                    type="button"
                                    onClick={() => setRoomType(rt)}
                                    className={`h-11 rounded-xl border text-sm font-medium transition ${roomType === rt
                                            ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-300'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200 dark:hover:bg-slate-800'
                                        }`}
                                >
                                    {rt}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            Which facilities are important to you?
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Mark each as <strong>Preferred</strong> (nice to have) or{' '}
                            <strong>Required</strong> (must have).
                        </p>
                        <ul className="space-y-2">
                            {FACILITIES.map((f) => {
                                const preferred = preferredFacilities.includes(f.key);
                                const required = requiredFacilities.includes(f.key);
                                return (
                                    <li
                                        key={f.key}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-[#0B1220]"
                                    >
                                        <span className="text-sm font-medium text-slate-900 dark:text-white">
                                            {f.label}
                                        </span>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => toggleFacility(f.key, 'preferred')}
                                                className={`h-8 rounded-lg border px-3 text-xs font-semibold transition ${preferred
                                                        ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-300'
                                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-300 dark:hover:bg-slate-800'
                                                    }`}
                                            >
                                                Preferred
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => toggleFacility(f.key, 'required')}
                                                className={`h-8 rounded-lg border px-3 text-xs font-semibold transition ${required
                                                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300'
                                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-300 dark:hover:bg-slate-800'
                                                    }`}
                                            >
                                                Required
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}

                {step === 5 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            What minimum Google rating do you prefer?
                        </h2>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {([0, 3.5, 4, 4.5] as const).map((r) => (
                                <button
                                    key={r}
                                    type="button"
                                    onClick={() => setMinimumRating(r)}
                                    className={`h-11 rounded-xl border text-sm font-medium transition ${minimumRating === r
                                            ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-300'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200 dark:hover:bg-slate-800'
                                        }`}
                                >
                                    {r === 0 ? 'Any' : `${r}+`}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 6 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            Do you need an available hostel right now?
                        </h2>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {(
                                [
                                    { value: 'Available', label: 'Available only' },
                                    { value: 'Limited', label: 'Available or Limited' },
                                    { value: 'Any', label: 'Any' },
                                ] as const
                            ).map(({ value, label }) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setAvailability(value)}
                                    className={`h-11 rounded-xl border text-sm font-medium transition ${availability === value
                                            ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-300'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200 dark:hover:bg-slate-800'
                                        }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 7 && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                            What matters most to you?
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Select up to 3 priorities. Leave empty for a balanced recommendation.
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {PRIORITY_KEYS.map((p) => {
                                const active = priorities.includes(p);
                                const disabled = !active && priorities.length >= 3;
                                return (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => togglePriority(p)}
                                        disabled={disabled}
                                        className={`h-10 rounded-xl border px-4 text-sm font-medium transition ${active
                                                ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-300'
                                                : disabled
                                                    ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-600'
                                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200 dark:hover:bg-slate-800'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <div className="mt-8 flex items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={back}
                    disabled={step === 0 || submitting}
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-[#111A2E] dark:text-slate-200"
                >
                    <ArrowLeft className="h-4 w-4" /> Back
                </button>

                {step < STEP_LABELS.length - 1 ? (
                    <button
                        type="button"
                        onClick={next}
                        className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                        Next <ArrowRight className="h-4 w-4" />
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={submit}
                        disabled={submitting}
                        className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Finding hostels…
                            </>
                        ) : (
                            <>
                                <Sparkles className="h-4 w-4" />
                                Get Recommendations
                            </>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}
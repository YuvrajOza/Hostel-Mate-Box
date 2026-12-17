'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
    steps: string[];
    current: number;
}

export function StepIndicator({ steps, current }: Props) {
    return (
        <ol className="flex flex-wrap items-center gap-2">
            {steps.map((label, i) => {
                const done = i < current;
                const active = i === current;
                return (
                    <li key={label} className="flex items-center gap-2">
                        <span
                            className={cn(
                                'grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold transition',
                                done && 'bg-emerald-500 text-white',
                                active && 'bg-brand-600 text-white',
                                !done && !active &&
                                'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
                            )}
                            aria-current={active ? 'step' : undefined}
                        >
                            {done ? <Check className="h-4 w-4" /> : i + 1}
                        </span>
                        <span
                            className={cn(
                                'hidden text-xs font-medium sm:inline',
                                active
                                    ? 'text-slate-900 dark:text-white'
                                    : 'text-slate-500 dark:text-slate-400',
                            )}
                        >
                            {label}
                        </span>
                        {i < steps.length - 1 && (
                            <span
                                aria-hidden
                                className="hidden h-px w-6 bg-slate-200 dark:bg-slate-700 sm:inline-block"
                            />
                        )}
                    </li>
                );
            })}
        </ol>
    );
}
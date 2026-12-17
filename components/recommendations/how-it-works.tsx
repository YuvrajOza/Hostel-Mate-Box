import { Info, ShieldCheck, Sparkles } from 'lucide-react';

export function HowItWorks() {
    return (
        <section className="mt-14">
            <div className="mx-auto max-w-3xl">
                <h2 className="text-center text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                    How recommendations work
                </h2>
                <p className="mt-3 text-center text-sm text-slate-600 dark:text-slate-300">
                    HostelMate compares your preferences with available hostel information
                    such as budget, location, facilities, ratings, availability and
                    verification status. Match scores are calculated from the available
                    data.
                </p>

                <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Item
                        icon={<Sparkles className="h-5 w-5" />}
                        title="Deterministic matching"
                        description="Hostels are ranked using a transparent scoring formula. The order is not random and does not depend on advertising."
                    />
                    <Item
                        icon={<Info className="h-5 w-5" />}
                        title="Missing data is not rewarded"
                        description="If a hostel is missing information like rent or rating, it is not treated as a positive match."
                    />
                    <Item
                        icon={<ShieldCheck className="h-5 w-5" />}
                        title="Real facts only"
                        description="Explanations are built from database values. Premium placement does not change a hostel's match score."
                    />
                </ul>
            </div>
        </section>
    );
}

function Item({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    description: string;
}) {
    return (
        <li className="card-surface p-5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                {icon}
            </span>
            <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                {title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {description}
            </p>
        </li>
    );
}
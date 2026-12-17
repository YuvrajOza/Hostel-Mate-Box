import { redirect } from 'next/navigation';
import { getSupabaseServerClient } from '@/lib/supabase/server';

export interface OwnerUser {
    id: string;
    email: string | null;
}

/**
 * Server-side gate for owner-facing pages.
 * Redirects to /login if there is no session, otherwise returns the user.
 */
export async function requireOwnerPage(next?: string): Promise<OwnerUser> {
    const supabase = getSupabaseServerClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        const target = next ? `/login?redirect=${encodeURIComponent(next)}` : '/login';
        redirect(target);
    }

    return { id: user.id, email: user.email ?? null };
}

/** API variant — returns null instead of redirecting. */
export async function getOwnerOrNull(): Promise<OwnerUser | null> {
    const supabase = getSupabaseServerClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    return { id: user.id, email: user.email ?? null };
}
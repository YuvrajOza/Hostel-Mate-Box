import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { AdvertisingSettings, PlacementKey } from './types';

interface SettingsRow {
    premium_price_inr: number | null;
    default_duration_days: number;
    placements_available: string[] | null;
    terms_text: string | null;
    refund_policy_text: string | null;
    updated_at: string;
}

export async function getAdvertisingSettings(): Promise<AdvertisingSettings> {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
        .from('advertising_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle<SettingsRow>();

    if (error || !data) {
        return {
            defaultDurationDays: 30,
            placementsAvailable: [
                'homepage_featured',
                'city_featured',
                'search_sponsored',
            ],
            updatedAt: new Date().toISOString(),
        };
    }

    return {
        premiumPriceInr: data.premium_price_inr ?? undefined,
        defaultDurationDays: data.default_duration_days ?? 30,
        placementsAvailable:
            (data.placements_available as PlacementKey[] | null) ??
            ['homepage_featured', 'city_featured', 'search_sponsored'],
        termsText: data.terms_text ?? undefined,
        refundPolicyText: data.refund_policy_text ?? undefined,
        updatedAt: data.updated_at,
    };
}

export const PLACEMENT_LABELS: Record<PlacementKey, string> = {
    homepage_featured: 'Homepage Featured',
    city_featured: 'City Page Featured',
    search_sponsored: 'Sponsored Search Placement',
};
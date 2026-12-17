import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { PromotionRequest, PlacementKey } from './types';

interface PromotionRow {
    id: string;
    hostel_id: string;
    owner_id: string;
    submission_id: string | null;

    requested_placements: string[] | null;
    requested_duration_days: number | null;

    status: string;
    payment_status: string;
    payment_reference: string | null;
    price_amount: number | null;
    currency: string;

    approved_placements: string[] | null;
    approved_start: string | null;
    approved_end: string | null;

    admin_notes: string | null;
    approved_by: string | null;

    created_at: string;
    updated_at: string;
}

function rowToPromotion(r: PromotionRow): PromotionRequest {
    return {
        id: r.id,
        hostelId: r.hostel_id,
        ownerId: r.owner_id,
        submissionId: r.submission_id ?? undefined,
        requestedPlacements: (r.requested_placements ?? []) as PlacementKey[],
        requestedDurationDays: r.requested_duration_days ?? undefined,
        status: r.status as PromotionRequest['status'],
        paymentStatus: r.payment_status as PromotionRequest['paymentStatus'],
        paymentReference: r.payment_reference ?? undefined,
        priceAmount: r.price_amount ?? undefined,
        currency: r.currency,
        approvedPlacements: (r.approved_placements ?? []) as PlacementKey[],
        approvedStart: r.approved_start ?? undefined,
        approvedEnd: r.approved_end ?? undefined,
        adminNotes: r.admin_notes ?? undefined,
        approvedBy: r.approved_by ?? undefined,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
    };
}

export async function requestPromotion(
    ownerId: string,
    input: {
        hostelId: string;
        requestedPlacements: PlacementKey[];
        requestedDurationDays?: number;
        submissionId?: string;
    },
): Promise<PromotionRequest> {
    const supabase = getSupabaseServerClient();

    // Verify the owner actually owns this hostel record.
    const { data: hostel } = await supabase
        .from('hostels')
        .select('id, created_by, is_published')
        .eq('id', input.hostelId)
        .maybeSingle<{ id: string; created_by: string | null; is_published: boolean }>();

    if (!hostel || !hostel.is_published) {
        throw new Error('Hostel not available.');
    }
    if (hostel.created_by !== ownerId) {
        throw new Error('You can only promote hostels you own.');
    }

    const { data, error } = await supabase
        .from('promotion_requests')
        .insert({
            owner_id: ownerId,
            hostel_id: input.hostelId,
            submission_id: input.submissionId ?? null,
            requested_placements: input.requestedPlacements,
            requested_duration_days: input.requestedDurationDays ?? null,
            status: 'Pending Review',
            payment_status: 'Not Paid',
        })
        .select()
        .single();

    if (error) {
        console.error('[requestPromotion]', error);
        throw new Error(error.message);
    }
    return rowToPromotion(data as PromotionRow);
}

export async function listOwnPromotions(
    ownerId: string,
): Promise<PromotionRequest[]> {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
        .from('promotion_requests')
        .select('*')
        .eq('owner_id', ownerId)
        .order('created_at', { ascending: false });

    if (error) return [];
    return ((data ?? []) as PromotionRow[]).map(rowToPromotion);
}

export async function listOwnHostels(ownerId: string) {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
        .from('hostels')
        .select(
            'id, name, city, area, is_published, verification_status, created_at',
        )
        .eq('created_by', ownerId)
        .order('created_at', { ascending: false });

    if (error) return [];
    return data ?? [];
}
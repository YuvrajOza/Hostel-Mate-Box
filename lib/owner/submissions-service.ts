import { getSupabaseServerClient } from '@/lib/supabase/server';
import type {
    HostelSubmission,
    SubmissionInput,
} from './types';

/* ---------- row ↔ domain mapping ---------- */

interface SubmissionRow {
    id: string;
    owner_id: string;
    reference_id: string;

    contact_name: string;
    contact_email: string;
    contact_phone: string;
    submitter_role: string;
    preferred_contact: string;

    hostel_name: string;
    city: string;
    area: string | null;
    address: string | null;
    google_maps_url: string | null;
    latitude: number | null;
    longitude: number | null;
    hostel_phone: string | null;
    website: string | null;
    gender: string;
    room_type: string | null;
    monthly_rent: number | null;
    security_deposit: number | null;
    availability: string;
    description: string | null;

    food: boolean;
    wifi: boolean;
    laundry: boolean;
    ac: boolean;
    parking: boolean;
    cctv: boolean;
    security_24x7: boolean;
    study_room: boolean;

    images: string[] | null;

    selected_plan: 'free' | 'premium';
    requested_placements: string[] | null;

    application_status: string;
    advertising_status: string;
    payment_status: string;
    payment_reference: string | null;

    admin_notes: string | null;
    reviewed_by: string | null;
    reviewed_at: string | null;
    approved_hostel_id: string | null;

    created_at: string;
    updated_at: string;
}

function rowToSubmission(r: SubmissionRow): HostelSubmission {
    return {
        id: r.id,
        ownerId: r.owner_id,
        referenceId: r.reference_id,

        contactName: r.contact_name,
        contactEmail: r.contact_email,
        contactPhone: r.contact_phone,
        submitterRole: r.submitter_role as HostelSubmission['submitterRole'],
        preferredContact: r.preferred_contact as HostelSubmission['preferredContact'],

        hostelName: r.hostel_name,
        city: r.city,
        area: r.area ?? undefined,
        address: r.address ?? undefined,
        googleMapsUrl: r.google_maps_url ?? undefined,
        latitude: r.latitude ?? undefined,
        longitude: r.longitude ?? undefined,
        hostelPhone: r.hostel_phone ?? undefined,
        website: r.website ?? undefined,
        gender: r.gender,
        roomType: r.room_type ?? undefined,
        monthlyRent: r.monthly_rent ?? undefined,
        securityDeposit: r.security_deposit ?? undefined,
        availability: r.availability,
        description: r.description ?? undefined,

        food: r.food,
        wifi: r.wifi,
        laundry: r.laundry,
        ac: r.ac,
        parking: r.parking,
        cctv: r.cctv,
        security24x7: r.security_24x7,
        studyRoom: r.study_room,

        images: r.images ?? [],

        selectedPlan: r.selected_plan,
        requestedPlacements: (r.requested_placements ?? []) as HostelSubmission['requestedPlacements'],

        applicationStatus: r.application_status as HostelSubmission['applicationStatus'],
        advertisingStatus: r.advertising_status as HostelSubmission['advertisingStatus'],
        paymentStatus: r.payment_status as HostelSubmission['paymentStatus'],
        paymentReference: r.payment_reference ?? undefined,

        adminNotes: r.admin_notes ?? undefined,
        reviewedBy: r.reviewed_by ?? undefined,
        reviewedAt: r.reviewed_at ?? undefined,
        approvedHostelId: r.approved_hostel_id ?? undefined,

        createdAt: r.created_at,
        updatedAt: r.updated_at,
    };
}

function inputToRow(input: SubmissionInput) {
    return {
        contact_name: input.contactName,
        contact_email: input.contactEmail,
        contact_phone: input.contactPhone,
        submitter_role: input.submitterRole,
        preferred_contact: input.preferredContact,

        hostel_name: input.hostelName,
        city: input.city,
        area: input.area ?? null,
        address: input.address ?? null,
        google_maps_url: input.googleMapsUrl ?? null,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        hostel_phone: input.hostelPhone ?? null,
        website: input.website ?? null,
        gender: input.gender,
        room_type: input.roomType ?? null,
        monthly_rent: input.monthlyRent ?? null,
        security_deposit: input.securityDeposit ?? null,
        availability: input.availability,
        description: input.description ?? null,

        food: input.food,
        wifi: input.wifi,
        laundry: input.laundry,
        ac: input.ac,
        parking: input.parking,
        cctv: input.cctv,
        security_24x7: input.security24x7,
        study_room: input.studyRoom,

        images: input.images,

        selected_plan: input.selectedPlan,
        requested_placements: input.requestedPlacements,

        // If premium: request advertising review. If free: no advertising.
        advertising_status:
            input.selectedPlan === 'premium' ? 'Pending Review' : 'Not Requested',
        payment_status:
            input.selectedPlan === 'premium' ? 'Not Paid' : 'Not Applicable',
    };
}

/* ---------- service functions ---------- */

export async function createSubmission(
    ownerId: string,
    input: SubmissionInput,
): Promise<HostelSubmission> {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
        .from('hostel_submissions')
        .insert({ owner_id: ownerId, ...inputToRow(input) })
        .select()
        .single();

    if (error) {
        console.error('[createSubmission]', error);
        throw new Error(error.message);
    }
    return rowToSubmission(data as SubmissionRow);
}

export async function listOwnSubmissions(
    ownerId: string,
): Promise<HostelSubmission[]> {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
        .from('hostel_submissions')
        .select('*')
        .eq('owner_id', ownerId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('[listOwnSubmissions]', error);
        return [];
    }
    return ((data ?? []) as SubmissionRow[]).map(rowToSubmission);
}

export async function getOwnSubmission(
    ownerId: string,
    id: string,
): Promise<HostelSubmission | null> {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
        .from('hostel_submissions')
        .select('*')
        .eq('id', id)
        .eq('owner_id', ownerId)
        .maybeSingle();

    if (error || !data) return null;
    return rowToSubmission(data as SubmissionRow);
}

export async function updateOwnSubmission(
    ownerId: string,
    id: string,
    patch: Partial<SubmissionInput>,
): Promise<HostelSubmission | null> {
    const supabase = getSupabaseServerClient();

    // Owners may only edit submissions that are still editable.
    const { data: existing } = await supabase
        .from('hostel_submissions')
        .select('application_status')
        .eq('id', id)
        .eq('owner_id', ownerId)
        .maybeSingle();

    if (!existing) return null;
    const status = (existing as { application_status: string }).application_status;
    if (status === 'Approved' || status === 'Rejected' || status === 'Withdrawn') {
        return null;
    }

    const partial = inputToRow({ ...({} as SubmissionInput), ...patch });
    // Remove keys whose source was undefined in the patch.
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(partial)) {
        if (k in patch || k in patchKeyMap) cleaned[k] = v;
    }

    const { data, error } = await supabase
        .from('hostel_submissions')
        .update(cleaned)
        .eq('id', id)
        .eq('owner_id', ownerId)
        .select()
        .maybeSingle();

    if (error || !data) return null;
    return rowToSubmission(data as SubmissionRow);
}

// maps camelCase patch keys to snake_case row keys so we know what was supplied
const patchKeyMap: Record<string, string> = {
    contactName: 'contact_name',
    contactEmail: 'contact_email',
    contactPhone: 'contact_phone',
    submitterRole: 'submitter_role',
    preferredContact: 'preferred_contact',
    hostelName: 'hostel_name',
    city: 'city',
    area: 'area',
    address: 'address',
    googleMapsUrl: 'google_maps_url',
    latitude: 'latitude',
    longitude: 'longitude',
    hostelPhone: 'hostel_phone',
    website: 'website',
    gender: 'gender',
    roomType: 'room_type',
    monthlyRent: 'monthly_rent',
    securityDeposit: 'security_deposit',
    availability: 'availability',
    description: 'description',
    food: 'food',
    wifi: 'wifi',
    laundry: 'laundry',
    ac: 'ac',
    parking: 'parking',
    cctv: 'cctv',
    security24x7: 'security_24x7',
    studyRoom: 'study_room',
    images: 'images',
    selectedPlan: 'selected_plan',
    requestedPlacements: 'requested_placements',
};
export interface OwnerHostelSummary {
    id: string;
    name: string;
    city: string;
    area: string | null;
    is_published: boolean;
    verification_status: string;
    created_at: string;
}

export async function listOwnHostels(
    ownerId: string,
): Promise<OwnerHostelSummary[]> {
    const supabase = getSupabaseServerClient();
    const { data, error } = await supabase
        .from('hostels')
        .select(
            'id, name, city, area, is_published, verification_status, created_at',
        )
        .eq('created_by', ownerId)
        .order('created_at', { ascending: false });

    if (error) return [];
    return (data ?? []) as OwnerHostelSummary[];
}
import type { RecommendationRequest } from './types';

const CITIES = new Set(['Ahmedabad', 'Anand', 'Vadodara']);
const GENDERS = new Set(['Boys', 'Girls', 'Co-ed', 'Not Specified', 'Any']);
const AVAILABILITIES = new Set([
    'Available',
    'Limited',
    'Not Available',
    'Unknown',
    'Any',
]);

const FACILITY_KEYS = new Set([
    'wifi',
    'food',
    'ac',
    'laundry',
    'parking',
    'cctv',
    'security24x7',
    'studyRoom',
]);

export interface ValidationError {
    field: string;
    message: string;
}

export function validateRecommendationRequest(
    input: unknown,
): { ok: true; value: RecommendationRequest } | { ok: false; errors: ValidationError[] } {
    const errors: ValidationError[] = [];
    const b = (input ?? {}) as Record<string, unknown>;

    const city = typeof b.city === 'string' ? b.city.trim() : '';
    if (!CITIES.has(city)) {
        errors.push({ field: 'city', message: 'City must be Ahmedabad, Anand, or Vadodara.' });
    }

    const minBudget = numOrNull(b.minBudget);
    const maxBudget = numOrNull(b.maxBudget);

    if (minBudget != null && (minBudget < 0 || !Number.isFinite(minBudget))) {
        errors.push({ field: 'minBudget', message: 'Minimum budget must be 0 or greater.' });
    }
    if (maxBudget != null && (maxBudget < 0 || !Number.isFinite(maxBudget))) {
        errors.push({ field: 'maxBudget', message: 'Maximum budget must be 0 or greater.' });
    }
    if (minBudget != null && maxBudget != null && minBudget > maxBudget) {
        errors.push({ field: 'maxBudget', message: 'Maximum budget must be at least the minimum.' });
    }

    const gender = typeof b.gender === 'string' ? b.gender : 'Any';
    if (!GENDERS.has(gender)) {
        errors.push({ field: 'gender', message: 'Invalid gender.' });
    }

    const availability = typeof b.availability === 'string' ? b.availability : 'Any';
    if (!AVAILABILITIES.has(availability)) {
        errors.push({ field: 'availability', message: 'Invalid availability.' });
    }

    const minimumRating = numOrNull(b.minimumRating);
    if (minimumRating != null && (minimumRating < 0 || minimumRating > 5)) {
        errors.push({ field: 'minimumRating', message: 'Rating must be between 0 and 5.' });
    }

    const preferredFacilities = sanitizeFacilities(b.preferredFacilities);
    const requiredFacilities = sanitizeFacilities(b.requiredFacilities);

    const priorities = Array.isArray(b.priorities)
        ? b.priorities.filter((p): p is string => typeof p === 'string').slice(0, 3)
        : [];

    if (errors.length > 0) return { ok: false, errors };

    return {
        ok: true,
        value: {
            city,
            area: typeof b.area === 'string' ? b.area.trim() : undefined,
            college: typeof b.college === 'string' ? b.college.trim() : undefined,
            minBudget: minBudget ?? undefined,
            maxBudget: maxBudget ?? undefined,
            gender: gender as RecommendationRequest['gender'],
            roomType: typeof b.roomType === 'string' ? b.roomType : undefined,
            preferredFacilities,
            requiredFacilities,
            minimumRating: minimumRating ?? undefined,
            availability: availability as RecommendationRequest['availability'],
            priorities,
        },
    };
}

function numOrNull(v: unknown): number | null {
    if (v == null || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}

function sanitizeFacilities(v: unknown): string[] {
    if (!Array.isArray(v)) return [];
    return v
        .filter((f): f is string => typeof f === 'string')
        .filter((f) => FACILITY_KEYS.has(f))
        .slice(0, 8);
}
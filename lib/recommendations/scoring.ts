import type { Hostel } from '@/lib/types';
import type { RecommendationRequest, PriorityKey } from './types';

const BASE_WEIGHTS: Record<string, number> = {
    budget: 25,
    location: 20,
    facilities: 15,
    gender: 10,
    rating: 10,
    reviews: 5,
    availability: 10,
    verification: 5,
};

const PRIORITY_BOOSTS: Record<PriorityKey, string[]> = {
    'Low Rent': ['budget'],
    'High Google Rating': ['rating'],
    'More Reviews': ['reviews'],
    Facilities: ['facilities'],
    Availability: ['availability'],
    Location: ['location'],
    Verification: ['verification'],
};

export interface ScoreResult {
    total: number;
    breakdown: Record<string, number>;
    facilityMatchCount: number;
    facilityPreferredCount: number;
}

export function computeMatchScore(
    hostel: Hostel,
    req: RecommendationRequest,
): ScoreResult {
    const weights = buildWeights(req.priorities);

    const factorScores: Record<string, number> = {
        budget: scoreBudget(hostel, req),
        location: scoreLocation(hostel, req),
        facilities: scoreFacilities(hostel, req),
        gender: scoreGender(hostel, req),
        rating: scoreRating(hostel, req),
        reviews: scoreReviews(hostel),
        availability: scoreAvailability(hostel, req),
        verification: scoreVerification(hostel),
    };

    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
    let weighted = 0;
    for (const [key, score] of Object.entries(factorScores)) {
        weighted += score * (weights[key] / totalWeight);
    }

    const facilityMatchCount = countFacilityMatches(hostel, req.preferredFacilities);

    return {
        total: Math.round(weighted * 100) / 100,
        breakdown: factorScores,
        facilityMatchCount,
        facilityPreferredCount: req.preferredFacilities.length,
    };
}

function buildWeights(priorities: string[]): Record<string, number> {
    const weights = { ...BASE_WEIGHTS };
    const boosted = new Set<string>();

    for (const p of priorities) {
        const keys = PRIORITY_BOOSTS[p as PriorityKey];
        if (keys) for (const k of keys) boosted.add(k);
    }

    for (const k of boosted) weights[k] = (weights[k] ?? 0) * 1.5;

    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    for (const k of Object.keys(weights)) weights[k] = (weights[k] / total) * 100;

    return weights;
}

// ---- individual factor scorers (0..1 each) ----

function scoreBudget(h: Hostel, req: RecommendationRequest): number {
    if (req.minBudget == null && req.maxBudget == null) return 1;
    if (h.monthlyRent == null) return 0;

    if (req.minBudget != null && req.maxBudget != null) {
        if (h.monthlyRent >= req.minBudget && h.monthlyRent <= req.maxBudget) return 1;
        const dist = h.monthlyRent < req.minBudget
            ? req.minBudget - h.monthlyRent
            : h.monthlyRent - req.maxBudget;
        return Math.max(0, 1 - dist / Math.max(1000, req.maxBudget - req.minBudget));
    }
    if (req.maxBudget != null) {
        if (h.monthlyRent <= req.maxBudget) return 1;
        return Math.max(0, 1 - (h.monthlyRent - req.maxBudget) / Math.max(1000, req.maxBudget * 0.5));
    }
    if (req.minBudget != null) {
        if (h.monthlyRent >= req.minBudget) return 1;
        return Math.max(0, 1 - (req.minBudget - h.monthlyRent) / Math.max(1000, req.minBudget * 0.5));
    }
    return 1;
}

function scoreLocation(h: Hostel, req: RecommendationRequest): number {
    if (!req.city) return 1;
    if (h.city !== req.city) return 0;
    if (req.area && h.area && h.area.toLowerCase() === req.area.toLowerCase()) return 1;
    if (req.area) return 0.7;
    return 1;
}

function scoreFacilities(h: Hostel, req: RecommendationRequest): number {
    if (req.preferredFacilities.length === 0) return 1;
    const matches = countFacilityMatches(h, req.preferredFacilities);
    return matches / req.preferredFacilities.length;
}

function scoreGender(h: Hostel, req: RecommendationRequest): number {
    if (!req.gender || req.gender === 'Any') return 1;
    if (h.gender === req.gender) return 1;
    if (h.gender === 'Co-ed' && req.gender !== 'Co-ed') return 0.7;
    return 0;
}

function scoreRating(h: Hostel, req: RecommendationRequest): number {
    if (h.googleRating == null) return 0;
    if (req.minimumRating != null && h.googleRating < req.minimumRating) return 0;
    return Math.min(1, h.googleRating / 5);
}

function scoreReviews(h: Hostel): number {
    if (h.googleReviewCount == null) return 0;
    return Math.min(1, Math.log10(h.googleReviewCount + 1) / 3);
}

function scoreAvailability(h: Hostel, req: RecommendationRequest): number {
    if (!req.availability || req.availability === 'Any') return 1;
    if (req.availability === 'Available') return h.availability === 'Available' ? 1 : 0;
    if (req.availability === 'Limited') return h.availability === 'Available' || h.availability === 'Limited' ? 1 : 0;
    return 1;
}

function scoreVerification(h: Hostel): number {
    if (h.verificationStatus === 'Verified') return 1;
    if (h.verificationStatus === 'Partially Verified') return 0.5;
    return 0;
}

function countFacilityMatches(h: Hostel, facilities: string[]): number {
    let count = 0;
    for (const f of facilities) {
        switch (f) {
            case 'wifi': if (h.wifi) count++; break;
            case 'food': if (h.food) count++; break;
            case 'ac': if (h.ac) count++; break;
            case 'laundry': if (h.laundry) count++; break;
            case 'parking': if (h.parking) count++; break;
            case 'cctv': if (h.cctv) count++; break;
            case 'security24x7': if (h.security24x7) count++; break;
            case 'studyRoom': if (h.studyRoom) count++; break;
        }
    }
    return count;
}
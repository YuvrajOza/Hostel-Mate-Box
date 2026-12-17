import type { Availability, Gender, Hostel } from '@/lib/types';

export interface RecommendationRequest {
    city: string;
    area?: string;
    college?: string;
    minBudget?: number;
    maxBudget?: number;
    gender?: Gender | 'Any';
    roomType?: string;
    preferredFacilities: string[];
    requiredFacilities: string[];
    minimumRating?: number;
    availability?: Availability | 'Any';
    priorities: string[];
}

export interface RecommendationReason {
    label: string;
    detail?: string;
}

export interface RecommendedHostel extends Hostel {
    matchScore: number;
    reasons: RecommendationReason[];
    aiExplanation?: string;
}

export interface RecommendationResponse {
    data: RecommendedHostel[];
    total: number;
    fallbackUsed: boolean;
    message?: string;
}

export const PRIORITY_KEYS = [
    'Low Rent',
    'High Google Rating',
    'More Reviews',
    'Facilities',
    'Availability',
    'Location',
    'Verification',
] as const;

export type PriorityKey = (typeof PRIORITY_KEYS)[number];
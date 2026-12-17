import type { Hostel } from '@/lib/types';
import type { RecommendationReason, RecommendationRequest } from './types';

export function buildReasons(
    hostel: Hostel,
    req: RecommendationRequest,
): RecommendationReason[] {
    const reasons: RecommendationReason[] = [];

    // Budget
    if (req.minBudget != null && req.maxBudget != null && hostel.monthlyRent != null) {
        if (hostel.monthlyRent >= req.minBudget && hostel.monthlyRent <= req.maxBudget) {
            reasons.push({ label: 'Within your selected budget' });
        }
    } else if (req.maxBudget != null && hostel.monthlyRent != null) {
        if (hostel.monthlyRent <= req.maxBudget) {
            reasons.push({ label: 'Within your maximum budget' });
        }
    }

    // Gender
    if (req.gender && req.gender !== 'Any' && hostel.gender === req.gender) {
        reasons.push({ label: `Matches your preferred gender (${req.gender})` });
    }

    // Facilities
    const facilityLabels: Record<string, string> = {
        wifi: 'Wi-Fi',
        food: 'Food',
        ac: 'AC',
        laundry: 'Laundry',
        parking: 'Parking',
        cctv: 'CCTV',
        security24x7: '24/7 Security',
        studyRoom: 'Study Room',
    };

    const available = req.preferredFacilities.filter((f) => {
        switch (f) {
            case 'wifi': return hostel.wifi;
            case 'food': return hostel.food;
            case 'ac': return hostel.ac;
            case 'laundry': return hostel.laundry;
            case 'parking': return hostel.parking;
            case 'cctv': return hostel.cctv;
            case 'security24x7': return hostel.security24x7;
            case 'studyRoom': return hostel.studyRoom;
            default: return false;
        }
    });

    for (const f of available.slice(0, 3)) {
        reasons.push({ label: `${facilityLabels[f] ?? f} available` });
    }

    // Rating
    if (hostel.googleRating != null && hostel.googleRating >= 4.0) {
        reasons.push({ label: 'High Google rating', detail: hostel.googleRating.toFixed(1) });
    }

    // Availability
    if (hostel.availability === 'Available') {
        reasons.push({ label: 'Currently marked Available' });
    } else if (hostel.availability === 'Limited') {
        reasons.push({ label: 'Limited availability' });
    }

    // Verification
    if (hostel.verificationStatus === 'Verified') {
        reasons.push({ label: 'Verified information' });
    }

    return reasons.slice(0, 4);
}
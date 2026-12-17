import { getSupabaseServerClient } from '@/lib/supabase/server';
import { rowToHostel } from '@/lib/hostels/repository';
import type { HostelRow } from '@/lib/types';
import type { RecommendationRequest, RecommendedHostel } from './types';
import { computeMatchScore } from './scoring';
import { buildReasons } from './reasons';
import { generateAiExplanations } from './llm';

export async function runRecommendation(
    req: RecommendationRequest,
): Promise<{ data: RecommendedHostel[]; fallbackUsed: boolean; message?: string }> {
    const supabase = getSupabaseServerClient();

    let q = supabase.from('hostels').select('*').eq('is_published', true);
    q = q.eq('city', req.city);

    if (req.gender && req.gender !== 'Any') {
        q = q.in('gender', [req.gender, 'Co-ed'].filter((g) => g === req.gender || g === 'Co-ed'));
    }

    if (req.availability === 'Available') q = q.eq('availability', 'Available');
    if (req.availability === 'Limited') q = q.in('availability', ['Available', 'Limited']);

    if (req.minBudget != null) q = q.gte('monthly_rent', req.minBudget);
    if (req.maxBudget != null) q = q.lte('monthly_rent', req.maxBudget);
    if (req.minimumRating != null) q = q.gte('google_rating', req.minimumRating);

    for (const f of req.requiredFacilities) {
        q = q.eq(f, true);
    }

    const { data, error } = await q.limit(50);
    if (error) {
        console.error('[runRecommendation]', error);
        throw new Error(error.message);
    }

    const candidates = ((data ?? []) as HostelRow[]).map(rowToHostel);

    const scored = candidates
        .map((h) => {
            const { total, facilityMatchCount, facilityPreferredCount } = computeMatchScore(h, req);
            const reasons = buildReasons(h, req);
            if (facilityPreferredCount > 0 && facilityMatchCount > 0 && facilityMatchCount < facilityPreferredCount) {
                reasons.push({
                    label: `Matches ${facilityMatchCount} of your ${facilityPreferredCount} preferred facilities`,
                });
            }
            return { hostel: { ...h, matchScore: total, reasons } as RecommendedHostel };
        })
        .sort((a, b) => b.hostel.matchScore - a.hostel.matchScore)
        .slice(0, 10);

    const results = scored.map((s) => s.hostel);

    // LLM explanation pass — never blocks the results.
    let fallbackUsed = false;
    let message: string | undefined;
    try {
        const explanations = await generateAiExplanations(req, results);
        if (explanations) {
            for (const h of results) {
                if (explanations[h.id]) h.aiExplanation = explanations[h.id];
            }
        } else {
            fallbackUsed = true;
            message = "We couldn't generate the AI explanation, but your recommendations are still available.";
        }
    } catch {
        fallbackUsed = true;
        message = "We couldn't generate the AI explanation, but your recommendations are still available.";
    }

    return { data: results, fallbackUsed, message };
}
import type { RecommendationRequest, RecommendedHostel } from './types';

const NVIDIA_ENDPOINT = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODEL = 'meta/llama-3.2-3b-instruct';

/**
 * Calls NVIDIA NIM to generate one short factual sentence per hostel.
 * Returns null when the API key is missing or the request fails — the
 * deterministic engine is unaffected.
 */
export async function generateAiExplanations(
    req: RecommendationRequest,
    hostels: RecommendedHostel[],
): Promise<Record<string, string> | null> {
    const apiKey = process.env.NVIDIA_NIM_API_KEY;
    if (!apiKey || hostels.length === 0) return null;

    const facts = hostels.map((h) => ({
        id: h.id,
        name: h.name,
        rent: h.monthlyRent,
        rating: h.googleRating,
        reviews: h.googleReviewCount,
        facilities: [
            h.wifi && 'Wi-Fi',
            h.food && 'Food',
            h.ac && 'AC',
            h.laundry && 'Laundry',
            h.parking && 'Parking',
            h.cctv && 'CCTV',
            h.security24x7 && '24/7 Security',
            h.studyRoom && 'Study Room',
        ].filter(Boolean),
        gender: h.gender,
        availability: h.availability,
        verified: h.verificationStatus === 'Verified',
    }));

    const userPrefs = [
        `City: ${req.city}`,
        req.minBudget != null || req.maxBudget != null
            ? `Budget: ₹${req.minBudget ?? 0}–₹${req.maxBudget ?? '∞'}`
            : null,
        req.gender && req.gender !== 'Any' ? `Gender: ${req.gender}` : null,
        req.minimumRating != null ? `Min rating: ${req.minimumRating}` : null,
        req.preferredFacilities.length
            ? `Facilities wanted: ${req.preferredFacilities.join(', ')}`
            : null,
    ]
        .filter(Boolean)
        .join('; ');

    const prompt = `You are writing short factual explanations for hostel matches.

USER PREFERENCES: ${userPrefs}

HOSTELS (JSON):
${JSON.stringify(facts)}

Write ONE short sentence per hostel (max 12 words), explaining why it matches the user's preferences. Use ONLY the facts above. Never invent details. Return JSON in this exact shape:
{"<hostel id>": "<explanation>", ...}

Output only JSON, no other text.`;

    try {
        const res = await fetch(NVIDIA_ENDPOINT, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.2,
                max_tokens: 512,
                top_p: 0.7,
            }),
        });

        if (!res.ok) {
            console.error('[NVIDIA NIM]', res.status, await res.text().catch(() => ''));
            return null;
        }

        const json = (await res.json()) as {
            choices?: { message?: { content?: string } }[];
        };
        const content = json.choices?.[0]?.message?.content ?? '';

        const match = content.match(/\{[\s\S]*\}/);
        if (!match) return null;

        const parsed = JSON.parse(match[0]) as Record<string, unknown>;
        const out: Record<string, string> = {};
        for (const h of hostels) {
            const v = parsed[h.id];
            if (typeof v === 'string' && v.trim()) out[h.id] = v.trim();
        }
        return out;
    } catch (err) {
        console.error('[generateAiExplanations]', err);
        return null;
    }
}
import { NextRequest, NextResponse } from 'next/server';
import { validateRecommendationRequest } from '@/lib/recommendations/validation';
import { runRecommendation } from '@/lib/recommendations/engine';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
    }

    const validation = validateRecommendationRequest(body);
    if (!validation.ok) {
        return NextResponse.json(
            { error: 'Validation failed.', fieldErrors: validation.errors },
            { status: 400 },
        );
    }

    try {
        const result = await runRecommendation(validation.value);
        return NextResponse.json(result, {
            headers: { 'Cache-Control': 'no-store' },
        });
    } catch (err) {
        console.error('[POST /api/recommendations]', err);
        return NextResponse.json(
            { error: 'Unable to load recommendations.' },
            { status: 500 },
        );
    }
}
import type { Metadata } from 'next';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { RecommendationPageClient } from '@/components/recommendations/recommendation-page-client';

export const metadata: Metadata = {
    title: 'AI Hostel Recommendation — HostelMate',
    description:
        'Tell us what matters to you, and HostelMate will find hostels that match your requirements.',
};

export default function AiRecommendationPage() {
    return (
        <>
            <Navbar />
            <main>
                <RecommendationPageClient />
            </main>
            <Footer />
        </>
    );
}
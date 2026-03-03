import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
        return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    try {
        let targetUrl = url;
        // ensure valid URL format if local path is passed
        if (targetUrl.startsWith('/')) {
            targetUrl = `https://www.wealthsimple.com${targetUrl}`;
        }

        let psiEndpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(targetUrl)}&category=performance&category=accessibility&category=seo&strategy=mobile`;

        if (process.env.PAGESPEED_API_KEY) {
            psiEndpoint += `&key=${process.env.PAGESPEED_API_KEY}`;
        }

        const psiResponse = await fetch(psiEndpoint);

        if (!psiResponse.ok) {
            throw new Error(`PSI API responded with status: ${psiResponse.status}`);
        }

        const psiData = await psiResponse.json();

        if (psiData.error) {
            throw new Error(psiData.error.message);
        }

        // Initialize defaults
        let performanceScore = 0;
        let a11yGaps: string[] = [];
        let seoBlockers: string[] = [];

        const lighthouse = psiData.lighthouseResult;

        if (lighthouse) {
            // Extract CWV Score (0-100)
            performanceScore = Math.round((lighthouse.categories?.performance?.score || 0) * 100);

            // Extract A11y Violations (Failed Audits)
            const a11yAudits = lighthouse.audits || {};
            a11yGaps = Object.values(a11yAudits)
                .filter((audit: any) => {
                    return audit.score !== null && audit.score < 1 && audit.details?.type === 'opportunity';
                })
                .map((audit: any) => audit.title)
                .slice(0, 3); // Take top 3 for UI constraints

            // Fallback for accessibility specifically checking Lighthouse categories if no opportunity audits fail
            if (a11yGaps.length === 0) {
                const a11yCategoryRefs = lighthouse.categories?.accessibility?.auditRefs || [];
                const failedA11yRefs = a11yCategoryRefs.filter((ref: any) => {
                    const audit = a11yAudits[ref.id];
                    return audit && audit.score !== null && audit.score < 1;
                }).slice(0, 3);

                a11yGaps = failedA11yRefs.map((ref: any) => a11yAudits[ref.id].title);
            }

            // Extract SEO Blockers (Failed Audits)
            const seoCategoryRefs = lighthouse.categories?.seo?.auditRefs || [];
            const failedSeoRefs = seoCategoryRefs.filter((ref: any) => {
                const audit = a11yAudits[ref.id]; // They all exist in the main audits object
                return audit && audit.score !== null && audit.score < 1;
            }).slice(0, 2); // Top 2 blockers

            seoBlockers = failedSeoRefs.map((ref: any) => a11yAudits[ref.id].title);
        }

        return NextResponse.json({
            cwvScore: performanceScore,
            a11yGaps,
            seoBlockers
        });

    } catch (error: any) {
        console.error('Error proxying PageSpeed Insights:', error);
        return NextResponse.json({ error: error.message || 'Failed to fetch' }, { status: 500 });
    }
}

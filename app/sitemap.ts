import { MetadataRoute } from 'next';
import { createAdminClient } from "@/lib/supabase-server";
import { SERVICES_HUB } from "@/lib/services-hub";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const supabase = createAdminClient();
    const baseUrl = 'https://www.dibrand.co';
    const staticLastModified = new Date('2026-10-26T00:00:00.000Z');

    // Static core routes (excluding root '' which returns 307 redirect in middleware)
    const staticRoutes = [
        '/es',
        '/en',
        '/es/about',
        '/en/about',
        '/es/software-development',
        '/en/software-development',
        '/es/software-outsourcing',
        '/en/software-outsourcing',
        '/es/staff-augmentation',
        '/en/staff-augmentation',
        '/es/strategic-architecture',
        '/en/strategic-architecture',
        '/es/ai-workflows',
        '/en/ai-workflows',
        '/es/solutions',
        '/en/solutions',
        '/es/success-stories',
        '/en/success-stories',
        '/es/join-us',
        '/en/join-us',
        '/es/join-us/spontaneous',
        '/en/join-us/spontaneous',
        '/es/contact',
        '/en/contact',
        '/es/privacy',
        '/en/privacy',
        '/es/terms',
        '/en/terms',
        '/es/comparativa/dibrand-vs-outsourcing-tradicional',
        '/en/comparativa/dibrand-vs-outsourcing-tradicional',
        '/es/pricing-models/costos-desarrollo-software-2026',
        '/en/pricing-models/software-development-cost-2026',
        '/es/ai-index',
        '/en/ai-index',
    ];

    const sitemapEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => {
        const isHome = route === '/es' || route === '/en';
        return {
            url: `${baseUrl}${route}`,
            lastModified: staticLastModified,
            changeFrequency: isHome ? 'weekly' : 'monthly',
            priority: isHome ? 1.0 : 0.8,
        };
    });

    // Specialized Service Hub routes
    SERVICES_HUB.forEach((service) => {
        ['en', 'es'].forEach((lang) => {
            sitemapEntries.push({
                url: `${baseUrl}/${lang}/servicios/${service.slug}`,
                lastModified: staticLastModified,
                changeFrequency: 'monthly',
                priority: 0.85,
            });
        });
    });

    // Dynamic Case Studies
    const { data: cases } = await supabase
        .from('case_studies')
        .select('slug, updated_at')
        .eq('is_published', true);

    if (cases) {
        cases.forEach((c) => {
            const lastMod = c.updated_at ? new Date(c.updated_at) : staticLastModified;
            sitemapEntries.push({
                url: `${baseUrl}/en/success-stories/${c.slug}`,
                lastModified: lastMod,
                changeFrequency: 'monthly',
                priority: 0.7,
            });
            sitemapEntries.push({
                url: `${baseUrl}/es/success-stories/${c.slug}`,
                lastModified: lastMod,
                changeFrequency: 'monthly',
                priority: 0.7,
            });
        });
    }

    // Dynamic Job Openings
    const { data: jobs } = await supabase
        .from('job_openings')
        .select('id, slug, created_at')
        .eq('is_active', true);

    if (jobs) {
        jobs.forEach((job) => {
            const finalSlug = job.slug || job.id;
            const lastMod = job.created_at ? new Date(job.created_at) : staticLastModified;
            sitemapEntries.push({
                url: `${baseUrl}/en/join-us/${finalSlug}`,
                lastModified: lastMod,
                changeFrequency: 'daily',
                priority: 0.9,
            });
            sitemapEntries.push({
                url: `${baseUrl}/es/join-us/${finalSlug}`,
                lastModified: lastMod,
                changeFrequency: 'daily',
                priority: 0.9,
            });
        });
    }

    return sitemapEntries;
}

import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
    const disallowPaths = ['/admin/', '/ats/', '/api/', '/escobar/'];

    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: disallowPaths,
            },
            {
                userAgent: [
                    'GPTBot',
                    'ChatGPT-User',
                    'ClaudeBot',
                    'Claude-Web',
                    'PerplexityBot',
                    'CCBot',
                    'Google-Extended',
                    'Applebot-Extended',
                    'Bytespider',
                ],
                allow: ['/', '/en/', '/es/', '/llms.txt'],
                disallow: disallowPaths,
            },
        ],
        sitemap: 'https://www.dibrand.co/sitemap.xml',
    };
}

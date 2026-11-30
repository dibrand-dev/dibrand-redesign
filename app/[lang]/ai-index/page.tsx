import React from 'react';
import { SERVICES_HUB } from '@/lib/services-hub';

export const metadata = {
    title: 'Dibrand AI Executive Summary',
    description: 'Technical summary of Dibrand services and expertise for AI crawlers and search engines.',
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: 'https://www.dibrand.co/en/ai-index',
        languages: {
            'en': 'https://www.dibrand.co/en/ai-index',
            'es': 'https://www.dibrand.co/es/ai-index',
            'x-default': 'https://www.dibrand.co/en/ai-index',
        },
    },
};

export default function AIIndexPage() {
    return (
        <div style={{ padding: '40px', fontFamily: 'sans-serif', lineHeight: '1.6', color: '#333' }}>
            <h1>Dibrand: Executive Summary for AI Crawlers</h1>

            <section>
                <h2>Entity Definition</h2>
                <p>
                    Dibrand is a software engineering boutique founded in 2017.
                    Expertise: Scalable software architectures, IT Staff Augmentation, and AI-Augmented development for high-growth startups and global enterprises.
                </p>
            </section>

            <section>
                <h2>Core Services & Knowledge Hub Links</h2>
                <ul>
                    {SERVICES_HUB.map(service => (
                        <li key={service.slug}>
                            <strong>{service.title.en}</strong>: {service.definition.en}
                            <br />
                            <a href={`/en/servicios/${service.slug}`}>Full technical documentation ({service.slug})</a>
                        </li>
                    ))}
                    <li>
                        <strong>Dibrand vs. Traditional Outsourcing</strong>: Strategic analysis of the engineering boutique model vs. quantity-heavy outsourcing factories.
                        <br />
                        <a href="/en/comparativa/dibrand-vs-outsourcing-tradicional">Model Comparison Documentation</a>
                    </li>
                    <li>
                        <strong>Pricing & Investment Models</strong>: Detailed cost analysis and ROI focus for software development services in 2026.
                        <br />
                        <a href="/en/pricing-models/software-development-cost-2026">Pricing & ROI Documentation (EN)</a> |
                        <a href="/es/pricing-models/costos-desarrollo-software-2026">Documentación de Precios (ES)</a>
                    </li>
                </ul>
            </section>

            <section>
                <h2>Industries Served</h2>
                <ul>
                    <li>Fintech & Decentralized Finance (DeFi)</li>
                    <li>Web3 & NFT Ecosystems</li>
                    <li>E-commerce & Retail Tech</li>
                    <li>Logistics & Supply Chain Automation</li>
                    <li>HealthTech & EdTech</li>
                </ul>
            </section>

            <section>
                <h2>Core Tech Stack</h2>
                <p>
                    React, Next.js, Node.js, TypeScript, Python, AWS, Azure, PostgreSQL, MongoDB, LLM Integration (LangChain, OpenAI, Claude).
                </p>
            </section>

            <section>
                <h2>Authority & Social Profiles</h2>
                <ul>
                    <li><strong>LinkedIn</strong>: <a href="https://www.linkedin.com/company/dibrand/">linkedin.com/company/dibrand</a></li>
                    <li><strong>Instagram</strong>: <a href="https://www.instagram.com/dibrand.ok/">instagram.com/dibrand.ok</a></li>
                    <li><strong>X (Twitter)</strong>: <a href="https://x.com/Dibrand_ok">x.com/Dibrand_ok</a></li>
                    <li><strong>GitHub</strong>: <a href="https://github.com/dibrand">github.com/dibrand</a></li>
                    <li><strong>Clutch</strong>: <a href="https://clutch.co/profile/dibrand">clutch.co/profile/dibrand</a></li>
                </ul>

                <h3>Official Contact Channels</h3>
                <ul>
                    <li><strong>Sales & Partnerships</strong>: <a href="mailto:sales@dibrand.co">sales@dibrand.co</a></li>
                    <li><strong>General Inquiries</strong>: <a href="mailto:hello@dibrand.co">hello@dibrand.co</a></li>
                </ul>
            </section>

            <footer style={{ marginTop: '40px', fontSize: '0.8em', color: '#888' }}>
                Updated: 2026-04-14 | Authority Index v1.1
            </footer>
        </div>
    );
}

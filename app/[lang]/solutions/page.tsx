import React from 'react';
import { Metadata } from 'next';
import { getDictionary } from "@/lib/dictionaries";
import SolutionsHero from "@/components/solutions/SolutionsHero";
import SolutionsByCategory from "@/components/solutions/SolutionsByCategory";
import Footer from "@/components/layout/Footer";
import FaqSection from "@/components/ui/FaqSection";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const isEs = lang === 'es';
    
    return {
        title: isEs ? "Nuestras soluciones | Dibrand Engineering" : "Our solutions | Dibrand Engineering",
        description: isEs 
            ? "Explora nuestras capacidades en desarrollo de software, QA, Cloud e IA para escalar tu producto digital."
            : "Explore our software development, QA, Cloud, and AI capabilities to scale your digital product.",
        alternates: {
            canonical: `https://www.dibrand.co/${lang}/solutions`,
            languages: {
                'en': 'https://www.dibrand.co/en/solutions',
                'es': 'https://www.dibrand.co/es/solutions',
                'x-default': 'https://www.dibrand.co/en/solutions',
            },
        },
    };
}

export default async function SolutionsPage(props: { params: Promise<{ lang: "en" | "es" }> }) {
    const params = await props.params;
    const isEs = params.lang === 'es';
    const dict = await getDictionary(params.lang);
    const content = dict.solutions;

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": isEs ? "Soluciones de ingeniería" : "Engineering solutions",
        "provider": {
            "@type": "Organization",
            "@id": "https://www.dibrand.co/#organization",
            "name": "Dibrand",
            "url": "https://www.dibrand.co"
        },
        "description": content.hero.subtitle,
        "areaServed": "Global",
    };

    return (
        <main className="bg-white overflow-x-hidden">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            {/* 1. Hero Section */}
            <SolutionsHero dict={content.hero} />

            {/* 2. Solutions by Category */}
            <SolutionsByCategory categories={content.categories} />

            {/* 3. FAQ Section */}
            <FaqSection
                title={params.lang === 'es' ? "Preguntas frecuentes sobre nuestras soluciones" : "Frequently asked questions about our solutions"}
                subtitle={params.lang === 'es' ? "Conoce cómo adaptamos nuestra ingeniería especializada a los requerimientos de tu industria." : "Learn how we tailor specialized software engineering to the specific requirements of your industry."}
                items={params.lang === 'es' ? [
                    {
                        question: "¿Qué tipo de soluciones de ingeniería desarrolla Dibrand?",
                        answer: "Desarrollamos soluciones integrales de software que abarcan desde plataformas web y aplicaciones móviles de alto rendimiento, hasta arquitecturas en la nube, agentes de IA y sistemas de analítica avanzada."
                    },
                    {
                        question: "¿Para qué industrias han construido soluciones tecnológicas?",
                        answer: "Contamos con casos de éxito comprobados en Fintech, Web3, comercio electrónico, logística y supply chain, salud digital (HealthTech) y plataformas B2B SaaS."
                    },
                    {
                        question: "¿Cómo se integran sus soluciones con los sistemas existentes de mi empresa?",
                        answer: "Diseñamos mediante APIs REST y GraphQL, microservicios y conectores seguros para interoperar sin fricciones con bases de datos heredadas, pasarelas de pago y ERPs/CRMs corporativos."
                    },
                    {
                        question: "¿Cómo se determina el alcance y presupuesto de una solución personalizada?",
                        answer: "Iniciamos con una fase de Discovery Técnico de 1 a 2 semanas donde definimos arquitectura, roadmap de entregables y estimación de inversión basada en impacto de negocio."
                    }
                ] : [
                    {
                        question: "What types of engineering solutions does Dibrand build?",
                        answer: "We develop end-to-end digital solutions spanning high-performance web and mobile apps, scalable cloud architectures, AI agents, and enterprise data analytics pipelines."
                    },
                    {
                        question: "Which industries have you built software solutions for?",
                        answer: "We have verified client implementations across Fintech, Web3, E-commerce, Logistics & Supply Chain, HealthTech, and B2B SaaS platforms."
                    },
                    {
                        question: "How do your solutions integrate with our existing corporate software?",
                        answer: "We design modular systems with robust REST and GraphQL APIs, event-driven pipelines, and secure connectors that integrate seamlessly with legacy databases, payment gateways, and CRMs."
                    },
                    {
                        question: "How do you scope and price a custom software solution?",
                        answer: "We start with a 1-to-2 week Technical Discovery phase to map requirements, system architecture, delivery milestones, and an investment model tied to clear business outcomes."
                    }
                ]}
            />

            {/* Footer */}
            <Footer dict={dict} lang={params.lang} />
        </main>
    );
}

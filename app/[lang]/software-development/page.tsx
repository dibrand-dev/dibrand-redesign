import React from 'react';
import { getDictionary } from "@/lib/dictionaries";
import { Metadata } from 'next';
import Footer from "@/components/layout/Footer";
import SoftwareDevHero from "@/components/software-development/SoftwareDevHero";
import SoftwareDevServices from "@/components/software-development/SoftwareDevServices";
import SoftwareDevAdvantage from "@/components/software-development/SoftwareDevAdvantage";
import SoftwareDevCta from "@/components/software-development/SoftwareDevCta";
import FaqSection from "@/components/ui/FaqSection";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const isEs = lang === 'es';
    
    return {
        title: isEs ? "Ingeniería de Software de Clase Mundial | Dibrand" : "World-Class Software Engineering | Dibrand",
        description: isEs 
            ? "Desarrollo de software de alto impacto impulsado por IA. Talento senior del top 3% en LATAM para soluciones escalables."
            : "High-impact software development powered by AI. Senior top 3% LATAM talent for scalable solutions.",
        alternates: {
            canonical: `https://www.dibrand.co/${lang}/software-development`,
            languages: {
                'en': 'https://www.dibrand.co/en/software-development',
                'es': 'https://www.dibrand.co/es/software-development',
                'x-default': 'https://www.dibrand.co/en/software-development',
            },
        },
    };
}

export default async function SoftwareDevelopmentPage(props: { params: Promise<{ lang: "en" | "es" }> }) {
    const params = await props.params;
    const dict = await getDictionary(params.lang);
    const content = dict.softwareDevelopment;

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Service",
        "serviceType": content.hero.title,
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
            <SoftwareDevHero dict={content.hero} />

            {/* 2. Core Services Grid */}
            <SoftwareDevServices dict={content.services} lang={params.lang} />

            {/* 3. The Dibrand Advantage */}
            <SoftwareDevAdvantage dict={content.advantage} />

            {/* 4. Final CTA */}
            <SoftwareDevCta dict={content.finalCta} />

            {/* 5. FAQ Section */}
            <FaqSection
                title={params.lang === 'es' ? "Preguntas frecuentes sobre desarrollo de software" : "Frequently asked questions about software development"}
                subtitle={params.lang === 'es' ? "Respuestas claras sobre nuestro proceso de ingeniería, stack tecnológico y metodologías de entrega." : "Clear answers on our engineering process, technology stack, and delivery methodologies."}
                items={params.lang === 'es' ? [
                    {
                        question: "¿Qué tecnologías dominan para el desarrollo de software a medida?",
                        answer: "Nos especializamos en arquitecturas escalables con Next.js, React, Node.js, Python, TypeScript, PostgreSQL, Supabase y servicios cloud de AWS y Vercel, combinados con soluciones avanzadas de IA."
                    },
                    {
                        question: "¿Cómo incorporan inteligencia artificial en el ciclo de desarrollo?",
                        answer: "Aceleramos el SDLC usando herramientas de IA para optimizar la arquitectura, automatizar suites de pruebas, auditar la seguridad del código y diseñar agentes conversacionales y flujos autónomos de negocio."
                    },
                    {
                        question: "¿Cómo es el proceso de entrega y control de calidad?",
                        answer: "Trabajamos en sprints ágiles de dos semanas con demos funcionales continuas, integración y despliegue continuo (CI/CD) y métricas de rendimiento transparentes en cada hito."
                    },
                    {
                        question: "¿Ofrecen soporte técnico y mantenimiento post-lanzamiento?",
                        answer: "Sí, brindamos esquemas de mantenimiento preventivo, monitoreo de infraestructura y evolución continua de producto con acuerdos de nivel de servicio (SLA) adaptados a cada cliente."
                    }
                ] : [
                    {
                        question: "Which technologies do you specialize in for custom development?",
                        answer: "We specialize in modern scalable stacks including Next.js, React, Node.js, Python, TypeScript, PostgreSQL, Supabase, and AWS/Vercel cloud infrastructure, paired with modern AI integrations."
                    },
                    {
                        question: "How do you integrate artificial intelligence into the development lifecycle?",
                        answer: "We accelerate the SDLC through AI tooling for architecture optimization, automated test generation, code auditing, and custom intelligent agent workflows."
                    },
                    {
                        question: "What does your delivery and quality assurance process look like?",
                        answer: "We operate in two-week agile sprints featuring continuous integration and deployment (CI/CD), strict automated testing, and transparent progress demos at each milestone."
                    },
                    {
                        question: "Do you offer post-launch technical support and maintenance?",
                        answer: "Yes, we provide ongoing preventive maintenance, cloud monitoring, and product iteration models backed by tailored SLAs."
                    }
                ]}
            />

            {/* Footer */}
            <Footer dict={dict} lang={params.lang} />
        </main>
    );
}

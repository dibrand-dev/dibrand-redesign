import React from 'react';
import {
    Layers,
    CloudCog,
    Activity,
    Lock,
} from 'lucide-react';
import { getDictionary } from "@/lib/dictionaries";
import Footer from "@/components/layout/Footer";
import StrategicArchitectureHero from "@/components/strategic-architecture/StrategicArchitectureHero";
import TrustedBySection from "@/components/home/TrustedBySection";
import { supabase } from "@/lib/supabase";
import { Metadata } from 'next';
import FaqSection from "@/components/ui/FaqSection";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const isEs = lang === 'es';
    
    return {
        title: isEs ? "Strategic Architecture | Dibrand" : "Strategic Architecture | Dibrand",
        description: isEs 
            ? "Diseñamos bases técnicas sólidas y escalables que soportan el crecimiento acelerado de tu plataforma."
            : "We design solid, scalable technical foundations that support the accelerated growth of your platform.",
        openGraph: {
            title: "Strategic Architecture | Dibrand",
            description: isEs 
                ? "Planos arquitectónicos de software de nivel empresarial para alto crecimiento."
                : "Enterprise-grade software blueprints for high growth.",
        },
        alternates: {
            canonical: `https://www.dibrand.co/${lang}/strategic-architecture`,
            languages: {
                'en': 'https://www.dibrand.co/en/strategic-architecture',
                'es': 'https://www.dibrand.co/es/strategic-architecture',
                'x-default': 'https://www.dibrand.co/en/strategic-architecture',
            },
        },
    };
}

export default async function StrategicArchitecturePage(props: { params: Promise<{ lang: "en" | "es" }> }) {
    const params = await props.params;
    const dict = await getDictionary(params.lang);
    const content = dict.strategicArchitecture;

    // Fetch brands for social proof
    const { data: rawBrands } = await supabase
        .from('brands')
        .select('id, name, logo_url')
        .eq('is_visible', true);

    const brands = (rawBrands || []).map((b: any) => ({
        id: b.id,
        name: b.name,
        logo_url: b.logo_url
    }));

    const pillarIcons = [Layers, CloudCog, Activity, Lock];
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
        <div className="bg-white overflow-x-hidden">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            {/* Hero Section */}
            <StrategicArchitectureHero dict={content} lang={params.lang} />

            {/* Social Proof Section */}
            <TrustedBySection brands={brands} dict={dict} />

            {/* 4 Pillars Grid */}
            <section className="py-24 bg-white">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {content.pillars.items.map((pillar: any, idx: number) => {
                            const Icon = pillarIcons[idx] || Layers;
                            return (
                                <div key={idx} className="flex flex-col p-8 rounded-[2rem] bg-slate-50 border border-slate-100 hover:shadow-xl hover:shadow-brand/5 transition-all duration-500 group">
                                    <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center mb-6 shadow-sm group-hover:bg-brand transition-colors duration-500">
                                        <Icon size={28} className="text-brand group-hover:text-white transition-colors duration-500" />
                                    </div>
                                    <h3 className="text-xl font-bold text-zinc-900 mb-4 font-outfit tracking-tight">
                                        {pillar.title}
                                    </h3>
                                    <p className="text-zinc-500 font-outfit font-light leading-relaxed text-sm">
                                        {pillar.desc}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Metodología */}
            <section className="py-20 bg-[#F9FAFB] relative overflow-hidden">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-4 font-outfit tracking-tight">
                            {content.process.title}
                        </h2>
                        <p className="text-zinc-500 font-outfit font-light max-w-2xl mx-auto">
                            {content.process.subtitle}
                        </p>
                    </div>

                    <div className="relative grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16 items-start">
                        {/* Desktop Connector Lines */}
                        <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-px bg-gradient-to-r from-brand/20 via-brand/40 to-brand/20 z-0" />

                        {content.process.steps.map((step: any, idx: number) => (
                            <div key={idx} className="relative z-10 flex flex-col items-center text-center group">
                                <div className="w-24 h-24 rounded-full bg-white border border-brand/10 shadow-lg shadow-brand/5 flex items-center justify-center mb-8 transform group-hover:scale-110 transition-transform duration-500">
                                    <span className="text-3xl font-black font-outfit text-brand">
                                        0{idx + 1}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-zinc-900 mb-4 font-outfit">
                                    {step.title}
                                </h3>
                                <p className="text-zinc-500 font-outfit font-light leading-relaxed text-sm md:text-base px-4">
                                    {step.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* High Impact Closing Phrase */}
            <section className="py-24 bg-white">
                <div className="container mx-auto px-6 flex flex-col items-center">
                    <div className="inline-block h-px w-24 bg-gradient-to-r from-transparent via-brand to-transparent mb-12 opacity-30" />
                    <p className="text-2xl md:text-3xl text-zinc-900 font-outfit font-medium italic leading-tight tracking-tight px-4 text-center">
                        &ldquo;{content.pillars.lema}&rdquo;
                    </p>
                    <div className="mt-12 h-px w-24 bg-gradient-to-r from-transparent via-brand to-transparent mx-auto opacity-30" />
                </div>
            </section>

            {/* FAQ Section */}
            <FaqSection
                title={params.lang === 'es' ? "Preguntas frecuentes sobre arquitectura estratégica" : "Frequently asked questions about strategic architecture"}
                subtitle={params.lang === 'es' ? "Respuestas técnicas sobre diseño de sistemas, escalabilidad y optimización de infraestructura cloud." : "Technical insights on system design, scalability benchmarks, and cloud infrastructure optimization."}
                items={params.lang === 'es' ? [
                    {
                        question: "¿En qué consiste una consultoría de arquitectura estratégica?",
                        answer: "Analizamos la infraestructura técnica, cuellos de botella de escalabilidad, seguridad y deuda técnica para diseñar planos arquitectónicos modernos que soporten el crecimiento acelerado de tu plataforma."
                    },
                    {
                        question: "¿Cuándo conviene rediseñar o modularizar la arquitectura de un producto?",
                        answer: "Cuando el monolito actual genera fricciones de despliegue, caídas bajo alta concurrencia, costos cloud desmedidos o lentitud en el time-to-market del equipo de desarrollo."
                    },
                    {
                        question: "¿Qué proveedores de nube y tecnologías de infraestructura utilizan?",
                        answer: "Diseñamos arquitecturas optimizadas para AWS, Vercel y Supabase, implementando contenedores Docker, bases de datos PostgreSQL, caching con Redis y pipelines automatizados de CI/CD."
                    },
                    {
                        question: "¿Cómo aseguran la transferencia de conocimiento a nuestro equipo interno?",
                        answer: "Entregamos documentación arquitectónica exhaustiva, diagramas C4 de sistemas y sesiones de alineación técnica con los líderes de ingeniería de tu empresa."
                    }
                ] : [
                    {
                        question: "What is included in a strategic architecture engagement?",
                        answer: "We evaluate system infrastructure, scalability bottlenecks, security posture, and technical debt to produce enterprise-grade architectural blueprints tailored to high platform growth."
                    },
                    {
                        question: "When should a product re-architect or modularize its stack?",
                        answer: "When monolithic friction slows deployments, causes downtime during traffic spikes, inflates cloud infrastructure bills, or blocks feature velocity."
                    },
                    {
                        question: "Which cloud providers and infrastructure technologies do you support?",
                        answer: "We architect scalable environments for AWS, Vercel, and Supabase, leveraging Docker containers, PostgreSQL databases, Redis caching, and automated CI/CD pipelines."
                    },
                    {
                        question: "How do you ensure technical knowledge transfer to our in-house team?",
                        answer: "We deliver comprehensive architectural documentation, C4 architecture diagrams, and direct technical handoff sessions with your engineering leads."
                    }
                ]}
            />

            <Footer dict={dict} lang={params.lang} />
        </div>
    );
}

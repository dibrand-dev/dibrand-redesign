import React from 'react';
import {
    Shield,
    Users,
    Zap,
    Target,
} from 'lucide-react';
import { getDictionary } from "@/lib/dictionaries";
import Footer from "@/components/layout/Footer";
import FinalQuote from "@/components/ui/FinalQuote";
import SoftwareOutsourcingHero from "@/components/software-outsourcing/SoftwareOutsourcingHero";
import TrustedBySection from "@/components/home/TrustedBySection";
import { supabase } from "@/lib/supabase";
import { Metadata } from 'next';
import FaqSection from "@/components/ui/FaqSection";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const isEs = lang === 'es';
    
    return {
        title: isEs ? "Software Outsourcing | Dibrand" : "Software Outsourcing | Dibrand",
        description: isEs 
            ? "Construimos tu producto de punta a punta. Ingeniería autónoma con entrega garantizada para que puedas enfocarte en escalar."
            : "We build your product from end to end. Autonomous engineering with guaranteed delivery so you can focus on scaling.",
        openGraph: {
            title: "Software Outsourcing | Dibrand",
            description: isEs 
                ? "Delegá el desarrollo, tomá el resultado. Equipos de ingeniería de clase mundial."
                : "Delegate the development, own the results. World-class engineering teams.",
        },
        alternates: {
            canonical: `https://www.dibrand.co/${lang}/software-outsourcing`,
            languages: {
                'en': 'https://www.dibrand.co/en/software-outsourcing',
                'es': 'https://www.dibrand.co/es/software-outsourcing',
                'x-default': 'https://www.dibrand.co/en/software-outsourcing',
            },
        },
    };
}

export default async function SoftwareOutsourcingPage(props: { params: Promise<{ lang: "en" | "es" }> }) {
    const params = await props.params;
    const dict = await getDictionary(params.lang);
    const content = dict.softwareOutsourcing;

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

    const pillarIcons = [Shield, Users, Zap, Target];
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
        "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Software Outsourcing Services",
            "itemListElement": content.pillars.items.map((b: any) => ({
                "@type": "Offer",
                "itemOffered": {
                    "@type": "Service",
                    "name": b.title,
                    "description": b.desc
                }
            }))
        }
    };

    return (
        <div className="bg-white overflow-x-hidden">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            {/* Hero Section */}
            <SoftwareOutsourcingHero dict={content} lang={params.lang} />

            {/* 4 Pillars Grid - Pure Seniority, Tech Alignment, Speed to Value, Boutique Quality */}
            <section className="py-24 bg-white">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {content.pillars.items.map((pillar: any, idx: number) => {
                            const Icon = pillarIcons[idx] || Shield;
                            return (
                                <div 
                                    key={idx} 
                                    className="group p-8 md:p-10 rounded-[2rem] bg-white border border-zinc-100/80 shadow-sm hover:shadow-xl hover:shadow-zinc-200/50 hover:-translate-y-1 transition-all duration-400 flex flex-col items-center text-center"
                                >
                                    {/* Icon Circle */}
                                    <div className="mb-8 h-16 w-16 rounded-full bg-brand/5 flex items-center justify-center text-brand group-hover:bg-brand/10 transition-all duration-500">
                                        <Icon className="h-8 w-8" strokeWidth={1.5} />
                                    </div>

                                    <h3 className="text-xl font-bold font-outfit text-zinc-900 tracking-tight mb-4 leading-snug">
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

            {/* Nuestra Metodología (How we work) */}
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

                        {content.process.steps.map((step, idx) => (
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

            {/* Nuestras Especialidades (Technical Specialties) */}
            <section className="pt-24 pb-12 md:pb-16 bg-white relative overflow-hidden border-t border-slate-100">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-12">
                        <h2 className="text-2xl md:text-3xl font-bold text-zinc-900 mb-4 font-outfit tracking-tight">
                            {content.specialties.title}
                        </h2>
                    </div>
                    
                    <div className="flex flex-wrap justify-center gap-3 md:gap-4 max-w-4xl mx-auto">
                        {content.specialties.items.map((item: string, idx: number) => (
                            <div key={idx} className="px-6 py-3 rounded-full bg-slate-50 border border-slate-200 text-xs md:text-sm font-bold text-zinc-600 hover:bg-white hover:shadow-lg hover:shadow-brand/5 hover:border-brand/30 hover:text-brand transition-all duration-300 transform hover:-translate-y-1">
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Social Proof Section - Moved here */}
            <TrustedBySection 
                brands={brands} 
                dict={dict} 
                className="pt-12 md:pt-16 pb-24" 
            />

            {/* High Impact Closing Phrase */}
            <FinalQuote text={content.pillars.lema} />

            {/* FAQ Section */}
            <FaqSection
                title={params.lang === 'es' ? "Preguntas frecuentes sobre software outsourcing" : "Frequently asked questions about software outsourcing"}
                subtitle={params.lang === 'es' ? "Conoce cómo delegar la ingeniería de tu producto con total transparencia y alineación estratégica." : "Learn how to delegate your product engineering with total transparency and strategic alignment."}
                items={params.lang === 'es' ? [
                    {
                        question: "¿Cuál es la diferencia entre el outsourcing de Dibrand y una fábrica de software tradicional?",
                        answer: "En Dibrand trabajamos con talento senior dedicado, sin capas intermedias de account managers y con ownership total del producto, priorizando el impacto de negocio y la calidad arquitectónica sobre horas facturadas."
                    },
                    {
                        question: "¿Cómo garantizan la comunicación y visibilidad del proyecto?",
                        answer: "Ofrecemos comunicación directa en tiempo real mediante Slack, Linear o Jira, reuniones ágiles periódicas y tableros compartidos con visibilidad total de avances, blockers y deploys."
                    },
                    {
                        question: "¿Cómo se estructuran los contratos y modelos de contratación?",
                        answer: "Disponemos de modelos flexibles de equipos dedicados (Dedicated Teams) o proyectos de alcance definido (Fixed Scope), adaptados a los objetivos y etapas de financiamiento de cada compañía."
                    },
                    {
                        question: "¿Qué medidas de seguridad y confidencialidad implementan?",
                        answer: "Firmamos acuerdos de confidencialidad estrictos (NDA) bajo ley estadounidense, aplicamos estándares de seguridad OWASP y configuramos acceso segregado a repositorios e infraestructura protegida."
                    }
                ] : [
                    {
                        question: "How is Dibrand's outsourcing different from traditional software factories?",
                        answer: "We provide senior-only dedicated squads, zero account-manager proxy layers, and complete product ownership, focusing on high business impact and clean architecture rather than billing hours."
                    },
                    {
                        question: "How do you ensure clear communication and project visibility?",
                        answer: "We ensure direct real-time communication via Slack, Linear, or Jira, recurring sprint ceremonies, and transparent dashboards tracking milestones, velocity, and deployments."
                    },
                    {
                        question: "What engagement and pricing models do you offer?",
                        answer: "We offer flexible dedicated squad partnerships (Dedicated Teams) and milestone-based fixed scope agreements adapted to your product stage and financial roadmap."
                    },
                    {
                        question: "What security and confidentiality protocols do you follow?",
                        answer: "We sign enforceable US non-disclosure agreements (NDAs), adhere to OWASP security benchmarks, and enforce strict, audited access control to repositories and cloud environments."
                    }
                ]}
            />

            <Footer dict={dict} lang={params.lang} />
        </div>
    );
}

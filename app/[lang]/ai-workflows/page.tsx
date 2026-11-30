import React from 'react';
import {
    Brain,
    Database,
    Zap,
    LineChart,
} from 'lucide-react';
import { getDictionary } from "@/lib/dictionaries";
import Footer from "@/components/layout/Footer";
import AiWorkflowsHero from "@/components/ai-workflows/AiWorkflowsHero";
import TrustedBySection from "@/components/home/TrustedBySection";
import { supabase } from "@/lib/supabase";
import { Metadata } from 'next';
import FaqSection from "@/components/ui/FaqSection";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    const isEs = lang === 'es';
    
    return {
        title: isEs ? "AI & Custom Workflows | Dibrand" : "AI & Custom Workflows | Dibrand",
        description: isEs 
            ? "Impulsa tu toma de decisiones y automatiza procesos clave con inteligencia artificial a medida."
            : "Drive your decision making and automate key processes with customized artificial intelligence.",
        openGraph: {
            title: "AI & Custom Workflows | Dibrand",
            description: isEs 
                ? "Agentes cognitivos y automatización end-to-end empresarial."
                : "Cognitive agents and enterprise end-to-end automation.",
        },
        alternates: {
            canonical: `https://www.dibrand.co/${lang}/ai-workflows`,
            languages: {
                'en': 'https://www.dibrand.co/en/ai-workflows',
                'es': 'https://www.dibrand.co/es/ai-workflows',
                'x-default': 'https://www.dibrand.co/en/ai-workflows',
            },
        },
    };
}

export default async function AiWorkflowsPage(props: { params: Promise<{ lang: "en" | "es" }> }) {
    const params = await props.params;
    const dict = await getDictionary(params.lang);
    const content = dict.aiWorkflows;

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

    const pillarIcons = [Brain, Database, Zap, LineChart];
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
            <AiWorkflowsHero dict={content} lang={params.lang} />

            {/* Social Proof Section */}
            <TrustedBySection brands={brands} dict={dict} />

            {/* 4 Pillars Grid */}
            <section className="py-24 bg-white">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                        {content.pillars.items.map((pillar: any, idx: number) => {
                            const Icon = pillarIcons[idx] || Brain;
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
                title={params.lang === 'es' ? "Preguntas frecuentes sobre flujos de IA" : "Frequently asked questions about AI workflows"}
                subtitle={params.lang === 'es' ? "Todo sobre agentes autónomos, modelos LLM, pipelines RAG y automatización cognitiva." : "Everything you need to know about autonomous agents, LLM pipelines, RAG systems, and cognitive automation."}
                items={params.lang === 'es' ? [
                    {
                        question: "¿Qué tipo de flujos de trabajo se pueden automatizar con inteligencia artificial?",
                        answer: "Desde procesamiento automatizado de documentos, análisis de datos no estructurados y atención a clientes, hasta agentes autónomos que ejecutan tareas complejas integrados con APIs y bases de datos."
                    },
                    {
                        question: "¿Qué modelos y frameworks de IA implementan en sus soluciones?",
                        answer: "Trabajamos con modelos de vanguardia de OpenAI (GPT-4), Anthropic (Claude) y arquitecturas abiertas, orquestados mediante frameworks como LangChain y sistemas RAG con bases vectoriales en PostgreSQL."
                    },
                    {
                        question: "¿Cómo protegen la privacidad y confidencialidad de nuestros datos corporativos?",
                        answer: "Diseñamos arquitecturas seguras con acuerdos de no entrenamiento de modelos sobre datos del cliente (zero-data retention), encriptación en tránsito y reposo y entornos cloud privados."
                    },
                    {
                        question: "¿Cuánto tiempo lleva implementar un pipeline de IA funcional?",
                        answer: "Un prototipo o prueba de concepto funcional (PoC) suele desarrollarse en 2 a 4 semanas, tras lo cual se realiza el despliegue iterativo a producción con monitoreo continuo de precisión."
                    }
                ] : [
                    {
                        question: "What types of workflows can be automated with artificial intelligence?",
                        answer: "Document parsing, unstructured data extraction, customer workflow automation, and autonomous multi-agent systems connected directly to internal APIs and databases."
                    },
                    {
                        question: "Which AI models and frameworks do you implement?",
                        answer: "We work with leading foundation models including OpenAI (GPT-4) and Anthropic (Claude), orchestrated through LangChain, LlamaIndex, and vector retrieval (RAG) atop PostgreSQL."
                    },
                    {
                        question: "How do you protect corporate data privacy and confidentiality?",
                        answer: "We enforce strict zero-data retention policies with LLM providers, end-to-end data encryption, and isolated cloud VPC environments ensuring proprietary data is never used for training."
                    },
                    {
                        question: "How long does it take to implement a production AI pipeline?",
                        answer: "A working proof-of-concept (PoC) is typically delivered within 2 to 4 weeks, followed by staged production rollouts with continuous accuracy and latency monitoring."
                    }
                ]}
            />

            <Footer dict={dict} lang={params.lang} />
        </div>
    );
}

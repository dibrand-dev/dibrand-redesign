import React from 'react';
import { Metadata } from 'next';
import { supabase } from "@/lib/supabase";
import { getDictionary } from "@/lib/dictionaries";
import Footer from "@/components/layout/Footer";
import JoinOurTeam from "@/components/staff-augmentation/JoinOurTeam";

export async function generateMetadata(props: { params: Promise<{ lang: "en" | "es" }> }): Promise<Metadata> {
    const params = await props.params;
    const isEn = params.lang === 'en';

    return {
        title: isEn ? 'Careers | Join the Dibrand Team' : 'Carreras | Únete al equipo de Dibrand',
        description: isEn
            ? 'Explore career opportunities at Dibrand. Join a world-class team of engineers, designers, and product managers.'
            : 'Explora oportunidades de carrera en Dibrand. Únete a un equipo de clase mundial de ingenieros, diseñadores y product managers.',
        alternates: {
            canonical: `https://www.dibrand.co/${params.lang}/join-us`,
            languages: {
                'en': 'https://www.dibrand.co/en/join-us',
                'es': 'https://www.dibrand.co/es/join-us',
                'x-default': 'https://www.dibrand.co/en/join-us',
            },
        },
    };
}

export default async function CareersPage(props: { params: Promise<{ lang: "en" | "es" }> }) {
    const params = await props.params;
    const dict = await getDictionary(params.lang);

    // Fetch active job openings with bilingual support - STRICT WHITELIST FOR PUBLIC VIEW
    let jobs: any[] | null = null;
    try {
        const query = supabase
            .from('job_openings')
            .select(`
                id, slug,
                title, title_es, title_en,
                location, location_es, location_en,
                industry, 
                seniority, 
                modality,
                employment_type,
                created_at,
                job_opening_stacks(
                    sort_order,
                    tech_stacks(id, name, icon_url)
                )
            `)
            .eq('is_active', true)
            .order('created_at', { ascending: false });

        const { data, error } = await query;
        
        if (error) {
            console.warn('Main job query failed, trying fallback:', error.message);
            // Fallback if slug column doesn't exist or other schema mismatch
            const { data: fallbackData, error: fallbackError } = await supabase
                .from('job_openings')
                .select(`
                    id, 
                    title, title_es, title_en, 
                    location, location_es, location_en, 
                    industry, seniority, modality, employment_type,
                    job_opening_stacks(
                        sort_order,
                        tech_stacks(id, name, icon_url)
                    )
                `)
                .eq('is_active', true)
                .order('created_at', { ascending: false });
            
            if (fallbackError) {
                console.error('Fallback job query failed too:', fallbackError.message);
                throw fallbackError;
            }
            jobs = fallbackData as any[];
        } else {
            jobs = data;
        }
    } catch (e) {
        console.error('CRITICAL: All job queries failed:', e);
        jobs = [];
    }

    return (
        <div className="flex min-h-screen flex-col bg-white pt-20">
            {/* Join Our Team Section as the Main Content */}
            <JoinOurTeam
                jobs={jobs || []}
                lang={params.lang}
                dict={dict.joinOurTeam}
            />

            {/* Extra Section: Why Dibrand? (Compact & Flat) */}
            <section className="bg-slate-50 py-16">
                <div className="container mx-auto px-6">
                    <h2 className="text-2xl md:text-3xl font-bold font-sans text-zinc-900 mb-8 tracking-tight">
                        {params.lang === 'en' ? "Why join Dibrand" : "Por qué sumarte a Dibrand"}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        <div className="flex flex-col">
                            <h3 className="text-xl font-bold text-zinc-900 mb-4 font-sans">
                                {params.lang === 'en' ? "Remote first" : "Trabajo remoto"}
                            </h3>
                            <p className="text-zinc-500 font-sans font-light leading-relaxed">
                                {params.lang === 'en'
                                    ? "Work from anywhere in the world with a flexible schedule that respects your life."
                                    : "Trabaja desde cualquier lugar del mundo con flexibilidad horaria que respeta tu vida."}
                            </p>
                        </div>
                        <div className="flex flex-col">
                            <h3 className="text-xl font-bold text-zinc-900 mb-4 font-sans">
                                {params.lang === 'en' ? "Cutting-edge tech" : "Tecnología de vanguardia"}
                            </h3>
                            <p className="text-zinc-500 font-sans font-light leading-relaxed">
                                {params.lang === 'en'
                                    ? "Modern stacks, AI-driven workflows, and innovative projects that push boundaries."
                                    : "Stacks modernos, flujos con agentes de IA y proyectos innovadores de escala global."}
                            </p>
                        </div>
                        <div className="flex flex-col">
                            <h3 className="text-xl font-bold text-zinc-900 mb-4 font-sans">
                                {params.lang === 'en' ? "Growth culture" : "Cultura de crecimiento"}
                            </h3>
                            <p className="text-zinc-500 font-sans font-light leading-relaxed">
                                {params.lang === 'en'
                                    ? "Mentorship, challenging roadmaps, and a team that values your personal development."
                                    : "Mentoría continua, desafíos técnicos complejos y un equipo que impulsa tu desarrollo profesional."}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <Footer dict={dict} lang={params.lang} />
        </div>
    );
}

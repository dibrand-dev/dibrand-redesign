import React from 'react';
import { Metadata } from 'next';
import { getDictionary } from "@/lib/dictionaries";
import SolutionsHero from "@/components/solutions/SolutionsHero";
import SolutionsByCategory from "@/components/solutions/SolutionsByCategory";
import Footer from "@/components/layout/Footer";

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

            {/* Footer */}
            <Footer dict={dict} lang={params.lang} />
        </main>
    );
}

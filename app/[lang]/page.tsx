// 0. Force dynamic rendering for randomness and real-time updates
export const dynamic = 'force-dynamic';
export const revalidate = 0;

import type { Metadata } from 'next';
import { getDictionary } from "@/lib/dictionaries";
import HeroSection from "@/components/home/HeroSection";
import ServicesGrid from "@/components/home/ServicesGrid";
import TechStack from "@/components/home/TechStack";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import TrustedBySection from "@/components/home/TrustedBySection";
import StaffAugmentationTeaser from "@/components/home/StaffAugmentationTeaser";
import EngineeringExcellence from "@/components/home/EngineeringExcellence";
import SelectedWork from "@/components/home/SelectedWork";
import ComplianceSection from "@/components/home/ComplianceSection";
import { supabase } from "@/lib/supabase";
import Footer from "@/components/layout/Footer";

export async function generateMetadata({ params }: { params: Promise<{ lang: "en" | "es" }> }): Promise<Metadata> {
  const { lang } = await params;
  const isEs = lang === 'es';

  return {
    title: isEs
      ? "Dibrand | Desarrollo de Software y Staff Augmentation"
      : "Dibrand | Software Development & Staff Augmentation",
    description: isEs
      ? "Dibrand es una empresa de desarrollo de software y staff augmentation que ayuda a startups a construir productos digitales de alto impacto."
      : "Dibrand is a software development and staff augmentation company helping startups build digital products.",
    alternates: {
      canonical: `https://www.dibrand.co/${lang}`,
      languages: {
        'en': 'https://www.dibrand.co/en',
        'es': 'https://www.dibrand.co/es',
        'x-default': 'https://www.dibrand.co/en',
      },
    },
  };
}

export default async function Home(props: { params: Promise<{ lang: "en" | "es" }> }) {
  const params = await props.params;
  const dict = await getDictionary(params.lang);

  // 1. Fetch Testimonials
  const { data: rawTestimonials } = await supabase
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: true });

  const testimonials = (rawTestimonials || []).map((t: any) => ({
    id: t.id,
    name: t.author_name,
    role_es: t.role_es,
    role_en: t.role_en,
    company: t.client_name,
    content_es: t.content_es,
    content_en: t.content_en,
    avatar_url: t.client_logo_url
  }));

  // 2. Fetch Brands
  const { data: rawBrands } = await supabase
    .from('brands')
    .select('id, name, logo_url')
    .eq('is_visible', true);

  const brands = (rawBrands || []).map((b: any) => ({
    id: b.id,
    name: b.name,
    logo_url: b.logo_url
  }));

  // 3. Featured Cases Engine (PRIORITY ORDER)
  const { data: rawCases } = await supabase
    .from('case_studies')
    .select('id, slug, title, title_es, title_en, summary, summary_es, summary_en, main_image_url:image_url, client_name, sort_order')
    .eq('is_published', true)
    .order('sort_order', { ascending: true, nullsFirst: false })
    .limit(8);

  const topCases = rawCases && rawCases.length > 0
    ? rawCases.map((c: any) => ({
        ...c,
        title: params.lang === 'en' ? (c.title_en || c.title) : (c.title_es || c.title),
        summary: params.lang === 'en' ? (c.summary_en || c.summary) : (c.summary_es || c.summary)
      }))
    : [];

  // 4. JSON-LD Organization
  // 4. JSON-LD Organization (Extended Authority)
  return (
    <>
      <main>
        {/* 1. Hero Section (Reinvención del Valor) */}
        <HeroSection dict={dict.home} />

        {/* 2. Services (Software Development, Outsourcing, Staff Augmentation) */}
        <EngineeringExcellence dict={dict.home} lang={params.lang} />

        {/* 3. Elite Talent Only (Staff Augmentation Teaser) */}
        <StaffAugmentationTeaser dict={dict.home} lang={params.lang} />

        {/* 4. Tech Stack (Yes. We cover your tech stack) */}
        <TechStack dict={dict.home} />

        {/* 5. Featured Cases (Dynamic Portfolio Engine) */}
        <SelectedWork dict={dict.home} lang={params.lang} cases={topCases} />

        {/* 6. Solution Ecosystem */}
        <ServicesGrid dict={dict.home} lang={params.lang} />

        {/* 7. Brands */}
        <TrustedBySection brands={brands || []} dict={dict.home} />

        {/* 8. Testimonials (Individual Social Proof) */}
        <TestimonialsSection testimonials={testimonials || []} dict={dict.home} lang={params.lang} />

        {/* 9. Compliance (Zero-Friction) */}
        <ComplianceSection dict={dict.home} />
      </main>

      {/* Footer */}
      <Footer dict={dict} lang={params.lang} />
    </>
  );
}

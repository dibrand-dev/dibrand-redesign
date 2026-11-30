import { Metadata } from 'next';
import { getDictionary } from "@/lib/dictionaries";
import ContactForm from "@/components/ContactForm";

export async function generateMetadata(props: { params: Promise<{ lang: "en" | "es" }> }): Promise<Metadata> {
    const params = await props.params;
    const isEn = params.lang === 'en';
    return {
        title: isEn ? 'Contact us | Dibrand Engineering' : 'Contacto | Dibrand Engineering',
        description: isEn
            ? 'Get in touch with Dibrand to discuss custom software development, IT staff augmentation, or AI workflows.'
            : 'Ponte en contacto con Dibrand para proyectos de desarrollo de software, staff augmentation o flujos de IA.',
        alternates: {
            canonical: `https://www.dibrand.co/${params.lang}/contact`,
            languages: {
                'en': 'https://www.dibrand.co/en/contact',
                'es': 'https://www.dibrand.co/es/contact',
                'x-default': 'https://www.dibrand.co/en/contact',
            },
        },
    };
}

export default async function ContactPage(props: { params: Promise<{ lang: "en" | "es" }> }) {
    const params = await props.params;
    const dict = await getDictionary(params.lang);

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        "name": params.lang === 'es' ? "Contacto Dibrand" : "Contact Dibrand",
        "mainEntity": {
            "@type": "Organization",
            "@id": "https://www.dibrand.co/#organization"
        }
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <h1 className="text-3xl font-bold mb-8 text-[var(--color-corporate-grey)] font-sans">
                {dict.contact.title}
            </h1>
            <ContactForm dict={dict} />
        </main>
    );
}

'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FaqItem {
    question: string;
    answer: string;
}

interface FaqSectionProps {
    title: string;
    subtitle?: string;
    items: FaqItem[];
    includeSchema?: boolean;
}

export default function FaqSection({
    title,
    subtitle,
    items,
    includeSchema = true,
}: FaqSectionProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    const toggleItem = (index: number) => {
        setOpenIndex((prev) => (prev === index ? null : index));
    };

    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
            },
        })),
    };

    return (
        <section className="py-20 md:py-28 bg-zinc-50/60 border-t border-zinc-100 font-sans">
            {includeSchema && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
                />
            )}
            <div className="container mx-auto px-6 max-w-4xl">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-black text-zinc-900 tracking-tight font-sans mb-4">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-lg text-zinc-500 font-normal max-w-2xl mx-auto font-sans">
                            {subtitle}
                        </p>
                    )}
                    <div className="mt-6 mx-auto h-1 w-20 bg-[#9e4d97] rounded-full" />
                </div>

                <div className="space-y-4">
                    {items.map((item, index) => {
                        const isOpen = openIndex === index;
                        return (
                            <div
                                key={index}
                                className={`rounded-2xl transition-all duration-300 border ${
                                    isOpen
                                        ? 'bg-white border-[#9e4d97]/40 shadow-lg shadow-[#9e4d97]/5'
                                        : 'bg-white border-zinc-200/70 hover:border-zinc-300'
                                }`}
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleItem(index)}
                                    className="w-full py-6 px-6 sm:px-8 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                                    aria-expanded={isOpen}
                                >
                                    <h3
                                        className={`text-lg sm:text-xl font-bold font-sans tracking-tight transition-colors ${
                                            isOpen ? 'text-[#9e4d97]' : 'text-zinc-900'
                                        }`}
                                    >
                                        {item.question}
                                    </h3>
                                    <div
                                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                                            isOpen
                                                ? 'bg-[#9e4d97] text-white rotate-180'
                                                : 'bg-zinc-100 text-zinc-500 hover:text-zinc-900'
                                        }`}
                                    >
                                        <ChevronDown size={18} />
                                    </div>
                                </button>

                                {isOpen && (
                                    <div className="px-6 sm:px-8 pb-6 pt-0 text-zinc-600 leading-relaxed font-sans text-base border-t border-zinc-100/80 mt-1">
                                        <p className="pt-4">{item.answer}</p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

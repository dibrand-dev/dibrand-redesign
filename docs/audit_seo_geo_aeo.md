# Auditoría Técnica Exhaustiva: SEO Técnico, GEO y AEO
**Proyecto:** Dibrand Redesign (`dibrand.co`)  
**Framework:** Next.js (App Router)  
**Fecha de Auditoría:** 18 de noviembre de 2026  
**Metodología:** Análisis estático de código fuente, enrutamiento, metadatos, datos estructurados JSON-LD, configuración de rastreadores y arquitectura de indexación para motores tradicionales y generativos.  
**Regla estricta aplicada:** Basado exclusivamente en el código fuente actual. Cero métricas ficticias o supuestos no verificables en el repositorio.

---

## Resumen Ejecutivo del Diagnóstico

El análisis integral del código fuente de Dibrand revela una arquitectura moderna basada en Next.js App Router con componentes visualmente cuidados, pero con **fallos críticos de SEO técnico y arquitectura de indexación** que neutralizan severamente su visibilidad orgánica:

1. **Auto-desindexación canónica masiva:** La raíz de `app/[lang]/layout.tsx` inyecta `canonical: 'https://www.dibrand.co/'` a nivel global. Al no ser sobreescrito por la gran mayoría de las páginas interiores (`/software-development`, `/about`, `/staff-augmentation`, etc.), todas las páginas heredan como URL canónica la portada principal (la cual a su vez realiza una redirección temporal 307).
2. **Invisibilidad para bots en componentes clave:** Secciones críticas de prueba social y portafolio (`SelectedWork.tsx` y `TestimonialsSection.tsx`) condicionan su renderizado a `isMounted` en cliente. En el HTML inicial del servidor (SSR) que analizan Googlebot y los rastreadores de IA, los casos de estudio se reemplazan por *skeletons* vacíos y los testimonios retornan `null`, ocultando enlaces internos y contenido de autoridad.
3. **Ausencia de directrices para IA Generativa (GEO):** Inexistencia de `public/llms.txt`, marcado con `noindex` en la página `ai-index`, y falta de identificadores consistentes (`@id`) para consolidar la entidad en el Knowledge Graph.
4. **Vulnerabilidades en AEO:** Esquemas Schema.org inválidos (como `@type: "CaseStudy"`, inexistente en la especificación), falta de `FAQPage` en landings comerciales y esquemas `JobPosting` sin fechas de vigencia (`validThrough`).

A continuación se desglosan los hallazgos categorizados por disciplina, con su ruta exacta, impacto y solución técnica reproducible.

---

## 1. Auditoría SEO Técnico

### Hallazgo SEO-01: Herencia errónea de URL Canónica y bucle de redirección en páginas interiores
- **Ruta afectada:** `app/[lang]/layout.tsx` (Líneas 28-34), `app/ecommerce/layout.tsx` (Líneas 21-23), `app/admin/layout.tsx` (Línea 8), `app/ats/layout.tsx` (Línea 8)
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  En `app/[lang]/layout.tsx`, la función `generateMetadata` establece:
  ```typescript
  alternates: {
    canonical: 'https://www.dibrand.co/',
    languages: {
      'en': 'https://www.dibrand.co/en',
      'es': 'https://www.dibrand.co/es',
    },
  }
  ```
  En Next.js App Router, las propiedades de metadatos no sobreescritas en páginas hijas (`page.tsx`) son heredadas directamente del layout. Debido a que páginas como `app/[lang]/software-development/page.tsx`, `app/[lang]/about/page.tsx`, `app/[lang]/contact/page.tsx`, `app/[lang]/privacy/page.tsx`, `app/[lang]/terms/page.tsx`, `app/[lang]/solutions/page.tsx`, `app/[lang]/strategic-architecture/page.tsx`, `app/[lang]/ai-workflows/page.tsx`, `app/[lang]/join-us/page.tsx`, `app/[lang]/success-stories/page.tsx` y `app/[lang]/comparativa/dibrand-vs-outsourcing-tradicional/page.tsx` no declaran su propio `alternates.canonical`, emiten en su HTML final:
  `<link rel="canonical" href="https://www.dibrand.co/" />`.
  
  Esto instruye a Googlebot a descartar todas las páginas interiores y concentrar la indexación en la raíz `/`, la cual en `middleware.ts` (línea 129) ejecuta un redirect 307 temporal hacia `/${locale}`.
  
  Asimismo, existe una **discrepancia de dominio base**: páginas dinámicas como `app/[lang]/servicios/[slug]/page.tsx`, `app/[lang]/success-stories/[slug]/page.tsx` y `app/[lang]/pricing-models/[slug]/page.tsx` configuran el canónico con `https://dibrand.co` (sin `www.`), mientras que el layout y el sitemap utilizan `https://www.dibrand.co`.

- **Solución técnica propuesta:**
  1. Eliminar la declaración de `canonical` estático en el layout raíz o convertirlo en una plantilla dinámica relativa.
  2. Unificar el dominio base canónico en una constante (`https://www.dibrand.co`).
  3. Implementar en cada `generateMetadata` de cada página pública la generación del canónico correspondiente a su ruta absoluta con el idioma:
  ```typescript
  // Ejemplo para app/[lang]/software-development/page.tsx
  export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
    const { lang } = await params;
    return {
      title: lang === 'es' ? "Ingeniería de Software de Clase Mundial | Dibrand" : "World-Class Software Engineering | Dibrand",
      description: lang === 'es' ? "Desarrollo de software de alto impacto..." : "High-impact software development...",
      alternates: {
        canonical: `https://www.dibrand.co/${lang}/software-development`,
        languages: {
          'es': 'https://www.dibrand.co/es/software-development',
          'en': 'https://www.dibrand.co/en/software-development',
          'x-default': 'https://www.dibrand.co/en/software-development'
        }
      }
    };
  }
  ```

---

### Hallazgo SEO-02: Alternados de idioma (hreflang) defectuosos y conmutador de idioma inaccesible
- **Ruta afectada:** `app/[lang]/layout.tsx` (Líneas 30-33), `components/layout/Navbar.tsx` (Líneas 41-52)
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  1. En `app/[lang]/layout.tsx`, los alternados de idioma definidos (`en: 'https://www.dibrand.co/en'`, `es: 'https://www.dibrand.co/es'`) son heredados por todas las subpáginas que no los sobreescriben. En consecuencia, una URL como `/es/software-development` declara ante Google que su contraparte en inglés es la portada `/en`, descalibrando el mapeo multilingüe.
  2. Falta la directiva `x-default` en los metadatos de alternados.
  3. En `Navbar.tsx`, la alternancia de idioma se ejecuta mediante eventos de clic de cliente que manipulan cookies (`document.cookie = 'NEXT_LOCALE=...'`) y llaman a `router.push()`, en lugar de proveer etiquetas `<Link>` accesibles con atributos `hrefLang`.
  4. La lógica de reemplazo por índice (`pathSegments[1] = newLang`) en `Navbar.tsx` falla en páginas con slugs asimétricos entre idiomas. Por ejemplo, al cambiar de idioma desde `/es/pricing-models/costos-desarrollo-software-2026`, se navega a `/en/pricing-models/costos-desarrollo-software-2026`, ruta que dispara un `notFound()` (error 404) según la validación en `VALID_SLUGS`.

- **Solución técnica propuesta:**
  1. Definir los pares de traducción y el tag `x-default` en cada página individual.
  2. Proveer enlaces semánticos HTML `<Link href={alternateUrl} hrefLang={targetLang}>` en el menú de navegación para permitir que los rastreadores sigan los vínculos entre idiomas.
  3. Manejar diccionarios de equivalencia de slugs entre idiomas en rutas dinámicas para evitar errores 404 en el conmutador.

---

### Hallazgo SEO-03: Errores estructurales y omisiones en `sitemap.ts`
- **Ruta afectada:** `app/sitemap.ts` (Líneas 9-27, Líneas 29-34)
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  1. **Inclusión de URLs con redirección:** La entrada `''` (`https://www.dibrand.co`) está incluida en el sitemap con prioridad 1.0. Sin embargo, en producción esta URL responde con estado HTTP 307 hacia `/en` o `/es`. Las directrices de motores de búsqueda prohíben explícitamente incluir URLs que devuelvan respuestas 3xx o 4xx en el sitemap.
  2. **Violación de frescura en `lastModified`:** La línea 31 asigna `lastModified: new Date()` de forma dinámica a todas las rutas estáticas en cada descarga del sitemap, lo que destruye la señal de caché e invalida el rastreo eficiente.
  3. **Omisión de páginas públicas esenciales:** No están declaradas en el sitemap las siguientes rutas públicas existentes en el proyecto:
     - `/en/software-development` y `/es/software-development`
     - `/en/software-outsourcing` y `/es/software-outsourcing`
     - `/en/strategic-architecture` y `/es/strategic-architecture`
     - `/en/ai-workflows` y `/es/ai-workflows`
     - `/en/solutions` y `/es/solutions`
     - `/en/contact` y `/es/contact`
     - `/en/privacy` y `/es/privacy`
     - `/en/terms` y `/es/terms`
     - `/en/join-us/spontaneous` y `/es/join-us/spontaneous`
     - Todas las páginas de `SERVICES_HUB` bajo `/en/servicios/[slug]` y `/es/servicios/[slug]` (6 servicios especializados).
  4. **Falta de anotaciones hreflang en XML:** `sitemap.ts` no utiliza la propiedad `alternates` que soporta Next.js para declarar las variantes lingüísticas directamente en el XML.

- **Solución técnica propuesta:**  
  Refactorizar `app/sitemap.ts` para eliminar la ruta raíz redirectora, incorporar todas las rutas faltantes con fechas estables, e incluir soporte para alternados multilingües:
  ```typescript
  import { MetadataRoute } from 'next';
  import { SERVICES_HUB } from '@/lib/services-hub';
  import { createAdminClient } from '@/lib/supabase-server';

  export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://www.dibrand.co';
    const lastReleaseDate = new Date('2026-10-26T00:00:00.000Z');

    // Rutas estáticas completas sin incluir raíz redirigida
    const staticPaths = [
      '',
      '/about',
      '/software-development',
      '/software-outsourcing',
      '/staff-augmentation',
      '/strategic-architecture',
      '/ai-workflows',
      '/solutions',
      '/success-stories',
      '/join-us',
      '/join-us/spontaneous',
      '/contact',
      '/privacy',
      '/terms',
      '/comparativa/dibrand-vs-outsourcing-tradicional',
    ];

    const entries: MetadataRoute.Sitemap = [];

    // Generación de entradas con hreflang alternados
    for (const path of staticPaths) {
      entries.push({
        url: `${baseUrl}/en${path}`,
        lastModified: lastReleaseDate,
        changeFrequency: 'weekly',
        priority: path === '' ? 1.0 : 0.8,
        alternates: {
          languages: {
            en: `${baseUrl}/en${path}`,
            es: `${baseUrl}/es${path}`,
            'x-default': `${baseUrl}/en${path}`,
          },
        },
      });
      entries.push({
        url: `${baseUrl}/es${path}`,
        lastModified: lastReleaseDate,
        changeFrequency: 'weekly',
        priority: path === '' ? 1.0 : 0.8,
        alternates: {
          languages: {
            en: `${baseUrl}/en${path}`,
            es: `${baseUrl}/es${path}`,
            'x-default': `${baseUrl}/en${path}`,
          },
        },
      });
    }

    // Agregar servicios de SERVICES_HUB
    SERVICES_HUB.forEach((s) => {
      ['en', 'es'].forEach((lang) => {
        entries.push({
          url: `${baseUrl}/${lang}/servicios/${s.slug}`,
          lastModified: lastReleaseDate,
          changeFrequency: 'monthly',
          priority: 0.85,
        });
      });
    });

    // ... Inclusión de casos dinámicos y vacantes desde Supabase ...
    return entries;
  }
  ```

---

### Hallazgo SEO-04: Vulnerabilidades de rastreo y exposición de rutas privadas en `robots.ts`
- **Ruta afectada:** `app/robots.ts` (Líneas 5-15)
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  1. La regla para `userAgent: '*'` únicamente contiene `disallow: '/admin/'`. No incluye la ruta `/ats/` (que aloja el sistema ATS con información sensible de candidatos, postulaciones y evaluaciones), ni `/api/`, ni la landing de prueba municipal `/escobar/`.
  2. En la segunda regla:
  ```typescript
  {
    userAgent: ['GPTBot', 'ChatGPT-User', 'CCBot', 'Google-Extended'],
    allow: ['/', '/success-stories/'],
  }
  ```
  De acuerdo con el estándar de exclusión de robots (RFC 9309), cuando un user-agent coincide con una regla específica, **la regla de comodín `*` deja de aplicar para ese bot**. Al no incluir directivas `disallow` en el bloque de `GPTBot`, estos rastreadores no tienen prohibido el acceso a `/admin/` ni a `/ats/`.
  3. No se bloquean rastreadores agresivos o de scraping no deseado ni se mencionan rastreadores modernos como `ClaudeBot` o `PerplexityBot`.

- **Solución técnica propuesta:**  
  Actualizar `app/robots.ts` para restringir explícitamente todas las rutas de administración, APIs y prototipos, y garantizar que los bots de IA no tengan acceso a zonas privadas:
  ```typescript
  import { MetadataRoute } from 'next';

  export default function robots(): MetadataRoute.Robots {
    const disallowList = ['/admin/', '/ats/', '/api/', '/escobar/'];

    return {
      rules: [
        {
          userAgent: '*',
          allow: '/',
          disallow: disallowList,
        },
        {
          userAgent: [
            'GPTBot',
            'ChatGPT-User',
            'ClaudeBot',
            'Claude-Web',
            'PerplexityBot',
            'CCBot',
            'Google-Extended',
            'Applebot-Extended',
            'Bytespider',
          ],
          allow: ['/', '/en/', '/es/', '/llms.txt'],
          disallow: disallowList,
        },
      ],
      sitemap: 'https://www.dibrand.co/sitemap.xml',
    };
  }
  ```

---

### Hallazgo SEO-05: Contenido crítico y enlaces internos ausentes en el HTML inicial (SSR)
- **Ruta afectada:** `components/home/SelectedWork.tsx` (Líneas 43-59), `components/home/TestimonialsSection.tsx` (Líneas 42-44)
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  1. En `SelectedWork.tsx` (carrusel de casos destacados en la página principal):
  ```typescript
  if (!isMounted) {
    return (
      <section className="bg-white py-24 md:py-32">
        {/* Renderiza Skeletons con animate-pulse */}
      </section>
    );
  }
  ```
  En el renderizado inicial del servidor (SSR) —que es el documento HTML que descargan los rastreadores web— `isMounted` es `false`. Por tanto, los bots reciben únicamente contenedores grises vacíos. **Ninguno de los 8 casos de estudio, ni sus títulos, ni sus descripciones, ni sus enlaces `<Link href="/success-stories/[slug]">` están presentes en el DOM inicial**.
  2. En `TestimonialsSection.tsx`:
  ```typescript
  if (!testimonials || testimonials.length === 0) return null;
  if (!mounted) return null;
  ```
  La sección completa de testimonios retorna `null` durante el SSR. Toda la prueba social y citas de clientes quedan ocultas para los motores de búsqueda.

- **Solución técnica propuesta:**  
  Renderizar el contenido semántico en el servidor dentro de un marcado accesible (`<noscript>` o contenedor semántico base) y activar el carrusel de Swiper/Framer Motion progresivamente al montar en cliente sin destruir el HTML previo:
  ```tsx
  // Renderizar una grilla HTML semántica por defecto en el SSR que Swiper reemplaza o inicializa al montar
  return (
    <section className="bg-white py-12 md:py-16">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="carousel-wrapper">
          {/* Si no está montado, renderizar la grilla semántica visible para bots */}
          {!isMounted ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {cases.slice(0, 3).map((c) => (
                <article key={c.id} className="border border-zinc-100 rounded-2xl p-6">
                  <Link href={`/${lang}/success-stories/${c.slug}`}>
                    <h3 className="font-bold text-xl">{c.title}</h3>
                    <p className="text-zinc-500 mt-2">{c.summary}</p>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <Swiper {...swiperConfig}>
              {/* Slides interactivos */}
            </Swiper>
          )}
        </div>
      </div>
    </section>
  );
  ```

---

### Hallazgo SEO-06: Páginas públicas sin metadatos configurados
- **Ruta afectada:**  
  - `app/[lang]/success-stories/page.tsx`
  - `app/[lang]/contact/page.tsx`
  - `app/[lang]/join-us/spontaneous/page.tsx`
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  Ninguna de estas tres páginas exporta el objeto `metadata` ni la función `generateMetadata`. Por defecto, heredan el título y la descripción genérica de la página principal configurada en `app/[lang]/layout.tsx` ("*Dibrand | Desarrollo de Software y Staff Augmentation*"). Esto provoca canibalización de títulos e impide que páginas de conversión como el formulario de contacto o el listado de casos tengan un snippet representativo en las SERPs.
- **Solución técnica propuesta:**  
  Exportar `generateMetadata` en cada una de estas páginas definiendo títulos en *Sentence case*, descripciones precisas y sus respectivas URLs canónicas y de alternancia.

---

### Hallazgo SEO-07: Inconsistencias en la jerarquía semántica de encabezados (`h1`, `h2`, `h3`)
- **Ruta afectada:**  
  - `app/[lang]/join-us/page.tsx` / `components/staff-augmentation/JoinOurTeam.tsx` (Líneas 218 y 275)
  - `components/about/AiNativeCulture.tsx` (Líneas 30 y 39-43)
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  1. En la página de empleo `/join-us`, el componente principal `JoinOurTeam.tsx` no contiene ningún elemento `<h1>` ni `<h2>`. Inicia directamente su jerarquía visual en `<h3>` (línea 218 para vacantes y línea 275 para "¿No encontraste el rol?"). En consecuencia, la página carece de un `<h1>` que defina el tema principal.
  2. En `AiNativeCulture.tsx`, la estructura salta de `<h2>` (línea 30) directamente a `<h4>` (líneas 39 y 43, títulos de *Precision* y *Velocity*), violando la progresión de niveles de encabezado recomendada por las pautas W3C / WCAG y los evaluadores de calidad de búsqueda.
- **Solución técnica propuesta:**  
  1. En `app/[lang]/join-us/page.tsx`, incorporar un bloque de encabezado con `<h1>` accesible que defina la página (ej. "Carreras de ingeniería de software en Dibrand").
  2. En `AiNativeCulture.tsx`, reemplazar las etiquetas `<h4>` por `<h3>` estilizadas con Tailwind.

---

### Hallazgo SEO-08: Uso de etiquetas `<img>` nativas y textos alternativos (`alt`) estáticos o en mayúsculas
- **Ruta afectada:**  
  - `components/home/TrustedBySection.tsx` (Línea 50)
  - `components/staff-augmentation/JoinOurTeam.tsx` (Línea 198)
  - `components/jobs/JobDetailHeader.tsx` (Línea 41)
  - `components/software-development/SoftwareDevHero.tsx` (Línea 21)
  - `components/home/HeroSection.tsx` (Línea 29)
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  1. En `TrustedBySection.tsx`, los logotipos de clientes se cargan con `<img src={brand.logo_url} alt={brand.name} />` en lugar de `next/image`. Esto priva al sitio de compresión automática a formato WebP/AVIF y dimensionamiento adaptativo, afectando métricas de *Largest Contentful Paint* (LCP).
  2. En `SoftwareDevHero.tsx`, la imagen de fondo tiene `alt="INGENIERÍA DE SOFTWARE DE CLASE MUNDIAL"`. El texto está en mayúsculas fijas y en español, presentándose igual en la versión en inglés `/en/software-development`.
  3. En `HeroSection.tsx`, la imagen principal de la oficina tiene un `alt` fijo en español ("Equipo de Dibrand trabajando en oficinas modernas") para ambos idiomas.
- **Solución técnica propuesta:**  
  Migrar a `<Image />` de `next/image` y pasar el texto alternativo desde los diccionarios (`dict`) respetando el idioma del contexto y usando redacción en *Sentence case*.

---

### Hallazgo SEO-09: Enlaces internos mediante etiquetas `<a>` en lugar de `next/link` en el pie de página
- **Ruta afectada:** `components/layout/Footer.tsx` (Líneas 50, 53, 56, 62, 65, 71, 106, 109)
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  Todos los enlaces de navegación del Footer hacia las páginas de servicio, casos y páginas legales utilizan la etiqueta HTML nativa `<a href="...">` en lugar del componente `<Link>` de Next.js. Esto provoca recargas completas de documento (*hard reload*) al navegar desde el pie de página, impidiendo la precarga automática (*prefetching*) de rutas e incrementando los tiempos de interacción del usuario.
- **Solución técnica propuesta:**  
  Reemplazar los elementos `<a>` por `import Link from 'next/link'` asegurando transiciones instantáneas en cliente.

---

### Hallazgo SEO-10: Exposición e indexabilidad de página prototipo `/escobar`
- **Ruta afectada:** `app/escobar/layout.tsx`, `app/escobar/page.tsx`
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  Existe una ruta pública `/escobar` con el título "Municipio de Escobar - Portal oficial", diseñada como prototipo o demo. Esta ruta no está excluida en `robots.ts`, ni cuenta con `robots: 'noindex'` en sus metadatos. Al estar alojada en el dominio institucional de Dibrand, existe riesgo inminente de contaminación de índice temático y sanciones por contenido desalineado con la entidad del dominio.
- **Solución técnica propuesta:**  
  Añadir `robots: { index: false, follow: false }` en `app/escobar/layout.tsx` y añadir `/escobar/` a las directivas de desautorización en `robots.ts`.

---

### Hallazgo SEO-11: Cero almacenamiento en caché por renderizado dinámico forzado (`force-dynamic`)
- **Ruta afectada:** `app/[lang]/page.tsx` (Líneas 1-3), `app/[lang]/success-stories/[slug]/page.tsx` (Líneas 16-17)
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  La página de inicio tiene declaradas las directivas:
  ```typescript
  export const dynamic = 'force-dynamic';
  export const revalidate = 0;
  ```
  Esto obliga al servidor Next.js a ejecutar SSR y consultar Supabase en cada petición individual que recibe la portada. Para un sitio corporativo B2B, esto eleva el TTFB (*Time To First Byte*) innecesariamente.
- **Solución técnica propuesta:**  
  Reemplazar el modo dinámico forzado por ISR (*Incremental Static Regeneration*) con `revalidate = 3600` (1 hora) o revalidación bajo demanda (*On-Demand Revalidation*) mediante `revalidateTag` o `revalidatePath` cuando se creen testimonios o marcas en el panel administrativo.

---

### Hallazgo SEO-12: Conflicto y colisión de rutas en el módulo `pricing-models`
- **Ruta afectada:**  
  - `app/[lang]/pricing-models/costos-desarrollo-software-2026/page.tsx`
  - `app/[lang]/pricing-models/[slug]/page.tsx`
- **Nivel de impacto:** **BAJO**
- **Descripción del problema:**  
  Existen dos carpetas que atienden la misma ruta: una ruta estática dedicada (`costos-desarrollo-software-2026`) y un segmento dinámico `[slug]`. Además, cada una importa una versión divergente de `PricingContent.tsx`. La versión estática no define `alternates` ni `canonical`, mientras que la versión dinámica sí.
- **Solución técnica propuesta:**  
  Consolidar el manejo de la ruta exclusivamente dentro de `app/[lang]/pricing-models/[slug]/page.tsx` y eliminar la carpeta redundante `costos-desarrollo-software-2026`.

---

## 2. Auditoría GEO (Generative Engine Optimization)

La optimización para motores de respuesta generativa (GEO) evalúa la capacidad de las arquitecturas de IA (OpenAI SearchGPT, Google Gemini, Claude, Perplexity, Perplexity Comet) para extraer, validar y citar a Dibrand como entidad de autoridad en ingeniería y *Staff Augmentation*.

### Hallazgo GEO-01: Inexistencia del manifiesto estándar `public/llms.txt` y `public/llms-full.txt`
- **Ruta afectada:** `public/llms.txt` (Archivo ausente)
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  El estándar de la industria impulsado por la comunidad de IA ([llmstxt.org](https://llmstxt.org)) establece que los modelos de lenguaje buscan en `/llms.txt` un resumen conciso en formato Markdown estructurado que explique la naturaleza de la organización, los servicios que provee, las capacidades técnicas y los enlaces directos a su documentación y casos de estudio. El proyecto no dispone de este archivo en el directorio `public/`.
- **Solución técnica propuesta:**  
  Crear el archivo `public/llms.txt` con la especificación canónica, incluyendo una versión resumida y referencias a la documentación técnica:
  ```markdown
  # Dibrand

  > Boutique de ingeniería de software y Staff Augmentation de élite impulsada por IA para startups de alto crecimiento y empresas globales.

  ## Información Corporativa y Entidad
  - Razón social: Dibrand LLC
  - Sede legal: Sheridan, Wyoming, USA
  - Centro de desarrollo: Escobar, Buenos Aires, Argentina
  - Año de fundación: 2017
  - Especialidad: Arquitecturas escalables, IT Staff Augmentation Nearshore y flujos de trabajo con IA generativa.

  ## Servicios Principales
  - [IT Staff Augmentation](https://www.dibrand.co/en/staff-augmentation): Ingenieros senior pre-validados (Top 3% LATAM) integrados en menos de 72 horas.
  - [Desarrollo de Software](https://www.dibrand.co/en/software-development): Desarrollo end-to-end de productos digitales escalables.
  - [Software Outsourcing](https://www.dibrand.co/en/software-outsourcing): Equipos de ingeniería autónomos con entrega garantizada.
  - [Arquitectura Estratégica](https://www.dibrand.co/en/strategic-architecture): Diseño de bases técnicas resilientes y auditoría de deuda técnica.
  - [Agentes de IA y Workflows](https://www.dibrand.co/en/ai-workflows): Automatización de procesos de negocio con LLMs y agentes cognitivos.

  ## Modelos de Inversión y Comparativas
  - [Costos de Desarrollo de Software 2026](https://www.dibrand.co/es/pricing-models/costos-desarrollo-software-2026): Análisis de tarifas por hora, ROI y estructura de costos.
  - [Dibrand vs. Outsourcing Tradicional](https://www.dibrand.co/es/comparativa/dibrand-vs-outsourcing-tradicional): Comparativa entre modelo boutique senior y fábricas tradicionales.

  ## Stack Tecnológico Principal
  - Frontend: React, Next.js (App Router), TypeScript, Tailwind CSS.
  - Backend: Node.js, Python, Go.
  - Inteligencia Artificial: OpenAI, Anthropic Claude, LangChain, Hugging Face, Pinecone.
  - Cloud & DevOps: AWS, Google Cloud, Docker, Kubernetes, Supabase, PostgreSQL.

  ## Canales Oficiales y Contacto
  - Sitio web: https://www.dibrand.co
  - Contacto comercial: sales@dibrand.co
  - LinkedIn: https://www.linkedin.com/company/dibrand/
  - GitHub: https://github.com/dibrand
  ```

---

### Hallazgo GEO-02: Página `ai-index` con directiva `noindex` y aislamiento de rastreo
- **Ruta afectada:** `app/[lang]/ai-index/page.tsx` (Línea 7)
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  La página `ai-index` fue construida con el objetivo explícito de ser un resumen ejecutivo para rastreadores de IA. Sin embargo, en la línea 7 declara:
  ```typescript
  export const metadata = {
    title: 'Dibrand AI Executive Summary',
    description: 'Technical summary of Dibrand services and expertise for AI crawlers and search engines.',
    robots: 'noindex, follow' // We want AI to read it but maybe not show in results
  };
  ```
  Los motores de búsqueda generativos (como Microsoft Bing/Copilot y Google Search) descartan del índice de entrenamiento y de recuperación RAG las páginas con la directiva `noindex`. Además, la página está completamente aislada (no tiene enlaces entrantes desde el Navbar ni desde el Footer).
- **Solución técnica propuesta:**  
  1. Cambiar la directiva de robots a `robots: 'index, follow'` o sustituir esta página por el archivo plano accesible `public/llms.txt`.
  2. Enlazar el recurso en el `Footer.tsx` bajo la categoría técnica o en `robots.txt`.

---

### Hallazgo GEO-03: Fragmentación de entidad y ausencia de identificadores persistentes (`@id`) en Schema.org
- **Ruta afectada:** `app/[lang]/layout.tsx` (Líneas 60-103), `app/[lang]/staff-augmentation/page.tsx` (Líneas 61-84), `app/[lang]/software-outsourcing/page.tsx` (Líneas 52-75)
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  Para que los motores de IA comprendan las relaciones semánticas entre una organización y sus servicios, Schema.org requiere el uso de URIs `@id` persistentes.
  - En `layout.tsx` se define una entidad `ProfessionalService` sin `@id` (debería ser `"@id": "https://www.dibrand.co/#organization"`).
  - En las páginas de servicio (`staff-augmentation`, `software-outsourcing`), el proveedor se declara como un objeto anónimo nuevo: `"provider": { "@type": "Organization", "name": "Dibrand", "url": "https://dibrand.co" }` (obsérvese además la omisión del subdominio `www.`).
  - Los extractores de grafos de conocimiento interpretan esto como entidades disjuntas en lugar de un único nodo con múltiples ofertas de catálogo.
  - Adicionalmente, la propiedad `description` de `layout.tsx` está fijada en español en el layout global para ambos idiomas.
- **Solución técnica propuesta:**  
  Implementar una arquitectura de grafos de entidad unificada:
  ```json
  // En layout.tsx
  {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://www.dibrand.co/#organization",
    "name": "Dibrand",
    "url": "https://www.dibrand.co/",
    "logo": "https://www.dibrand.co/logo_dibrand.png",
    ...
  }

  // En páginas de servicios (app/[lang]/staff-augmentation/page.tsx)
  {
    "@context": "https://schema.org",
    "@type": "Service",
    "serviceType": "IT Staff Augmentation",
    "provider": {
      "@id": "https://www.dibrand.co/#organization"
    },
    ...
  }
  ```

---

### Hallazgo GEO-04: Referencia a logotipo inexistente (Error 404) en datos estructurados
- **Ruta afectada:** `app/[lang]/pricing-models/[slug]/PricingContent.tsx` (Línea 90)
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  En el esquema `TechArticle`, la propiedad `publisher.logo` referencia la URL:
  `"https://dibrand.co/logo.png"`.  
  Al inspeccionar el directorio `public/`, no existe ningún archivo denominado `logo.png` (los archivos existentes son `logo_dibrand.png` y `logo_dibrand.svg`). Cuando los bots de IA o el validador de Rich Results de Google intentan descargar la imagen de la entidad, obtienen un error HTTP 404.
- **Solución técnica propuesta:**  
  Corregir la referencia para apuntar a `"https://www.dibrand.co/logo_dibrand.png"`.

---

## 3. Auditoría AEO (Answer Engine Optimization)

La optimización para motores de respuesta (AEO) se enfoca en la capacidad del sitio para proveer respuestas directas y concisas que los motores conversacionales y módulos de búsqueda interactiva (Google AI Overviews, Perplexity AI, ChatGPT Search) puedan citar y presentar en resúmenes directos.

### Hallazgo AEO-01: Uso de tipo Schema.org inválido (`@type: "CaseStudy"`) en casos de éxito
- **Ruta afectada:** `app/[lang]/success-stories/[slug]/page.tsx` (Líneas 209-223)
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  En el detalle de casos de estudio, el bloque JSON-LD genera:
  ```json
  {
    "@context": "https://schema.org",
    "@type": "CaseStudy",
    "name": title,
    "description": summary,
    "about": resolvedTags.join(', '),
    "client": caseStudy.client_name,
    "techStack": resolvedTags
  }
  ```
  El tipo `"CaseStudy"` **no existe en el vocabulario oficial de Schema.org**. Los validadores de datos estructurados de Google y los parsers de motores generativos marcan esto como un tipo no reconocido. Asimismo, `"client"` y `"techStack"` no son propiedades reconocidas a nivel raíz. Como consecuencia, las métricas y aprendizajes del caso de éxito no pueden ser procesados ni citados como entidad válida en búsquedas de IA.
- **Solución técnica propuesta:**  
  Migrar a `@type: "Article"` o `@type: "TechArticle"` con propiedades estándar:
  ```json
  {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": title,
    "description": summary,
    "image": heroImage,
    "author": {
      "@type": "Organization",
      "@id": "https://www.dibrand.co/#organization"
    },
    "publisher": {
      "@type": "Organization",
      "@id": "https://www.dibrand.co/#organization"
    },
    "about": [
      { "@type": "Thing", "name": industryDisplay },
      ...resolvedTags.map(t => ({ "@type": "Thing", "name": t }))
    ]
  }
  ```

---

### Hallazgo AEO-02: Ausencia generalizada de bloques FAQ y esquemas `FAQPage` en landings comerciales
- **Ruta afectada:**  
  - `app/[lang]/staff-augmentation/page.tsx`
  - `app/[lang]/software-development/page.tsx`
  - `app/[lang]/software-outsourcing/page.tsx`
  - `app/[lang]/strategic-architecture/page.tsx`
  - `app/[lang]/ai-workflows/page.tsx`
- **Nivel de impacto:** **ALTO**
- **Descripción del problema:**  
  Los motores de respuesta directa (Answer Engines) dependen en gran medida de secciones de preguntas formuladas en lenguaje natural seguidas de una respuesta concreta de entre 40 y 60 palabras, respaldadas por el esquema `FAQPage`.
  Actualmente, únicamente la página de *Pricing* cuenta con un componente interactivo de FAQ con marcado Schema.org. Ninguna de las 5 landings comerciales de servicio cuenta con sección de preguntas frecuentes ni con marcado `FAQPage`, impidiendo su inclusión en los bloques desplegables de preguntas frecuentes y resúmenes de IA.
- **Solución técnica propuesta:**  
  Diseñar e integrar en cada página de servicio un componente de preguntas frecuentes técnicas (ej. "¿Cuánto tiempo toma integrar un desarrollador senior a mi equipo?", "¿Quién es el propietario de la propiedad intelectual del código desarrollado?"), acompañado de su correspondiente esquema JSON-LD `FAQPage`.

---

### Hallazgo AEO-03: Esquema `HowTo` ausente en el 83% de los servicios especializados
- **Ruta afectada:** `app/[lang]/servicios/[slug]/page.tsx` (Líneas 85-103)
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  En `app/[lang]/servicios/[slug]/page.tsx`, la inyección del esquema estructurado `HowTo` está condicionada de manera exclusiva al servicio de MVP:
  ```typescript
  {slug === 'desarrollo-mvp-startups-escalables' && (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org/",
          "@type": "HowTo",
          ...
        })
      }}
    />
  )}
  ```
  Sin embargo, los otros 5 servicios definidos en `lib/services-hub.ts` (`it-staff-augmentation-ingenieria`, `staff-augmentation-ingenieria`, `desarrollo-software-ia`, `agentes-ia-automatizacion-cognitiva` y `estrategia-producto-descubrimiento-tecnico`) contienen procesos técnicos estructurados de 4 pasos (`technicalProcess`). Estos 5 servicios quedan desprovistos del esquema `HowTo`, perdiendo la posibilidad de ser indexados como guías procedimentales en motores de respuestas directas.
- **Solución técnica propuesta:**  
  Generalizar la generación del esquema `HowTo` para todos los servicios que tengan definido el arreglo `technicalProcess`, adaptando el nombre de acuerdo al idioma del usuario.

---

### Hallazgo AEO-04: Esquema de ofertas de empleo (`JobPosting`) incompleto
- **Ruta afectada:** `app/[lang]/join-us/[slug]/page.tsx` (Líneas 162-184)
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  El esquema `JobPosting` define título, descripción, fecha de publicación y organización, pero omite la propiedad **`validThrough`** (fecha de expiración de la oferta). Las directrices oficiales de Google Search Central para empleo establecen `validThrough` como un requisito fundamental. Su omisión genera advertencias en Google Search Console y provoca que los motores de IA consideren la vacante potencialmente obsoleta.
- **Solución técnica propuesta:**  
  Calcular dinámicamente o recuperar de la base de datos la fecha de vigencia:
  ```typescript
  // Establecer fecha de expiración estándar (ej. 90 días posteriores a la publicación si no está definida)
  const datePosted = new Date(job.created_at);
  const validThroughDate = new Date(datePosted.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString();

  const jobPostingSchema = {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    "title": jobTitle,
    "datePosted": job.created_at,
    "validThrough": validThroughDate,
    ...
  };
  ```

---

### Hallazgo AEO-05: Estructura de la comparativa no optimizada para extracción en un solo párrafo
- **Ruta afectada:** `app/[lang]/comparativa/dibrand-vs-outsourcing-tradicional/page.tsx` (Líneas 33-48, Líneas 99-150)
- **Nivel de impacto:** **MEDIO**
- **Descripción del problema:**  
  1. En el JSON-LD de la comparativa, la entidad `ItemList` solamente incluye 2 elementos de los 5 que contiene la tabla real.
  2. La página no incluye un bloque de respuesta directa tipo definición (*snippet bait*) de 40 a 50 palabras que resuma la diferencia fundamental entre el modelo boutique de Dibrand y una fábrica de software tradicional. Los motores conversacionales requieren este párrafo conciso inmediatamente posterior al `<h1>` para seleccionarlo como respuesta textual destacada.
- **Solución técnica propuesta:**  
  1. Completar los 5 elementos de la comparativa en el esquema JSON-LD.
  2. Agregar un párrafo resumen en formato respuesta directa con la clase `.summary-text` y envolver los términos en una lista de definiciones semántica (`<dl>`, `<dt>`, `<dd>`).

---

## Matriz Resumen de Hallazgos y Prioridades de Corrección

| ID | Área | Hallazgo | Archivo Afectado | Impacto |
|---|---|---|---|---|
| **SEO-01** | SEO Técnico | Canónicos globales apuntando a la home (Auto-desindexación) | `app/[lang]/layout.tsx` | **ALTO** |
| **SEO-02** | SEO Técnico | Alternados de idioma (hreflang) estáticos y switcher sin enlaces | `app/[lang]/layout.tsx`, `Navbar.tsx` | **ALTO** |
| **SEO-03** | SEO Técnico | Rutas ausentes, raíz 307 y lastModified dinámico en sitemap | `app/sitemap.ts` | **ALTO** |
| **SEO-04** | SEO Técnico | Robots.txt no protege `/ats/` y regla de IA anula desautorización | `app/robots.ts` | **ALTO** |
| **SEO-05** | SEO Técnico | Casos destacados y testimonios ocultos en SSR por `isMounted` | `SelectedWork.tsx`, `TestimonialsSection.tsx` | **ALTO** |
| **GEO-01** | GEO | Inexistencia del archivo canónico `public/llms.txt` | `public/llms.txt` | **ALTO** |
| **GEO-02** | GEO | Directiva `noindex` en página estratégica `ai-index` | `app/[lang]/ai-index/page.tsx` | **ALTO** |
| **GEO-03** | GEO | Entidades de Schema.org fragmentadas sin `@id` unificado | `layout.tsx`, páginas de servicio | **ALTO** |
| **AEO-01** | AEO | Uso de tipo inexistente `@type: "CaseStudy"` en Schema | `app/[lang]/success-stories/[slug]/page.tsx` | **ALTO** |
| **AEO-02** | AEO | Ausencia de bloques de preguntas y `FAQPage` en landings | Múltiples páginas de servicio | **ALTO** |
| **SEO-06** | SEO Técnico | Páginas públicas sin metadatos declarados | `success-stories`, `contact`, `spontaneous` | **MEDIO** |
| **SEO-07** | SEO Técnico | Jerarquía de encabezados rota (Falta de `h1`/`h2` en `/join-us`) | `JoinOurTeam.tsx`, `AiNativeCulture.tsx` | **MEDIO** |
| **SEO-08** | SEO Técnico | Uso de `<img>` nativo y textos `alt` estáticos o en mayúsculas | `TrustedBySection.tsx`, heroes de servicio | **MEDIO** |
| **SEO-09** | SEO Técnico | Enlaces en Footer con `<a>` plano en vez de `<Link>` | `components/layout/Footer.tsx` | **MEDIO** |
| **SEO-10** | SEO Técnico | Landing prototipo `/escobar` expuesta e indexable | `app/escobar/layout.tsx`, `page.tsx` | **MEDIO** |
| **SEO-11** | SEO Técnico | `force-dynamic` en portada degrada TTFB y caché | `app/[lang]/page.tsx` | **MEDIO** |
| **GEO-04** | GEO | URL de logotipo inexistente (404) en datos estructurados | `PricingContent.tsx` | **MEDIO** |
| **AEO-03** | AEO | Marcado `HowTo` limitado solo a 1 de 6 servicios del hub | `app/[lang]/servicios/[slug]/page.tsx` | **MEDIO** |
| **AEO-04** | AEO | Falta de propiedad `validThrough` en `JobPosting` | `app/[lang]/join-us/[slug]/page.tsx` | **MEDIO** |
| **AEO-05** | AEO | Comparativa sin párrafo de respuesta concisa ni lista completa | `comparativa/page.tsx` | **MEDIO** |
| **SEO-12** | SEO Técnico | Colisión de rutas duplicadas en módulo `pricing-models` | `app/[lang]/pricing-models/` | **BAJO** |

---

## Plan de Remediación Propuesto (Fases de Ejecución)

En concordancia con el protocolo de trabajo y la directiva estricta de no modificar el código de producción sin previa aprobación, se propone la siguiente secuencia de implementación:

1. **Fase 1: Corrección Crítica de Indexabilidad y Enrutamiento (Impacto Alto Inmediato)**
   - Corregir `app/[lang]/layout.tsx` para eliminar la sobreescritura del canónico raíz.
   - Implementar `generateMetadata` dinámico con canónicos y alternados propios en todas las rutas de `app/[lang]/`.
   - Reestructurar `app/sitemap.ts` incorporando todas las rutas públicas faltantes y eliminando la raíz 307.
   - Ajustar `app/robots.ts` para proteger `/ats/`, `/api/` y `/escobar/`.

2. **Fase 2: Optimización para Motores Generativos (GEO) y Manifiesto de IA**
   - Crear el archivo `public/llms.txt` con la especificación canónica y enlaces limpios a la documentación.
   - Corregir `app/[lang]/ai-index/page.tsx` eliminando el `noindex`.
   - Estandarizar la entidad de Dibrand con un `@id: "https://www.dibrand.co/#organization"` conectado en todos los esquemas JSON-LD.

3. **Fase 3: Optimización para Respuestas Directas (AEO) y Datos Estructurados**
   - Reemplazar `@type: "CaseStudy"` por `@type: "TechArticle"` o `"Article"` en los casos de éxito.
   - Añadir la propiedad `validThrough` al esquema `JobPosting`.
   - Generalizar el esquema `HowTo` a los 6 servicios en `servicios/[slug]`.
   - Incorporar bloques de FAQ y esquemas `FAQPage` en las landings comerciales de servicio.

4. **Fase 4: Core Web Vitals, Accesibilidad y SSR de Contenido Oculto**
   - Reemplazar los skeletons client-only de `SelectedWork.tsx` y `TestimonialsSection.tsx` por marcado semántico base SSR.
   - Reemplazar etiquetas `<a>` en el Footer por componentes `<Link>` de Next.js.
   - Migrar `<img>` nativos en `TrustedBySection` y stacks a `next/image`.
   - Subsanar los saltos de jerarquía de encabezados (`h1`, `h2`, `h3`) en `/join-us` y `/about`.

---
*Reporte generado de forma autónoma tras la inspección exhaustiva del código fuente del proyecto Dibrand.*

/**
 * Composable de SEO padronizado por página (title, description, canonical, Open Graph e Twitter Cards).
 */

export interface PageSeoInput {
  title: string;
  description: string;
  path: string;
  ogTitle?: string;
  ogDescription?: string;
}

export function usePageSeo(input: PageSeoInput): void {
  const config = useRuntimeConfig();
  const siteUrl = String(config.public.siteUrl || '').replace(/\/+$/, '');
  const normalizedPath = input.path === '/' ? '/' : `/${input.path.replace(/^\/+|\/+$/g, '')}/`;
  const canonicalUrl = `${siteUrl}${normalizedPath}`;
  const ogImage = `${siteUrl}/imagens/mario-ferreira.jpg`;

  useHead({
    link: [{ rel: 'canonical', href: canonicalUrl }],
  });

  useSeoMeta({
    title: input.title,
    description: input.description,
    ogTitle: input.ogTitle ?? input.title,
    ogDescription: input.ogDescription ?? input.description,
    ogUrl: canonicalUrl,
    ogImage,
    twitterCard: 'summary_large_image',
    twitterTitle: input.ogTitle ?? input.title,
    twitterDescription: input.ogDescription ?? input.description,
    twitterImage: ogImage,
  });
}

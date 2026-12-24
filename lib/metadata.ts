import { Metadata } from 'next';

export const siteConfig = {
  name: 'WarmPawz',
  description: 'Warmpawz is a trusted platform connecting pet parents with verified pet care services including grooming, veterinary care, training, boarding, and pet wellness across India.',
  url: 'https://warmpawz.com',
  ogImage: 'https://warmpawz.com/og-image.png',
  links: {
    twitter: 'https://twitter.com/warmpawz',
    facebook: 'https://facebook.com/warmpawz',
    linkedin: 'https://www.linkedin.com/company/warmpawz',
  },
};

export function toAbsoluteUrl(value?: string): string {
  if (!value) return siteConfig.ogImage;
  if (/^https?:\/\//i.test(value)) return value;
  return `${siteConfig.url}${value.startsWith('/') ? value : `/${value}`}`;
}

export function generateMetadata({
  title,
  description,
  image,
  url,
  canonicalUrl,
  type = 'website',
  publishedTime,
  modifiedTime,
  author,
  keywords,
  ogTitle,
  ogDescription,
  twitterCard = 'summary_large_image',
  noIndex = false,
  noFollow = false,
  customMetaTags,
}: {
  title: string;
  description: string;
  image?: string;
  url?: string;
  canonicalUrl?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  keywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  noIndex?: boolean;
  noFollow?: boolean;
  customMetaTags?: { name?: string; property?: string; content: string }[];
}): Metadata {
  const fullTitle = title.includes('WarmPawz') ? title : `${title} | WarmPawz`;
  const fullUrl = canonicalUrl ? toAbsoluteUrl(canonicalUrl) : (url ? toAbsoluteUrl(url) : siteConfig.url);
  const ogImage = toAbsoluteUrl(image);

  const other: Record<string, string> = {};
  (customMetaTags || []).forEach((tag) => {
    const key = tag.name || tag.property;
    if (key && tag.content) other[key] = tag.content;
  });

  return {
    title: fullTitle,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    robots: { index: !noIndex, follow: !noFollow },
    openGraph: {
      type,
      locale: 'en_IN',
      url: fullUrl,
      title: ogTitle || fullTitle,
      description: ogDescription || description,
      siteName: siteConfig.name,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
      ...(type === 'article' && {
        ...(publishedTime ? { publishedTime } : {}),
        ...(modifiedTime ? { modifiedTime } : {}),
        ...(author ? { authors: [author] } : {}),
        ...(keywords && keywords.length > 0 ? { tags: keywords } : {}),
      }),
    },
    twitter: {
      card: twitterCard,
      title: ogTitle || fullTitle,
      description: ogDescription || description,
      images: [ogImage],
      creator: '@warmpawz',
    },
    alternates: { canonical: fullUrl },
    ...(Object.keys(other).length > 0 ? { other } : {}),
  };
}

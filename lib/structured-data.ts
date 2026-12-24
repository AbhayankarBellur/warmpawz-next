import { siteConfig, toAbsoluteUrl } from './metadata';

export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/logo.png`,
    description: siteConfig.description,
    sameAs: [
      siteConfig.links.twitter,
      siteConfig.links.facebook,
      siteConfig.links.linkedin,
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      availableLanguage: ['English', 'Hindi'],
    },
  };
}

export function generateWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
  };
}

export function generateArticleSchema({
  title,
  description,
  image,
  datePublished,
  dateModified,
  author,
  url,
  keywords,
  articleSection,
  schemaType = 'Article',
  wordCount,
}: {
  title: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified?: string;
  author: string;
  url: string;
  keywords?: string[];
  articleSection?: string;
  schemaType?: 'Article' | 'BlogPosting' | 'NewsArticle';
  wordCount?: number;
}) {
  const fullUrl = toAbsoluteUrl(url);
  return {
    '@context': 'https://schema.org',
    '@type': schemaType,
    headline: title,
    description,
    image: toAbsoluteUrl(image),
    datePublished,
    dateModified: dateModified || datePublished,
    ...(keywords && keywords.length > 0 ? { keywords: keywords.join(', ') } : {}),
    ...(articleSection ? { articleSection } : {}),
    ...(wordCount ? { wordCount } : {}),
    author: { '@type': 'Organization', name: author },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      logo: { '@type': 'ImageObject', url: `${siteConfig.url}/logo.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': fullUrl },
  };
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(item.url),
    })),
  };
}

export function generateFAQSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

export function generateServiceSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    provider: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
    serviceType: 'Pet Care Services',
    areaServed: { '@type': 'Country', name: 'India' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Pet Care Services',
      itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Pet Adoption' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Veterinary Care' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Pet Grooming' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Pet Training' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Pet Boarding' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Pet Nutrition' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Pet Behaviour Consultation' } },
      ],
    },
  };
}

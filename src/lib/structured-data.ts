export type Segment = string | { strong: string } | { link: string; href: string };

export interface Question {
  question: string;
  answer: Segment[];
}

export function plainText(segments: Segment[]): string {
  return segments
    .map((segment) => typeof segment === 'string' ? segment : 'strong' in segment ? segment.strong : segment.link)
    .join('');
}

export function faqPage(questions: Question[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: plainText(answer) },
    })),
  };
}

export interface Business {
  name: string;
  image: string;
  url: string;
  telephone: string;
  email: string;
  street: string;
  locality: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  days: string[];
  opens: string;
  closes: string;
  offers: string[];
}

export function localBusiness(business: Business) {
  const { name, image, url, telephone, email, street, locality, postalCode, latitude, longitude, days, opens, closes, offers } = business;
  return {
    '@context': 'https://schema.org',
    '@type': 'Physiotherapy',
    name, image, url, telephone, email,
    address: { '@type': 'PostalAddress', streetAddress: street, addressLocality: locality, postalCode, addressCountry: 'DE' },
    geo: { '@type': 'GeoCoordinates', latitude, longitude },
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes },
    priceRange: '$$',
    sameAs: [],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Therapieangebote',
      itemListElement: offers.map((offer) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: offer } })),
    },
  };
}

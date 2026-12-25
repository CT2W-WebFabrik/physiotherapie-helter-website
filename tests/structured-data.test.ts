import assert from 'node:assert/strict';
import { test } from 'node:test';
import { faqPage, localBusiness, plainText } from '../src/lib/structured-data.ts';

test('plain text drops markup and keeps the words', () => {
  assert.equal(plainText(['a ', { strong: 'b' }, ' c ', { link: 'd', href: 'tel:1' }, '.']), 'a b c d.');
});

test('faq page lists each question with its plain answer', () => {
  assert.deepEqual(faqPage([{ question: 'Q?', answer: ['A ', { strong: 'B' }] }]), {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [{ '@type': 'Question', name: 'Q?', acceptedAnswer: { '@type': 'Answer', text: 'A B' } }],
  });
});

test('business listing names address, contact and offers', () => {
  assert.deepEqual(localBusiness({
    name: 'N', image: 'i', url: 'u', telephone: 't', email: 'e',
    street: 's', locality: 'l', postalCode: 'p', offers: ['A'],
    latitude: 1, longitude: 2, days: ['Monday'], opens: '01:00', closes: '02:00',
  }), {
    '@context': 'https://schema.org',
    '@type': 'Physiotherapy',
    name: 'N', image: 'i', url: 'u', telephone: 't', email: 'e',
    address: { '@type': 'PostalAddress', streetAddress: 's', addressLocality: 'l', postalCode: 'p', addressCountry: 'DE' },
    geo: { '@type': 'GeoCoordinates', latitude: 1, longitude: 2 },
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday'], opens: '01:00', closes: '02:00' },
    priceRange: '$$',
    sameAs: [],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Therapieangebote', itemListElement: [{ '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'A' } }] },
  });
});

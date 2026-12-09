// seo.mjs — structured data (JSON-LD) for the site.
//
// WHAT THIS IS
// Search engines read normal page text, but they read *structured data* with far
// more confidence, because it is unambiguous. Marking up "Tsamaya is a free iOS
// navigation app made by a South African company" in JSON-LD is the difference
// between Google inferring that and Google knowing it. It is also what makes
// FAQ answers eligible to appear directly in results.
//
// The site previously had none at all — zero JSON-LD blocks across every page.
//
// HOW IT WORKS
// Everything goes into one `@graph` per page: the site-wide nodes (the company,
// the website, the app) plus whatever that specific page adds (an FAQ list, a
// breadcrumb trail). Nodes reference each other by @id, which is how you tell a
// crawler "the publisher of this website is that organisation" rather than
// repeating the organisation's details on every node.
//
// Validate changes at https://validator.schema.org/ or in Search Console's
// Rich Results Test before shipping.

import { site, stats, baseUrl, canonicalFor } from '../site.config.mjs';
import { FEATURES, SUMMARY } from './facts.mjs';
import { FLIGHT_APPS } from './flight.mjs';

// The product topic pages (src/pages/*, built with src/topic.mjs) are about the
// app, so they carry the app node like the other product pages do.
const TOPIC_PAGES = ['why-tsamaya.html', 'features.html', 'closures-and-protests.html', 'speed-cameras.html', 'hijacking-hotspots.html', 'carplay-android-auto.html', 'live-trip-sharing.html', 'night-driving-gauteng.html', 'night-driving-cape-town.html', 'night-driving-durban.html', 'road-trips.html', 'airports.html', 'compare-waze.html', 'compare-google-maps.html', 'compare-apple-maps.html', 'faq.html'];

// Stable @id anchors. The trailing fragment is conventional and lets other nodes
// point at these without duplicating them.
export const ID = {
  org: `${baseUrl}/#organisation`,
  website: `${baseUrl}/#website`,
  app: `${baseUrl}/#app`,
};

// The company behind the app.
function organisation() {
  return {
    '@type': 'Organization',
    '@id': ID.org,
    name: 'Tsamaya',
    legalName: 'Tsamaya (Pty) Ltd',
    // "Tsamaya" is a Sesotho and Setswana word that other products and campaigns
    // also use; this says which one this is.
    disambiguatingDescription: 'The company behind Tsamaya, a lower-risk navigation app for drivers in South Africa, based in Johannesburg.',
    url: `${baseUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/img/icon.png`,
      width: 512,
      height: 512,
    },
    email: site.contactEmail,
    slogan: site.tagline,
    // Profiles that are verifiably this company. They are how a search engine or
    // an assistant tells this Tsamaya apart from the others (a government transport
    // programme and a street in Mamelodi share the name).
    sameAs: site.profiles,
    description: site.description,
    foundingLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Johannesburg',
        addressCountry: 'ZA',
      },
    },
    areaServed: stats.metros.map((m) => ({
      '@type': 'City',
      name: m.name,
      address: { '@type': 'PostalAddress', addressCountry: 'ZA' },
    })),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: site.contactEmail,
      areaServed: 'ZA',
      availableLanguage: ['en'],
    },
  };
}

function website() {
  return {
    '@type': 'WebSite',
    '@id': ID.website,
    url: `${baseUrl}/`,
    name: site.name,
    description: site.description,
    publisher: { '@id': ID.org },
    inLanguage: 'en-ZA',
  };
}

// The product itself. Google's app rich result also needs a real rating or review,
// which the app does not have on the web, so this node states facts and earns no
// star snippet. Never add a rating to get one.
function application() {
  return {
    '@type': 'MobileApplication',
    '@id': ID.app,
    name: site.name,
    alternateName: 'Tsamaya. Go well.',
    url: `${baseUrl}/`,
    // Free text, but these are the values Google's own docs use.
    applicationCategory: 'TravelApplication',
    applicationSubCategory: 'Navigation',
    // Both platforms, because every page of this site says both. Declaring iOS
    // only told crawlers the opposite of the page text and made the app node
    // ineligible for Android-intent results. iOS 16.4 is the floor from 1.7.0
    // (build 27) on, and the App Store release (1.12.0) needs it
    // (Kyle, 2026-09-28; 1.6.0 still ran on 15.1). Android 7.0 is API 24, the
    // Play bundle's minimum.
    operatingSystem: 'iOS 16.4 or later, Android 7.0 or later',
    // The long summary, not the one-line meta description: this node is what an
    // assistant reads when asked what the app does.
    description: SUMMARY,
    publisher: { '@id': ID.org },
    author: { '@id': ID.org },
    inLanguage: 'en-ZA',
    // How people search for it (Why Tsamaya, 2026-10-28). Plain words, no
    // "first" or "only" (facts.mjs STANDOUT says why).
    keywords: 'risk-aware navigation, South African navigation app, avoid high-crime areas, lower-risk routes, hijacking hotspots, CarPlay, Android Auto, SOS, live trip sharing',
    countryOfOrigin: { '@type': 'Country', name: 'South Africa' },
    screenshot: `${baseUrl}/img/og.png`,
    // Where to install it: the App Store and Play listings.
    installUrl: [site.appStoreLink, site.androidPlayLink],
    sameAs: [site.appStoreLink, site.androidPlayLink],
    isAccessibleForFree: true,
    // One entry per feature, from the same list the home page shows (facts.mjs).
    featureList: FEATURES.map(([t, d]) => `${t}: ${d}`),
    // Honest: the app is genuinely free, and there is no public rating to claim.
    // Never invent an aggregateRating — fabricated review markup is a manual-action
    // penalty, and there is no version of that trade that is worth it.
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'ZAR',
      availability: 'https://schema.org/InStock',
    },
  };
}

/**
 * An FAQPage node. Google can surface these answers directly in results.
 * @param {{q: string, a: string}[]} faqs
 */
export function faqNode(faqs) {
  if (!faqs || !faqs.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/**
 * A breadcrumb trail, e.g. Home › Coverage › Johannesburg.
 * @param {{name: string, slug: string}[]} trail  ordered, root first
 */
export function breadcrumbNode(trail) {
  if (!trail || trail.length < 2) return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: canonicalFor(t.slug),
    })),
  };
}

/**
 * A WebPage node tying the page to the site and the organisation. Gives every
 * page an explicit identity rather than leaving crawlers to infer one.
 */
// What a page is about. Most pages are about the driving app. A flight app's pages
// (src/flight.mjs) are about that app, and the flight hub about the company.
function aboutOf(slug) {
  if (slug === 'flight.html') return ID.org;
  const app = FLIGHT_APPS.find((a) => [a.slug, a.privacy, a.terms, a.support].includes(slug));
  return app ? `${baseUrl}/${app.slug}#app` : ID.app;
}

function webPage(page, title, description) {
  return {
    '@type': 'WebPage',
    '@id': `${canonicalFor(page.slug)}#webpage`,
    url: canonicalFor(page.slug),
    name: title,
    description,
    isPartOf: { '@id': ID.website },
    about: { '@id': aboutOf(page.slug) },
    publisher: { '@id': ID.org },
    inLanguage: 'en-ZA',
    // The day this page's own content last changed (build.mjs), the same date as
    // its sitemap entry and the line a reader sees. Never hand-typed, and never a
    // date borrowed from something else, such as the newest changelog entry.
    ...(page.modified ? { dateModified: page.modified } : {}),
  };
}

/**
 * Build the complete JSON-LD block for a page.
 * Pages opt into extra nodes by exporting `jsonLd: [...]` (see src/pages/*.mjs).
 */
export function siteGraph(page, title, description) {
  if (!baseUrl) return '';

  const graph = [organisation(), website(), webPage(page, title, description)];

  // The app node belongs on pages that are actually about the product, not on
  // the sponsor or contact pages — repeating it everywhere dilutes rather than
  // reinforces, and gives crawlers conflicting signals about what each page is.
  const APP_PAGES = new Set(['index.html', 'get-app.html', 'how-it-works.html', 'demo.html', 'technical.html', 'coverage.html', 'driving-in-south-africa.html', ...TOPIC_PAGES]);
  if (APP_PAGES.has(page.slug)) graph.push(application());

  for (const node of page.jsonLd || []) if (node) graph.push(node);

  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  // JSON-LD sits in a <script> block, so the one character that can break out of
  // it is the "<" of a closing tag. Escaping it keeps the document well-formed
  // no matter what ends up in a description or FAQ answer.
  return `<script type="application/ld+json">${json.replace(/</g, '\\u003c')}</script>`;
}

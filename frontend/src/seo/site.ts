export const SITE_URL = 'https://legaltechsolutions.kshitizkumar.in';
export const SITE_NAME = 'Legal Tech Solutions';
export const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export interface PageSEO {
  path: string;
  label: string;
  title: string;
  description: string;
  index: boolean;
}

const informationalPages: PageSEO[] = [
  { path: '/', label: 'Home', title: 'Legal Tech Solutions | Legal Information & Startup Help in India', description: 'Explore Legal Tech Solutions for legal information in India, startup compliance, civil and personal issues, dispute resolution, and online legal queries.', index: true },
  { path: '/startup-compliance', label: 'Startup Compliance', title: 'Startup Compliance & Business Legal Help | Legal Tech Solutions', description: 'Explore startup compliance topics in India, organise your business legal questions, and find information to prepare for a professional consultation.', index: true },
  { path: '/civil-and-personal-issues', label: 'Civil and Personal Issues', title: 'Civil & Personal Legal Issues in India | Legal Tech Solutions', description: 'Explore information on property, family, and other civil and personal legal issues. Organise your questions and understand where to seek further help.', index: true },
  { path: '/dispute-resolution', label: 'Dispute Resolution', title: 'Dispute Resolution Information in India | Legal Tech Solutions', description: 'Find a starting point for questions about legal disputes, mediation, arbitration, and court processes. Explore dispute resolution information in India.', index: true },
  { path: '/legal-initiatives', label: 'Legal Initiatives', title: 'Legal Aid & Government Initiatives in India | Legal Tech Solutions', description: 'Explore legal aid and government legal initiatives in India. Find official resources and prepare questions about eligibility and accessing support.', index: true },
  { path: '/miscellaneous-concerns', label: 'Other Legal Concerns', title: 'Everyday Legal Questions & Concerns | Legal Tech Solutions', description: 'Explore everyday legal concerns, from consumer and workplace questions to online issues. Find a starting point and submit a question to Legal Tech Solutions.', index: true },
  { path: '/about', label: 'About Us', title: 'About Legal Tech Solutions | Legal Information in India', description: 'Learn about Legal Tech Solutions, an online platform for exploring legal information, startup compliance topics, and submitting legal queries in India.', index: true },
  { path: '/disclaimer', label: 'Disclaimer', title: 'Terms of Use & Disclaimer | Legal Tech Solutions', description: 'Read the terms of use and disclaimer for Legal Tech Solutions, including the informational nature of content and the limits of responses on this website.', index: true },
];

// Preserve the original login requirements; only these pages are public.
export const publicPages = informationalPages.filter(page => ['/', '/disclaimer'].includes(page.path));

export const privatePages: PageSEO[] = [
  ['/login', 'Sign In'], ['/signup', 'Create an Account'], ['/profile', 'Your Profile'],
  ['/UserQuery', 'Your Query Responses'], ['/ask-query', 'Submit a Legal Query'],
  ['/auth/google/success', 'Completing Sign In'],
].map(([path, label]) => ({ path, label, title: `${label} | ${SITE_NAME}`, description: `${label} on Legal Tech Solutions.`, index: false }));

privatePages.push(...informationalPages.filter(page => !publicPages.includes(page)).map(page => ({ ...page, index: false })));

export function pageForPath(pathname: string): PageSEO {
  const path = pathname.replace(/\/+$/, '') || '/';
  return [...publicPages, ...privatePages].find(page => page.path === path)
    ?? (path.startsWith('/auth/google/success/') ? privatePages[5] : {
      path, label: 'Page Not Found', title: `Page Not Found | ${SITE_NAME}`,
      description: 'This page could not be found. Explore legal information from the Legal Tech Solutions home page.', index: false,
    });
}

export function structuredData(page: PageSEO) {
  if (!page.index) return null;
  const websiteId = `${SITE_URL}/#website`;
  const organizationId = `${SITE_URL}/#organization`;
  const url = SITE_URL + page.path;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': organizationId, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/favicon.png` },
      { '@type': 'WebSite', '@id': websiteId, name: SITE_NAME, alternateName: ['LegalTechSolutions', 'Legal Tech Solutions India'], url: `${SITE_URL}/`, publisher: { '@id': organizationId }, inLanguage: 'en-IN' },
      { '@type': page.path === '/about' ? 'AboutPage' : 'WebPage', '@id': `${url}#webpage`, url, name: page.title, description: page.description, isPartOf: { '@id': websiteId }, inLanguage: 'en-IN', ...(page.path !== '/' ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}) },
      ...(page.path === '/' ? [] : [{ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: page.label, item: url },
      ] }]),
    ],
  };
}

export function metaTags(page: PageSEO) {
  return [
    { name: 'description', content: page.description },
    { name: 'robots', content: page.index ? INDEX_ROBOTS : 'noindex, follow' },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: 'en_IN' },
    { property: 'og:title', content: page.title },
    { property: 'og:description', content: page.description },
    { property: 'og:url', content: SITE_URL + page.path },
    { property: 'og:image', content: `${SITE_URL}/social-card.png` },
    { property: 'og:image:alt', content: 'Legal Tech Solutions — Legal information for India' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: page.title },
    { name: 'twitter:description', content: page.description },
    { name: 'twitter:image', content: `${SITE_URL}/social-card.png` },
    { name: 'twitter:image:alt', content: 'Legal Tech Solutions — Legal information for India' },
  ];
}

export function escapeHTML(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function renderHead(page: PageSEO) {
  const data = structuredData(page);
  return `<title data-seo>${escapeHTML(page.title)}</title>\n` +
    metaTags(page).map(tag => `<meta data-seo ${tag.name ? `name="${tag.name}"` : `property="${tag.property}"`} content="${escapeHTML(tag.content)}" />`).join('\n') +
    `\n<link data-seo rel="canonical" href="${escapeHTML(SITE_URL + page.path)}" />` +
    (data ? `\n<script data-seo type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : '');
}

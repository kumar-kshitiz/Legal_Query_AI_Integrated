import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { metaTags, pageForPath, SITE_URL, structuredData } from './site';

// Initial metadata is emitted into each HTML file by the build. Keep it in sync
// on SPA navigation, including navigation into account and unknown routes.
export default function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = pageForPath(pathname);
    document.head.querySelectorAll('[data-seo]').forEach(node => node.remove());
    document.title = page.title;
    for (const tag of metaTags(page)) {
      const element = document.createElement('meta');
      element.dataset.seo = '';
      element.setAttribute(tag.name ? 'name' : 'property', tag.name || tag.property!);
      element.content = tag.content;
      document.head.append(element);
    }
    const canonical = document.createElement('link');
    canonical.dataset.seo = '';
    canonical.rel = 'canonical';
    canonical.href = SITE_URL + page.path;
    document.head.append(canonical);
    const data = structuredData(page);
    if (data) {
      const script = document.createElement('script');
      script.dataset.seo = '';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(data);
      document.head.append(script);
    }
  }, [pathname]);
  return null;
}

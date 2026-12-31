import fs from 'node:fs';
import c from '../src/data/siteConfig.js';
const base = fs.readFileSync('dist/index.html', 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
for (const [path, [title, desc]] of Object.entries(c.seo)) {
  const url = c.siteUrl + path;
  const ld = [{ '@context': 'https://schema.org', '@type': 'Organization', name: c.brand, url: c.siteUrl + '/', logo: c.siteUrl + c.logo, address: { '@type': 'PostalAddress', streetAddress: 'Sundaram Gold, Near Madhapar Chowkdi, Near Sundaram City', addressLocality: 'Rajkot', addressRegion: 'Gujarat', postalCode: '360006', addressCountry: 'IN' } }];
  if (path !== '/') ld.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', c.siteUrl + '/'], [title.split(' | ')[0], url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });
  const head = `<link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${c.siteUrl + c.logo}"><meta name="twitter:card" content="summary"><script type="application/ld+json">${JSON.stringify(ld)}</script>`;
  const html = base.replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`).replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`).replace('</head>', head + '</head>');
  fs.writeFileSync(`dist${path === '/' ? '/index' : path}.html`, html);
}
fs.writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(c.seo).map(p => `<url><loc>${c.siteUrl + p}</loc></url>`).join('')}</urlset>`);

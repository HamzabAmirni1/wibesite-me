import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUrl = 'https://hamzaamirni.netlify.app';
const currentDate = new Date().toISOString().split('T')[0];

// Real routable pages matching App.tsx clean paths
const staticPages = [
  { url: '/', changefreq: 'weekly', priority: '1.0' },
  { url: '/services', changefreq: 'monthly', priority: '0.9' },
  { url: '/projects', changefreq: 'weekly', priority: '0.9' },
  { url: '/apps', changefreq: 'weekly', priority: '0.9' },
  { url: '/about', changefreq: 'monthly', priority: '0.8' },
  { url: '/articles', changefreq: 'weekly', priority: '0.8' },
  { url: '/videos', changefreq: 'weekly', priority: '0.8' },
  { url: '/programming', changefreq: 'weekly', priority: '0.8' },
  { url: '/bots', changefreq: 'weekly', priority: '0.8' },
  { url: '/tools', changefreq: 'monthly', priority: '0.7' },
  { url: '/contact', changefreq: 'monthly', priority: '0.7' },
  { url: '/privacy', changefreq: 'yearly', priority: '0.3' },
  { url: '/terms', changefreq: 'yearly', priority: '0.3' },
  { url: '/disclaimer', changefreq: 'yearly', priority: '0.3' },
];

// Generate sitemap XML
let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

staticPages.forEach(page => {
  sitemap += `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>
`;
});

sitemap += `</urlset>
`;

const sitemapPath = path.join(__dirname, '../public/sitemap.xml');
fs.writeFileSync(sitemapPath, sitemap);

console.log('✅ Sitemap generated successfully at public/sitemap.xml');
console.log(`📊 Total URLs: ${staticPages.length}`);

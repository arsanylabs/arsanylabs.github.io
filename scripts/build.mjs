/* Generates the crawlable side of the site from public/data.js:
   the résumé page, Markdown and PDF, llms.txt, llms-full.txt, sitemap.xml, robots.txt,
   and the JSON-LD block in index.html. The GitHub Pages workflow runs this on every push. */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { writeResume } from './resume-pdf.mjs';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const ctx = { window: {} };
vm.runInNewContext(readFileSync(root + 'data.js', 'utf8'), ctx);
const { companies, releases } = ctx.window.SITE;

const BASE = 'https://arsanylabs.github.io';
const PERSON = {
  name: 'Arsany Milad',
  title: 'Senior Full-Stack Engineer',
  city: 'Alexandria, Egypt',
  linkedin: 'https://www.linkedin.com/in/arsany-milad',
  github: 'https://github.com/arsanylabs',
  education: 'Bachelor of Computer Science, Faculty of Computers and Data Science, Alexandria University (2019 to 2023)',
  summary: 'Senior Full-Stack Engineer in Alexandria, Egypt (Remote, EET) with 4 years building web apps, mobile apps, REST APIs and data pipelines in TypeScript, Node.js, NestJS, React, React Native, Angular and PostgreSQL. At Stackdrop I am embedded with Wayve (autonomous vehicles) as primary engineer and product owner on 5+ production internal apps used by 70+ people across the UK, US, Germany and Japan. I also founded Dentica (Arabic-first dental practice management, in closed beta) and built Karouz (live Arabic-first education platform on mobile and web).',
  skills: [
    'TypeScript', 'JavaScript', 'SQL', 'Python (FastAPI)',
    'React', 'Angular', 'React Native', 'Expo',
    'Node.js', 'NestJS', 'Express.js', 'REST APIs',
    'PostgreSQL', 'MySQL', 'Supabase', 'Prisma', 'Databricks', 'Lakebase', 'Kafka', 'ETL pipelines',
    'Retool', 'HiBob', 'ConnectTeam', 'incident.io', 'Slack',
    'AWS (S3, Cognito)', 'Azure', 'DigitalOcean', 'Cloudflare Pages & R2', 'Docker', 'GitHub Actions', 'EAS Build',
    'Vitest', 'Jest', 'Playwright', 'k6',
    'Claude API', 'Claude Code', 'DeepSeek', 'RAG pipelines', 'Model Context Protocol (MCP)',
    'Discovery and requirements', 'Product ownership', 'Mentoring'
  ]
};
const today = new Date().toISOString().slice(0, 10);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const credit = (r, k) => (r.credits.find(c => c[0] === k) || [])[1];
const text = t => (t.lyrics || [t.desc]).join(' ').replace(/\s+/g, ' ');
const feat = t => (t.feat ? companies[t.feat].name : null);
const KIND = { album: 'Product', ep: 'Venture', single: 'Project' };

const experience = releases.filter(r => r.kind === 'collab');
const projects = releases.filter(r => r.kind !== 'collab');

/* ---------- résumé page ---------- */
// December 2026 CV, supplemented by current project statuses from the portfolio.
const cv = JSON.parse(readFileSync(new URL('./resume.json', import.meta.url), 'utf8'));
const contacts = [
  [cv.email, 'mailto:' + cv.email],
  [cv.phone, 'tel:' + cv.phone.replaceAll(' ', '')],
  ['github.com/arsanylabs', PERSON.github],
  ['linkedin.com/in/arsany-milad', PERSON.linkedin]
];
const roleLine = id => {
  const job = experience.find(r => r.id === id);
  return [credit(job, 'Role'), companies[id].name, credit(job, 'Dates'), 'Remote'].join(' · ');
};
const selected = ['dentica', 'karouz', 'marathon-navigator', 'retool-bridge'].map(id => {
  const project = projects.find(r => r.id === id);
  return [project.title, cv.projects[id]];
});
const blocks = [
  ['heading', 'Summary'],
  ['body', cv.summary],
  ['heading', 'Experience'],
  ['job', roleLine('stackdrop')],
  ['point', 'Wayve · Autonomous vehicles', cv.wayve],
  ...cv.achievements.map(pair => ['point', ...pair]),
  ['page'],
  ['point', 'Earlier Stackdrop projects', cv.earlier],
  ['job', roleLine('spare')],
  ...cv.spare.map(value => ['body', value]),
  ['heading', 'Projects'],
  ...selected.map(pair => ['point', ...pair]),
  ['heading', 'Skills'],
  ...cv.skills.map(pair => ['skill', ...pair]),
  ['heading', 'Education'],
  ['body', cv.education]
];
const renderBlock = ([type, label, value]) => {
  if (type === 'page') return '';
  if (type === 'heading') return '<h2>' + esc(label) + '</h2>';
  if (type === 'job') return '<h3>' + esc(label) + '</h3>';
  if (type === 'body') return '<p>' + esc(label) + '</p>';
  return '<p class="' + type + '"><strong>' + esc(label) + '</strong> ' + esc(value) + '</p>';
};

const resume = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${PERSON.name} · Résumé · ${PERSON.title}</title>
<meta name="description" content="${esc(cv.summary)}">
<link rel="canonical" href="${BASE}/resume.html">
<meta property="og:type" content="profile">
<meta property="og:title" content="${PERSON.name} · Résumé">
<meta property="og:description" content="${esc(cv.summary)}">
<meta property="og:url" content="${BASE}/resume.html">
<meta property="og:image" content="${BASE}/img/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="text/markdown" href="/resume.md">
<script type="application/ld+json">${JSON.stringify(jsonld('/resume.html'))}</script>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f1ebdb;color:#102333;font:17px/1.55 Arial,sans-serif}
main,.wrap{width:min(880px,90%);margin:auto}header{background:#102333;color:#fff5e2;padding:22px 0 38px}
nav,.links{display:flex;gap:16px;align-items:center;flex-wrap:wrap}nav{justify-content:space-between;border-bottom:1px solid #ffffff55;padding-bottom:18px}
nav,small{font: bold 13px/1.5 monospace}small{color:#ffbf91;text-transform:uppercase;letter-spacing:.1em}
a{color:inherit;text-underline-offset:4px}a:hover,summary:hover{text-decoration-thickness:2px}
h1{font-size:clamp(50px,9vw,106px);letter-spacing:-.08em;line-height:1;margin:34px 0 12px}
.role{font:italic clamp(22px,4vw,32px) Georgia;margin:0 0 22px}
.download{border-radius:40px;padding:10px 16px;border:1px solid;text-decoration:none;font-size:15px;font-weight:bold}
.download:first-child{background:#ffbf91;color:#102333;border-color:#ffbf91}
h2{font:italic 38px Georgia;letter-spacing:-.04em;border-bottom:2px solid;margin:38px 0 14px;padding-bottom:8px}
h3{font-size:21px;letter-spacing:-.03em;margin:26px 0 12px}
.point strong{display:block;font-size:19px}.skill strong:after{content:": "}
.skill{margin:7px 0}main{padding-bottom:52px;overflow-wrap:anywhere}
.contact{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:22px;font-size:15px}
@media(max-width:600px){body{font-size:16px}.links{display:grid;grid-template-columns:1fr 1fr;text-align:center;gap:16px 10px}.download{font-size:14px;padding:9px 12px}}
@media print{nav,.links,.more,details,small{display:none}header,body{background:white;color:black}h2,h3{break-after:avoid}p{break-inside:avoid}}
</style>
</head>
<body>
<header><div class="wrap">
<nav><a href="/">← Portfolio</a><small>Résumé / Alexandria, Egypt</small></nav>
<h1>${PERSON.name}</h1>
<p class="role">${PERSON.title}</p>
<div class="links">
<a class="download" href="/resume.pdf" download="Arsany-Milad-Resume.pdf">PDF ↓ · 2 pages</a>
<a class="download" href="/resume.md" download="Arsany-Milad-Resume.md">Markdown ↓</a>
</div>
<div class="contact">${contacts.map(([label, url]) => `<a href="${esc(url)}">${esc(label)}</a>`).join('')}</div>
<p>${esc(cv.location)}<br>${esc(cv.specialties)}</p>
</div></header>
<main>
${blocks.map(renderBlock).join('\n')}
</main>
</body>
</html>
`;
writeFileSync(root + 'resume.html', resume);

/* ---------- llms.txt / llms-full.txt ---------- */
const mdRelease = (r, isJob) => {
  const lines = [`### ${isJob ? `${credit(r, 'Role')}, ${companies[r.with].name}` : r.title} (${isJob ? credit(r, 'Dates') || r.year : credit(r, 'Status') || r.year || KIND[r.kind]})`, '', r.blurb, ''];
  if (credit(r, 'Stack')) lines.push(`Stack: ${credit(r, 'Stack')}`, '');
  r.tracks.forEach(t => lines.push(`- **${t.title}**${feat(t) && feat(t) !== r.title ? ` (for ${feat(t)})` : ''}: ${text(t)}`));
  lines.push('');
  return lines.join('\n');
};
const llmsHead = `# ${PERSON.name}

> ${PERSON.summary}

- Location: ${PERSON.city}
- Role: ${PERSON.title}
- Education: ${PERSON.education}
- Skills: ${PERSON.skills.join(', ')}
- LinkedIn: ${PERSON.linkedin}
- GitHub: ${PERSON.github}
`;
writeFileSync(root + 'llms.txt', `${llmsHead}
## Pages

- [Formal résumé PDF](${BASE}/resume.pdf)
- [Markdown résumé](${BASE}/resume.md)

- [Résumé](${BASE}/resume.html): full work history and projects as plain HTML
- [Full text](${BASE}/llms-full.txt): everything on the site as Markdown
- [Interactive portfolio](${BASE}/): Long Play, a scrolling portfolio with six project records

## Experience

${experience.map(r => `- ${credit(r, 'Role')}, ${companies[r.with].name} (${credit(r, 'Dates') || r.year}): ${r.blurb}`).join('\n')}

## Projects

${projects.map(r => `- ${r.title}: ${r.blurb}`).join('\n')}
`);
writeFileSync(root + 'llms-full.txt', `${llmsHead}
## Experience

${experience.map(r => mdRelease(r, true)).join('\n')}
## Projects

${projects.map(r => mdRelease(r, false)).join('\n')}`);

const markdown = [
  '# ' + PERSON.name, PERSON.title + ' · ' + cv.specialties, cv.location,
  contacts.map(([label, url]) => `[${label}](${url})`).join(' · '),
  ...blocks.filter(([type]) => type !== 'page').map(([type, label, value]) => {
    if (type === 'heading') return '## ' + label;
    if (type === 'job') return '### ' + label;
    if (type === 'body') return label;
    return `- **${label}**: ${value}`;
  })
].join('\n\n') + '\n';
writeFileSync(root + 'resume.md', markdown);
await writeResume(root + 'resume.pdf', PERSON, cv, contacts, blocks);

/* ---------- sitemap / robots ---------- */
writeFileSync(root + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/resume.html', '/llms.txt', '/llms-full.txt'].map(p => `  <url><loc>${BASE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(root + 'robots.txt', `User-agent: *
Allow: /

Sitemap: ${BASE}/sitemap.xml
`);

/* ---------- JSON-LD in index.html ---------- */
function jsonld(path) {
  const anchors = { stackdrop: 'wayve', spare: 'credits', 'knowledge-hub': 'credits', 'retool-bridge': 'retool', 'marathon-navigator': 'marathon' };
  const person = {
    '@type': 'Person', '@id': BASE + '/#person',
    name: PERSON.name, alternateName: 'Arsany', jobTitle: PERSON.title,
    description: PERSON.summary, url: BASE + '/', image: BASE + '/img/arsany.jpg',
    address: { '@type': 'PostalAddress', addressLocality: 'Alexandria', addressCountry: 'EG' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Alexandria University' },
    worksFor: { '@type': 'Organization', name: 'Stackdrop', url: companies.stackdrop.website },
    knowsAbout: PERSON.skills, knowsLanguage: ['en', 'ar'],
    sameAs: [PERSON.linkedin, PERSON.github],
    founder: undefined
  };
  delete person.founder;
  const work = projects.map(r => ({
    '@type': r.kind === 'album' ? 'SoftwareApplication' : 'CreativeWork',
    name: r.title, description: r.blurb, url: `${BASE}/#${anchors[r.id] || r.id}`,
    ...(r.kind === 'album' ? { applicationCategory: 'BusinessApplication' } : {}),
    creator: { '@id': BASE + '/#person' }
  }));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'ProfilePage', '@id': BASE + path, url: BASE + path, name: `${PERSON.name} · ${PERSON.title}`, dateModified: today, mainEntity: { '@id': BASE + '/#person' } },
      person,
      { '@type': 'WebSite', '@id': BASE + '/#site', url: BASE + '/', name: PERSON.name, inLanguage: 'en' },
      ...work
    ]
  };
}
const idx = root + 'index.html';
const html = readFileSync(idx, 'utf8');
const block = `<!-- seo:jsonld (generated by scripts/build.mjs) -->\n<script type="application/ld+json">${JSON.stringify(jsonld('/'))}</script>\n<!-- /seo:jsonld -->`;
const re = /<!-- seo:jsonld[\s\S]*?<!-- \/seo:jsonld -->/;
if (!re.test(html)) throw new Error('index.html is missing the <!-- seo:jsonld --> markers');
writeFileSync(idx, html.replace(re, block));

console.log(`built resume.html, resume.md, resume.pdf, llms.txt, llms-full.txt, sitemap.xml, robots.txt, JSON-LD (${releases.length} releases)`);

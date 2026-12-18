// Keeps the plain html copy of the content in the html pages in sync with the json data files.
// Crawlers / AI bots / link previews dont run JS, so this is the content they actually read.
// The copy sits in <div class="static-copy"> (not <noscript>, which a lot of crawlers skip);
// the inline css in each page hides it once JS is on, and the render functions clear it.
// (file is still called syncNoscript.mjs, it started out writing <noscript> blocks)
// Also refreshes codeforces.json from the codeforces api (skipped if offline) and writes
// the codeforces badge / fact with those numbers, so the static html is never far behind.
//
// usage (from the repo root):  node tools/syncNoscript.mjs
//
// It only touches what is between the markers, eg:
//      <!-- sync:projects -->
//      ...generated, dont edit by hand...
//      <!-- /sync:projects -->

import fs from 'fs';
import projectData from '../projects.json' with { type: 'json' };
import milestoneData from '../milestone.json' with { type: 'json' };
import achievements from '../achievement.json' with { type: 'json' };
import savedCodeforces from '../codeforces.json' with { type: 'json' };


const TAB = '    ';

// same inline styles the old hand written noscript blocks used
const PROJECT_CARD_STYLE = 'padding: 2rem; border: 1px solid var(--cardBorder); background: var(--cardBg); border-radius: 24px;';
const TECH_STACK_STYLE = 'margin-top:1rem; display:flex; gap:0.5rem; flex-wrap:wrap;';
const TECH_TAG_STYLE = 'background:var(--tagBg); padding:0.25rem 0.75rem; border-radius:12px; font-size:0.8rem;';
const MILESTONE_STYLE = 'margin-bottom: 1rem; padding: 1rem; border-left: 2px solid var(--accent); background: var(--cardBg);';


const escapeHTML = (text) =>
{
    return String(text ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// pushes child lines one level deeper
const indent = (lines) => lines.map(line => TAB + line);


//projects page -> same fields the flip card shows (front + back)
const projectCard = (project) =>
{
    const lines = [];
    lines.push(`<div class="project-card" style="${PROJECT_CARD_STYLE}">`);
    lines.push(`${TAB}<h3>${escapeHTML(project.title)}</h3>`);

    // skip missing fields instead of the "coming soon" placeholders the JS card uses
    if (project.description) lines.push(`${TAB}<p><strong>What it does:</strong> ${escapeHTML(project.description)}</p>`);
    if (project.motivation) lines.push(`${TAB}<p><strong>Why I built it:</strong> ${escapeHTML(project.motivation)}</p>`);
    if (project.tradeoffs) lines.push(`${TAB}<p><strong>Tradeoffs:</strong> ${escapeHTML(project.tradeoffs)}</p>`);
    if (project.reflection) lines.push(`${TAB}<p><strong>Looking back:</strong> ${escapeHTML(project.reflection)}</p>`);

    const techStack = project.tech_stack || [];
    if (techStack.length > 0)
    {
        lines.push(`${TAB}<div class="tech-stack" style="${TECH_STACK_STYLE}">`);
        techStack.forEach(tech => lines.push(`${TAB}${TAB}<span class="tech-tag" style="${TECH_TAG_STYLE}">${escapeHTML(tech)}</span>`));
        lines.push(`${TAB}</div>`);
    }

    if (project.link)
        lines.push(`${TAB}<p><a href="${escapeHTML(project.link)}" target="_blank" rel="noopener noreferrer">View source</a></p>`);

    lines.push(`</div>`);
    return lines;
}

const buildProjects = () =>
{
    const cards = projectData.projects.flatMap(projectCard);
    return [
        `<div style="display: grid; gap: 2rem; width: 100%;">`,
        ...indent(cards),
        `</div>`
    ];
}


//about page timeline
const milestoneItem = (m) =>
{
    let text = `<strong>${escapeHTML(m.year)} - ${escapeHTML(m.title)}:</strong> ${escapeHTML(m.description)}`;

    if (m.tags && m.tags.length > 0)
        text += ` <small>(${m.tags.map(escapeHTML).join(', ')})</small>`;

    // the "current" milestone gets the same CTA the JS timeline adds
    if (m.current === true)
        text += ` <a href="projects.html">Explore My Projects →</a>`;

    return [`<li style="${MILESTONE_STYLE}">`, `${TAB}${text}`, `</li>`];
}

const buildMilestones = () =>
{
    const items = milestoneData.milestones.flatMap(milestoneItem);
    return [
        `<ul style="list-style-type: none; padding: 0;">`,
        ...indent(items),
        `</ul>`
    ];
}


//home page highlights, same markup as components/achievementCard.js
const achievementCard = (achieve) =>
{
    const lines = [];
    lines.push(`<article class="highlightCard">`);
    lines.push(`${TAB}<div class="highlightMeta">`);
    lines.push(`${TAB}${TAB}<span class="highlightYear">${escapeHTML(achieve.year)}</span>`);
    if (achieve.kind) lines.push(`${TAB}${TAB}<span class="highlightKind">${escapeHTML(achieve.kind)}</span>`);
    lines.push(`${TAB}</div>`);
    lines.push(`${TAB}<h3 class="highlightTitle">${escapeHTML(achieve.title)}</h3>`);
    lines.push(`${TAB}<p class="highlightDesc">${escapeHTML(achieve.desc)}</p>`);

    if (achieve.link)
        lines.push(`${TAB}<a class="highlightLink" href="${escapeHTML(achieve.link)}" target="_blank" rel="noopener noreferrer">Read more</a>`);

    lines.push(`</article>`);
    return lines;
}

const buildAchievements = () => achievements.achievements.flatMap(achievementCard);


//codeforces: fresh numbers from the api if we can get them, otherwise whatever codeforces.json has
const refreshCodeforces = async () =>
{
    try
    {
        const res = await fetch(`https://codeforces.com/api/user.info?handles=${savedCodeforces.handle}`, { signal: AbortSignal.timeout(5000) });
        const json = await res.json();
        const user = json.status === 'OK' ? json.result[0] : null;
        if (!user || user.rating === undefined) return savedCodeforces;

        const fresh = { handle: user.handle, rating: user.rating, maxRating: user.maxRating, rank: user.rank, maxRank: user.maxRank };
        if (JSON.stringify(fresh) !== JSON.stringify(savedCodeforces))
        {
            fs.writeFileSync(new URL('../codeforces.json', import.meta.url), JSON.stringify(fresh, null, 2) + '\n', 'utf8');
            console.log(`✓ codeforces.json: ${savedCodeforces.rating} -> ${fresh.rating}`);
        }
        return fresh;
    }
    catch (e)
    {
        console.log('  codeforces: api not reachable, using codeforces.json');
        return savedCodeforces;
    }
}

const codeforces = await refreshCodeforces();

const titleCase = (text) => text.replace(/\b\w/g, c => c.toUpperCase());
const cfTier = codeforces.rank.replace(/ /g, '-');
const cfLink = `href="https://codeforces.com/profile/${codeforces.handle}" target="_blank" rel="noopener noreferrer"`;

// spans with data-cf get swapped with live numbers by components/codeforces.js

//home hero: big rating | "Expert on Codeforces" + peak
const buildCodeforcesBadge = () =>
[
    `<a class="cf-badge" data-cf-tier="${cfTier}" ${cfLink}>`,
    `${TAB}<span class="cf-num" data-cf="rating">${codeforces.rating}</span>`,
    `${TAB}<span class="cf-meta">`,
    `${TAB}${TAB}<span class="cf-title"><span class="cf-rank" data-cf="rank">${titleCase(codeforces.rank)}</span> on Codeforces</span>`,
    `${TAB}${TAB}<span class="cf-peak">peak <span data-cf="maxRating">${codeforces.maxRating}</span></span>`,
    `${TAB}</span>`,
    `</a>`
];

//about quick facts row
const buildCodeforcesFact = () =>
[
    `<div class="fact"><span class="fact-key">Codeforces</span>`,
    `${TAB}<a class="fact-val cf-fact" data-cf-tier="${cfTier}" ${cfLink}>`,
    `${TAB}${TAB}<span class="cf-rank" data-cf="rank">${titleCase(codeforces.rank)}</span><span class="cf-num" data-cf="rating">${codeforces.rating}</span>`,
    `${TAB}${TAB}<span class="cf-peak">peak <span data-cf="maxRating">${codeforces.maxRating}</span></span>`,
    `${TAB}</a>`,
    `</div>`
];


// structured data (schema.org json-ld) for search engines and AI crawlers.
// same facts as the pages, built from the json files so it cant drift from them
const SITE = 'https://avikmjd2.github.io/website/';
const PERSON_ID = SITE + '#avik';

const person = (withEmail) =>
{
    const p = {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: 'Avik Majumder',
        url: SITE,
        image: SITE + 'images/pfp.jpg',
        jobTitle: 'Undergraduate Researcher',
        description: 'B.Tech CS + MS by Research in Computational Linguistics at IIIT Hyderabad. Builds systems and deep learning tools from scratch, and researches how the brain encodes language.',
        affiliation: [
            { '@type': 'CollegeOrUniversity', name: 'International Institute of Information Technology, Hyderabad', alternateName: 'IIIT Hyderabad', url: 'https://www.iiit.ac.in/' },
            { '@type': 'Organization', name: 'Cognitive Science Lab, IIIT Hyderabad' }
        ],
        knowsAbout: ['Operating systems', 'Systems programming', 'Deep learning', 'Computational linguistics', 'Natural language processing', 'Cognitive science', 'Competitive programming', 'Quantum computing'],
        knowsLanguage: ['Bengali', 'Hindi', 'English'],
        // current + peak rating straight from the codeforces api (refreshed on every run)
        award: [`Codeforces ${titleCase(codeforces.rank)}, rating ${codeforces.rating} (peak ${codeforces.maxRating})`],
        homeLocation: { '@type': 'Place', name: 'Mumbai, India' },
        workLocation: { '@type': 'Place', name: 'Hyderabad, India' },
        sameAs: [
            'https://github.com/avikmjd2',
            'https://in.linkedin.com/in/avik-majumder-b2a235383',
            `https://codeforces.com/profile/${codeforces.handle}`
        ]
    };
    // the about page already had the email in its json-ld, the other pages dont add it
    if (withEmail) p.email = 'avik.majumder@research.iiit.ac.in';
    return p;
}

const jsonLD = (data) =>
{
    // "</" inside a script tag would end it early
    const json = JSON.stringify({ '@context': 'https://schema.org', ...data }, null, 4).replace(/<\//g, '<\\/');
    return [`<script type="application/ld+json">`, ...json.split('\n'), `</script>`];
}

const buildHomeLD = () => jsonLD({
    '@graph': [
        { '@type': 'WebSite', name: 'Avik Majumder', url: SITE, author: { '@id': PERSON_ID } },
        person(false)
    ]
});

const buildAboutLD = () => jsonLD({
    '@type': 'ProfilePage',
    url: SITE + 'about.html',
    mainEntity: person(true)
});

//projects page: every project as a list item, with its repo when there is one
const buildProjectsLD = () => jsonLD({
    '@type': 'CollectionPage',
    url: SITE + 'projects.html',
    name: 'Projects by Avik Majumder',
    mainEntity: {
        '@type': 'ItemList',
        itemListElement: projectData.projects.map((project, i) =>
        {
            const item = {
                '@type': project.link ? 'SoftwareSourceCode' : 'CreativeWork',
                name: project.title,
                description: project.description,
                keywords: (project.tech_stack || []).join(', '),
                author: { '@type': 'Person', '@id': PERSON_ID, name: 'Avik Majumder' }
            };
            if (project.link) item.codeRepository = project.link;
            return { '@type': 'ListItem', position: i + 1, item };
        })
    }
});


const SECTIONS = [
    { file: 'index.html', name: 'achievements', build: buildAchievements },
    { file: 'index.html', name: 'codeforces', build: buildCodeforcesBadge },
    { file: 'about.html', name: 'codeforces', build: buildCodeforcesFact },
    { file: 'about.html', name: 'milestones', build: buildMilestones },
    { file: 'projects.html', name: 'projects', build: buildProjects },
    { file: 'index.html', name: 'jsonld', build: buildHomeLD },
    { file: 'about.html', name: 'jsonld', build: buildAboutLD },
    { file: 'projects.html', name: 'jsonld', build: buildProjectsLD },
];


const syncSection = ({ file, name, build }) =>
{
    const path = new URL(`../${file}`, import.meta.url);
    const html = fs.readFileSync(path, 'utf8');

    // keep whatever line endings the file already has (git on windows gives CRLF)
    const eol = html.includes('\r\n') ? '\r\n' : '\n';

    // start marker, anything in between, end marker. group 1 = indentation of the start marker
    const marker = new RegExp(`^([ \\t]*)<!-- sync:${name} -->[\\s\\S]*?<!-- /sync:${name} -->`, 'm');
    const found = html.match(marker);

    if (!found)
    {
        console.error(`✗ ${file}: markers <!-- sync:${name} --> ... <!-- /sync:${name} --> not found`);
        return false;
    }

    const pad = found[1];
    const generated = [
        `<!-- sync:${name} -->`,
        `<!-- generated from the json files by tools/syncNoscript.mjs, dont edit by hand -->`,
        ...build(),
        `<!-- /sync:${name} -->`
    ].map(line => pad + line).join(eol);

    // function replacer so "$" in the data cant mess with the replace
    const updated = html.replace(marker, () => generated);

    if (updated === html)
    {
        console.log(`  ${file}: already up to date`);
        return true;
    }

    fs.writeFileSync(path, updated, 'utf8');
    console.log(`✓ ${file}: updated ${name}`);
    return true;
}


//whole files: sitemap.xml (for search console) and llms.txt (plain markdown summary for AI tools)
const PAGES = ['', 'about.html', 'projects.html', 'contact.html'];

const buildSitemap = () =>
[
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...PAGES.map(page => `${TAB}<url><loc>${SITE}${page}</loc></url>`),
    `</urlset>`
].join('\n') + '\n';

// quick facts are read off about.html itself, so this never disagrees with the page
const readQuickFacts = () =>
{
    const about = fs.readFileSync(new URL('../about.html', import.meta.url), 'utf8');
    const rows = [...about.matchAll(/<span class="fact-key">([^<]+)<\/span><span class="fact-val">([^<]+)<\/span>/g)];
    return rows.map(row => `- ${row[1].trim()}: ${row[2].replace(/\s+/g, ' ').trim()}`);
}

const buildLLMs = () =>
{
    const lines = [];
    lines.push('# Avik Majumder', '');
    lines.push('> B.Tech CS + MS by Research in Computational Linguistics at IIIT Hyderabad. Builds systems and deep learning tools from scratch, and researches how the brain encodes language at the Cognitive Science Lab.', '');
    lines.push('This file is generated from the same data as the site (tools/syncNoscript.mjs).', '');

    lines.push('## Pages', '');
    lines.push(`- [Home](${SITE}): intro and highlights`);
    lines.push(`- [About](${SITE}about.html): background, timeline and quick facts`);
    lines.push(`- [Projects](${SITE}projects.html): everything I have built, with source links`);
    lines.push(`- [Contact](${SITE}contact.html): get in touch`, '');

    lines.push('## Quick facts', '');
    lines.push(...readQuickFacts());
    lines.push(`- Codeforces: ${titleCase(codeforces.rank)}, rating ${codeforces.rating} (peak ${codeforces.maxRating}), handle ${codeforces.handle}`, '');

    lines.push('## Highlights', '');
    achievements.achievements.forEach(a => lines.push(`- **${a.title}** (${a.year}): ${a.desc}`));
    lines.push('');

    lines.push('## Projects', '');
    projectData.projects.forEach(p =>
    {
        const title = p.link ? `[${p.title}](${p.link})` : p.title;
        const stack = (p.tech_stack || []).length ? ` (${p.tech_stack.join(', ')})` : '';
        lines.push(`- **${title}**${stack}: ${p.description}`);
    });
    lines.push('');

    lines.push('## Timeline', '');
    milestoneData.milestones.forEach(m => lines.push(`- **${m.year}, ${m.title}**: ${m.description}`));
    lines.push('');

    lines.push('## Elsewhere', '');
    lines.push('- GitHub: https://github.com/avikmjd2');
    lines.push('- LinkedIn: https://in.linkedin.com/in/avik-majumder-b2a235383');
    lines.push(`- Codeforces: https://codeforces.com/profile/${codeforces.handle}`);

    return lines.join('\n') + '\n';
}

const FILES = [
    { file: 'sitemap.xml', build: buildSitemap },
    { file: 'llms.txt', build: buildLLMs },
];

const syncFile = ({ file, build }) =>
{
    const path = new URL(`../${file}`, import.meta.url);
    const old = fs.existsSync(path) ? fs.readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : null;
    const fresh = build();

    if (old === fresh)
    {
        console.log(`  ${file}: already up to date`);
        return;
    }
    fs.writeFileSync(path, fresh, 'utf8');
    console.log(`✓ ${file}: written`);
}


let allGood = true;
SECTIONS.forEach(section =>
{
    if (!syncSection(section))
        allGood = false;
});

FILES.forEach(syncFile);

if (!allGood)
    process.exitCode = 1;

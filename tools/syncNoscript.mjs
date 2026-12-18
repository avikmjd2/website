// Keeps the <noscript> fallbacks in the html pages in sync with the json data files.
// Crawlers / AI bots / link previews dont run JS, so this is the content they actually read.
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
    lines.push(`<article class="achievementCard">`);
    lines.push(`${TAB}<div class="achievementMeta">`);
    lines.push(`${TAB}${TAB}<span class="achievementYear">${escapeHTML(achieve.year)}</span>`);
    if (achieve.kind) lines.push(`${TAB}${TAB}<span class="achievementKind">${escapeHTML(achieve.kind)}</span>`);
    lines.push(`${TAB}</div>`);
    lines.push(`${TAB}<h3 class="achievementTitle">${escapeHTML(achieve.title)}</h3>`);
    lines.push(`${TAB}<p class="achievementDesc">${escapeHTML(achieve.desc)}</p>`);

    if (achieve.link)
        lines.push(`${TAB}<a class="achievementLink" href="${escapeHTML(achieve.link)}" target="_blank" rel="noopener noreferrer">Read more</a>`);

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
    `<div class="fact"><span class="fact-icon">📈</span><span class="fact-key">Codeforces</span>`,
    `${TAB}<a class="fact-val cf-fact" data-cf-tier="${cfTier}" ${cfLink}>`,
    `${TAB}${TAB}<span class="cf-rank" data-cf="rank">${titleCase(codeforces.rank)}</span><span class="cf-num" data-cf="rating">${codeforces.rating}</span>`,
    `${TAB}${TAB}<span class="cf-peak">peak <span data-cf="maxRating">${codeforces.maxRating}</span></span>`,
    `${TAB}</a>`,
    `</div>`
];


const SECTIONS = [
    { file: 'index.html', name: 'achievements', build: buildAchievements },
    { file: 'index.html', name: 'codeforces', build: buildCodeforcesBadge },
    { file: 'about.html', name: 'codeforces', build: buildCodeforcesFact },
    { file: 'about.html', name: 'milestones', build: buildMilestones },
    { file: 'projects.html', name: 'projects', build: buildProjects },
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


let allGood = true;
SECTIONS.forEach(section =>
{
    if (!syncSection(section))
        allGood = false;
});

if (!allGood)
    process.exitCode = 1;

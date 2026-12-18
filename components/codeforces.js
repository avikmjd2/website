// live codeforces rating: hero badge on home, quick facts row on about.
// paints the saved numbers (codeforces.json, kept fresh by tools/syncNoscript.mjs) right away,
// then asks the codeforces api for the current ones. cached a few hours so page changes dont refetch.

import saved from '../codeforces.json' with { type: 'json' };

const CACHE_KEY = 'cfCache';
const CACHE_HOURS = 6;

// "candidate master" -> "Candidate Master"
const titleCase = (text) => text.replace(/\b\w/g, c => c.toUpperCase());

const paint = (data) =>
{
    document.querySelectorAll('[data-cf]').forEach(el =>
    {
        const value = data[el.dataset.cf];
        if (value === undefined) return;
        el.textContent = typeof value === 'string' ? titleCase(value) : value;
    });

    // colour follows the codeforces title, see .cf-tier rules in styles.css
    document.querySelectorAll('[data-cf-tier]').forEach(el =>
    {
        el.dataset.cfTier = data.rank.replace(/ /g, '-');
    });
};

const readCache = () =>
{
    try
    {
        const cache = JSON.parse(localStorage.getItem(CACHE_KEY));
        if (cache && cache.handle === saved.handle && cache.data) return cache;
    }
    catch (e)
    {
        // broken cache, ignore it
    }
    return null;
};

export async function initCodeforces()
{
    if (!document.querySelector('[data-cf]')) return;

    const cache = readCache();
    paint(cache ? cache.data : saved);

    if (cache && Date.now() - cache.time < CACHE_HOURS * 3600 * 1000) return;

    // dont let a slow api hang around, the saved numbers are fine
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    try
    {
        const res = await fetch(`https://codeforces.com/api/user.info?handles=${saved.handle}`, { signal: controller.signal });
        const json = await res.json();
        const user = json.status === 'OK' ? json.result[0] : null;
        if (!user || user.rating === undefined) return;

        const data = { handle: user.handle, rating: user.rating, maxRating: user.maxRating, rank: user.rank, maxRank: user.maxRank };
        localStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), handle: saved.handle, data }));
        paint(data);
    }
    catch (e)
    {
        // offline / api down: keep showing the saved numbers
    }
    finally
    {
        clearTimeout(timer);
    }
}

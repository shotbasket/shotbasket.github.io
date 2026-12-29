// Counts one visit per tab and passes a source category, such as "google", to the download and checkout requests.
// Nothing here identifies a visitor. The category stays in this tab's sessionStorage and goes away with the tab.
// Open any page with ?qa=1 to keep your own tests out of the real numbers. Nothing on the site depends on this file.
(function () {
  const WORKER = 'https://shotbasket-delivery.shotbasket.workers.dev';
  // Each pattern matches a referring host ("www.reddit.com") or a utm_source value ("reddit"). The first match wins.
  const SOURCES = [
    ['supportdriven', /^(supportdriven|supportdriven\.slack\.com)$/],
    ['devto', /^(devto|dev\.to)$/],
    ['ministryoftesting', /^(ministryoftesting|club\.ministryoftesting\.com)$/],
    ['ai', /(^|\.)(chatgpt|openai|perplexity|claude|gemini|copilot|grok)(\.|$)/],
    ['google', /^(www\.)?google(\.|$)/],
    ['search', /(^|\.)(bing|duckduckgo|yahoo|yandex|ecosia|brave|startpage|qwant|kagi)(\.|$)/],
    ['youtube', /(^|\.)(youtube|youtu)(\.|$)/],
    ['reddit', /(^|\.)reddit(\.|$)/],
    ['social', /(^|\.)(twitter|facebook|instagram|linkedin|lnkd|tiktok|threads|bsky|mastodon|pinterest)(\.|$)|^(www\.)?x(\.com)?$|^t\.co$/],
    ['launch', /(^|\.)(producthunt|ycombinator|hackernews|alternativeto|github|indiehackers)(\.|$)/]
  ];
  const query = new URLSearchParams(location.search);

  function read(key) { try { return sessionStorage.getItem(key); } catch { return null; } }
  function write(key, value) { try { sessionStorage.setItem(key, value); } catch { /* Storage is blocked. */ } }

  function arrival() {
    if (navigator.webdriver) return 'bot';
    const host = (query.get('utm_source') || (document.referrer && new URL(document.referrer).hostname)).toLowerCase();
    if (!host) return 'direct';
    if (host === location.hostname) return 'unknown';   // An internal link opened in a new tab: this visit is already counted.
    return SOURCES.find(([, pattern]) => pattern.test(host))?.[0] ?? 'other';
  }

  let from;
  function start() {
    const saved = read('sb-source');
    from = query.has('qa') ? 'qa' : saved || arrival();
    if (from === saved) return;
    write('sb-source', from);
    if (from !== 'unknown') navigator.sendBeacon(WORKER + '/visit?from=' + from);
  }

  function label(address, step) {
    const url = new URL(address);
    url.search = read(step) ? '?from=' + from + '&again=1' : '?from=' + from;
    write(step, '1');
    return url.href;
  }
  function download(event) {
    const link = event.target.closest('a[href^="' + WORKER + '/download/"]');
    if (link && event.button < 2) link.href = label(link.href, 'sb-download');
  }

  if (document.prerendering) document.addEventListener('prerenderingchange', start, { once: true });
  else start();
  document.addEventListener('click', download);
  document.addEventListener('auxclick', download);
  document.addEventListener('submit', event => {
    if (event.target.action.startsWith(WORKER + '/buy/')) event.target.action = label(event.target.action, 'sb-buy');
  });
})();

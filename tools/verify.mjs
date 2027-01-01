import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  fmtThb,
  fmtSignedThb,
  parseWholeIntStrict,
  computeBtsPass
} = require('../app.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and distinguishes draft from verified coverage', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending. Structural verification only. Run test-profile.mjs --require-confirmed before delivery.');
});

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="th"[^>]*\bdata-region="TH"/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) class TH region UI: th + en locales, complete labels, safe fallback to en', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'th']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(), lang + ' ' + field);
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  }
  assert.equal(detectLanguage(['th-TH']), 'th');
  assert.equal(detectLanguage(['th']), 'th');
  assert.equal(detectLanguage(['ja-JP', 'th-TH']), 'en');
  assert.equal(detectLanguage(['zh-TW']), 'en');
  assert.equal(detectLanguage([], 'th-TH'), 'th');
  assert.equal(detectLanguage([], 'de-DE'), 'en');
});

test('Bangkok BTS Xtreme Savings tariff calculations & 4 distinct pass winners', () => {
  // 1. Default full-time 4wd + 2 extra @ 47 THB -> 35-Trip wins (1,237 THB vs 1,417 THB 25-Trip)
  const def = computeBtsPass({ fareTier: 'adult', singleFareThb: '47', weekdayDays: '4', weekendDays: '0', extraTripsPer30d: '2' });
  assert.equal(def.ok, true);
  assert.equal(def.cheapestOptionCode, 3);
  assert.equal(def.totalTripsPer30d, 36);
  assert.equal(def.excess35Trips, 1);
  assert.equal(def.bestCostThb, 1237);
  assert.equal(def.savingsVsNextBestThb, 180);
  assert.equal(def.savingsVsPaygThb, 455);
  assert.equal(def.effectiveCostPerTripThb, 34);
  assert.equal(def.breakEven15Trips, 13);
  assert.equal(def.breakEven35Trips, 26);

  // 2. Short hop 28 THB -> PAYG wins (728 THB vs 878 THB 15-Trip) & unreachable break-even (-1)
  const payg = computeBtsPass({ fareTier: 'adult', singleFareThb: '28', weekdayDays: '3', weekendDays: '0', extraTripsPer30d: '0' });
  assert.equal(payg.cheapestOptionCode, 0);
  assert.equal(payg.totalTripsPer30d, 26);
  assert.equal(payg.bestCostThb, 728);
  assert.equal(payg.savingsVsNextBestThb, 150);
  assert.equal(payg.breakEven15Trips, -1);
  assert.equal(payg.breakEven35Trips, -1);

  // 3. Part-time 2wd @ 47 THB -> 15-Trip wins (664 THB vs 799 THB PAYG)
  const p15 = computeBtsPass({ fareTier: 'adult', singleFareThb: '47', weekdayDays: '2', weekendDays: '0', extraTripsPer30d: '0' });
  assert.equal(p15.cheapestOptionCode, 1);
  assert.equal(p15.totalTripsPer30d, 17);
  assert.equal(p15.excess15Trips, 2);
  assert.equal(p15.bestCostThb, 664);
  assert.equal(p15.savingsVsNextBestThb, 135);

  // 4. Hybrid 3wd @ 47 THB -> 25-Trip wins (947 THB vs 1,087 THB 15-Trip)
  const p25 = computeBtsPass({ fareTier: 'adult', singleFareThb: '47', weekdayDays: '3', weekendDays: '0', extraTripsPer30d: '0' });
  assert.equal(p25.cheapestOptionCode, 2);
  assert.equal(p25.totalTripsPer30d, 26);
  assert.equal(p25.excess25Trips, 1);
  assert.equal(p25.bestCostThb, 947);
  assert.equal(p25.savingsVsNextBestThb, 140);

  // 5. Adult 12 trips @ 47 THB = 564 THB < 570 THB (2026-04-01 15-Trip) -> PAYG wins by 6 THB
  const cliff12 = computeBtsPass({ fareTier: 'adult', singleFareThb: '47', weekdayDays: '0', weekendDays: '0', extraTripsPer30d: '12' });
  assert.equal(cliff12.cheapestOptionCode, 0);
  assert.equal(cliff12.bestCostThb, 564);
  assert.equal(cliff12.savingsVsNextBestThb, 6);

  // 6. Adult exact tie at 15 trips * 38 THB = 570 THB -> PAYG (0) tie-breaks cleanly
  const tie = computeBtsPass({ fareTier: 'adult', singleFareThb: '38', weekdayDays: '0', weekendDays: '0', extraTripsPer30d: '15' });
  assert.equal(tie.cheapestOptionCode, 0);
  assert.equal(tie.bestCostThb, 570);
  assert.equal(tie.savingsVsNextBestThb, 0);

  // 7. Package-vs-package exact tie: Student 30 trips @ 44 THB (25-Trip 945 == 35-Trip 945 < PAYG 1,320)
  const pkgTie = computeBtsPass({ fareTier: 'student', singleFareThb: '44', weekdayDays: '0', weekendDays: '0', extraTripsPer30d: '30' });
  assert.equal(pkgTie.cheapestOptionCode, 2);
  assert.equal(pkgTie.bestCostThb, 945);
  assert.equal(pkgTie.secondBestCostThb, 945);
  assert.equal(pkgTie.savingsVsNextBestThb, 0);
  assert.equal(pkgTie.savingsVsPaygThb, 375);

  // 8. Zero trips boundary (no division by zero)
  const zero = computeBtsPass({ fareTier: 'adult', singleFareThb: '47', weekdayDays: '0', weekendDays: '0', extraTripsPer30d: '0' });
  assert.equal(zero.cheapestOptionCode, 0);
  assert.equal(zero.bestCostThb, 0);
  assert.equal(zero.effectiveCostPerTripThb, 0);

  // 9. Student 5wd @ 43 THB -> 35-Trip wins (945 + 8*43 = 1,289 THB)
  const stu = computeBtsPass({ fareTier: 'student', singleFareThb: '43', weekdayDays: '5', weekendDays: '0', extraTripsPer30d: '0' });
  assert.equal(stu.cheapestOptionCode, 3);
  assert.equal(stu.totalTripsPer30d, 43);
  assert.equal(stu.bestCostThb, 1289);
  assert.equal(stu.savingsVsNextBestThb, 210);
});

test('strict whole-integer parser & sign-after-rounding fmtThb', () => {
  assert.equal(parseWholeIntStrict('47', { min: 17, max: 47 }).value, 47);
  for (const bad of ['', '-1', '16', '48', '47.5', '47,0', '4 7']) {
    assert.equal(parseWholeIntStrict(bad, { min: 17, max: 47 }).ok, false, 'should reject ' + bad);
  }
  assert.equal(fmtThb(-0.4, 'th'), '฿0');
  assert.equal(fmtThb(-0.4, 'en'), 'THB\u00A00');
  assert.equal(fmtThb(-1, 'th'), '−฿1');
  assert.equal(fmtSignedThb(190, 'th'), '+฿190');
  assert.equal(fmtSignedThb(-190, 'en'), '−THB\u00A0190');
});

test('LAW_META statutory metadata and reviewDue boundary in Asia/Bangkok', () => {
  assert.equal(LAW_META.region, 'TH');
  assert.equal(LAW_META.jurisdiction, 'TH-10');
  assert.equal(LAW_META.taxYear, 2026);
  assert.equal(LAW_META.effectiveFrom, '2026-04-01');
  assert.equal(LAW_META.effectiveTo, '2026-12-31');
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  assert.equal(LAW_META.timeZone, 'Asia/Bangkok');
  assert.equal(LAW_META.officialUrl, 'https://www.bts.co.th/eng/xtremesavings/index.html');

  const dueDayBkk = new Date('2027-01-01T00:00:00+07:00');
  assert.equal(isLawReviewDue(new Date(+dueDayBkk - 1)), false);
  assert.equal(isLawReviewDue(dueDayBkk), true);
  assert.equal(isLawReviewDue(new Date(+dueDayBkk + 86400000)), true);

  // Conflicting explicit evaluationDate guardrail (LAW-SPEC §5 remediation)
  const conflict = computeBtsPass(
    { fareTier: 'adult', singleFareThb: '47', weekdayDays: '4', weekendDays: '0', extraTripsPer30d: '2', evaluationDate: '2026-06-01' },
    { evaluationDate: '2027-05-01' }
  );
  assert.equal(conflict.ok, false);
  assert.equal(conflict.actionsAllowed, false);
  assert.equal(conflict.status, 'invalid');
  assert.equal(conflict.reason, 'conflicting-evaluation-dates');
  assert.equal(conflict.snapshot, null);

  // Matching explicit evaluationDates succeed cleanly
  const sameDate = computeBtsPass(
    { fareTier: 'adult', singleFareThb: '47', weekdayDays: '4', weekendDays: '0', extraTripsPer30d: '2', evaluationDate: '2026-06-01' },
    { evaluationDate: '2026-06-01' }
  );
  assert.equal(sameDate.ok, true);
  assert.equal(sameDate.actionsAllowed, true);
  assert.equal(sameDate.bestCostThb, 1237);

  // Explicit window bounds: before 2026-04-01 and on/after 2027-01-01 are notApplicable
  for (const outDate of ['2026-03-31', '2027-01-01']) {
    const outRes = computeBtsPass({ fareTier: 'adult', singleFareThb: '47', weekdayDays: '4', weekendDays: '0', extraTripsPer30d: '2', evaluationDate: outDate });
    assert.equal(outRes.ok, false);
    assert.equal(outRes.actionsAllowed, false);
    assert.equal(outRes.status, 'notApplicable');
  }
  const badDate = computeBtsPass({ fareTier: 'adult', singleFareThb: '47', weekdayDays: '4', weekendDays: '0', extraTripsPer30d: '2', evaluationDate: 'not-a-date' });
  assert.equal(badDate.ok, false);
  assert.equal(badDate.actionsAllowed, false);
  assert.equal(badDate.status, 'invalid');
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html, offlineHTML(), 'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  const release = read('version.js').trim().match(/^const RELEASE = '(v(?:\d{3}|[1-9]\d{3,}))';$/)?.[1];
  assert.ok(release, 'Unrecognized version.js');
  assert.ok(html.includes(read('version.js').trim()));
  const homeUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/?$/;
  const feedbackUrlRe = /^https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?/;
  const staticHtml = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  const badRefs = [];
  for (const m of staticHtml.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
    const tag = m[1].toLowerCase();
    for (const am of m[2].matchAll(/\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi)) {
      const val = (am[2] ?? am[3] ?? am[4] ?? '').trim();
      if (!val || val.startsWith('#') || val.startsWith('data:') || val.startsWith('blob:')) continue;
      if (tag === 'a' && am[1].toLowerCase() === 'href' && (homeUrlRe.test(val) || feedbackUrlRe.test(val))) continue;
      badRefs.push(`${tag}[${am[1]}=${val}]`);
    }
  }
  assert.deepEqual(badRefs, [], 'Unexpected external/local href or src in offline.html');
  assert.doesNotMatch(staticHtml, /google-site-verification/i);
  assert.doesNotMatch(html, /goatcounter/i);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /id="feedback" href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?app=[^"&]+&amp;lang=en"/);
  const indexHtml = read('index.html');
  const fbVerMatch = /https:\/\/peterkuo\.github\.io\/webApps\/feedback\/\?[^"'<>]*?(?:\?|&amp;|&)v=(v\d{3,})/.exec(indexHtml);
  if (fbVerMatch) assert.equal(fbVerMatch[1], release, 'feedback ?v= must match version.js (R142)');
  assert.match(indexHtml, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="moreApps"[\s\S]*?<\/dialog>/);
  assert.doesNotMatch(indexHtml.replace(/<dialog\b[\s\S]*?<\/dialog>/, ''), /id="moreApps"|https:\/\/peterkuo\.github\.io\/webApps\//);
  assert.doesNotMatch(read('style.css'), /@import\b|url\(/i);
  assert.match(indexHtml, /href="\.\/offline\.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {
    document: {
      addEventListener(type, fn) { if (type === 'keydown') keydown = fn; },
      getElementById(id) { assert.equal(id, 'offline'); return { click() { calls++; } }; }
    }
  });
  for (const [ctrlKey, metaKey] of [[false, true], [true, false], [false, false]]) {
    keydown({ ctrlKey, metaKey, key: 's', cancelable: true, preventDefault() {} });
  }
  assert.equal(calls, 2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url), url);
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes browser and installed updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking', 'latest', 'updated', 'updateFailed', 'checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.equal(messages.th.checkUpdate, 'ตรวจสอบอัปเดตและติดตั้ง');
  assert.equal(messages.en.checkUpdate, 'Check for updates and install');
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
  assert.match(messages.th.fixedVersion, /ไม่อัปเดตตัวเองอัตโนมัติ/);
  assert.match(messages.en.fixedVersion, /never updates itself/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true, false]) {
    const link = { href: './offline.html' };
    const urls = [];
    runInNewContext(read('version.js') + '\n' + read('download.js'), {
      document: { getElementById: () => link, addEventListener() {} },
      installedMode: true, window: { caches: {} }, navigator: { serviceWorker: { ready: Promise.resolve({ scope: 'https://example.org/app/' }) } },
      caches: {
        match: async (url, options) => {
          assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
          return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
        }
      },
      URL: { createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; } }
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match: async () => version(installed),
    addAll: async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {
    registration: { scope: 'https://example.org/app/' },
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting() {}, clients: { claim() {} }
  };
  runInNewContext(read('sw.js'), {
    self, Request: class {},
    caches: { open: async () => cache, keys: async () => ['webapp:https://example.org/other/:manual'] },
    fetch: async url => { calls.push(url); return version(online); }
  });
  let ready;
  const event = { waitUntil(p) { ready = p; }, ports: [{ postMessage: n => replies.push(n) }] };
  for (const stage of ['install', 'activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2, 3, 4]) {
    events.message({ ...event, data: 'check-and-update' });
    await ready;
  }
  assert.deepEqual(calls, ['./version.js', './version.js', 'install', './version.js', 'install']);
  assert.deepEqual(replies, [2, 3, null]);
  assert.equal(installed, 3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const [guard, expected] of [[undefined, 0], [() => true, 1], [() => false, 0], [() => { throw Error('busy'); }, 0]]) {
    let checks = 0, reloads = 0;
    const hint = { dataset: { text: 'browserUpdates' } };
    const elements = { update: {}, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
    const document = {
      documentElement: { lang: 'en' }, visibilityState: 'visible',
      getElementById: id => elements[id], querySelector: q => q === '[data-text="browserUpdates"]' ? hint : q === 'dialog' ? { open: true } : null
    };
    const active = {
      postMessage(message, [port]) {
        assert.equal(message, 'check-and-update');
        checks++;
        port.postMessage(10);
      }
    };
    const navigator = { standalone: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } };
    runInNewContext(read('site.js'), {
      document, navigator, messages, RELEASE: 'v009', webAppCanReload: guard,
      matchLanguage: () => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location: { protocol: 'https:', search: '', reload: () => reloads++ }
    });
    assert.equal(hint.dataset.text, 'updates');
    assert.equal(hint.textContent, messages.en.updates);
    assert.equal(checks, 0);
    await elements.update.onclick();
    assert.equal(checks, 1);
    assert.equal(reloads, expected);
    assert.equal(elements.updateStatus.textContent, messages.en.updated);
  }
});

test('reserve extra space below the top inset', () => {
  assert.match(read('index.html'), /viewport-fit=cover/);
  const css = read('style.css');
  assert.match(css, /calc\(env\(safe-area-inset-top,\s*0px\) \+ var\(--top-gap\)\)/);
  assert.match(css, /--top-gap:\s*[1-9]\d*px/);
});

test('localized public directory names (all 18 languages)', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  validateDirectoryNames(names, 'th-bts-mrt-pass');
});

test('browser launches advance independently from installed windows, including offline retries', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2, checks = 0, broken = false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { if (broken) throw Error('offline'); state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), {
    self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => { checks++; return version(online); }
  });
  async function open(search) {
    let result;
    events.fetch({ request: { url: scope + search, mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
    return (await result).text();
  }
  assert.match(await open('?lang=th'), /navigator.standalone/);
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 0);
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 1);
  online = 3; broken = true;
  assert.match(await open('?__launch=browser'), /__assets=browser.*2$/);
  assert.equal(checks, 2);
  broken = false;
  assert.match(await open('?__launch=installed'), /__assets=installed.*1$/);
  assert.equal(checks, 2);
  assert.match(await open('?__launch=browser'), /__assets=browser.*3$/);
  assert.deepEqual(state, { manual: 1, browser: 3 });
});

test('one public GoatCounter visit, isolated from private URLs and offline use', () => {
  const entry = 'https://peterkuo.github.io/th-bts-mrt-pass/';
  const code = read('site.js').split('// Count public page visits only.')[1].split('// End page count.')[0];
  function simulate(url, online = true, frame = false) {
    const hits = [], handlers = new Set();
    const document = {
      visibilityState: 'hidden', title: 'private',
      addEventListener: (_, fn) => handlers.add(fn),
      removeEventListener: (_, fn) => handlers.delete(fn)
    };
    const self = {};
    runInNewContext(code.slice(code.indexOf('\n')), {
      location: new URL(url), navigator: { onLine: online }, window: { self, top: frame ? {} : self },
      document, fetch: (u, options) => { hits.push([new URL(u), options]); return Promise.reject(Error('blocked')); }
    });
    assert.equal(hits.length, 0);
    document.visibilityState = 'visible';
    for (let i = 0; i < 2; i++) for (const fn of handlers) fn();
    return hits;
  }
  for (const suffix of ['?lang=th&room=private#private', 'index.html']) {
    const hits = simulate(entry + suffix);
    assert.equal(hits.length, 1);
    const [[u, options]] = hits;
    assert.equal(u.origin + u.pathname, 'https://taione.goatcounter.com/count');
    assert.deepEqual([...u.searchParams.keys()], ['p', 't', 'rnd']);
    assert.equal(u.searchParams.get('p'), '/th-bts-mrt-pass/');
    assert.equal(u.searchParams.get('t'), 'th-bts-mrt-pass');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.referrerPolicy, 'origin');
  }
  for (const addr of ['file:///th-bts-mrt-pass/index.html', 'http://localhost/th-bts-mrt-pass/',
    'https://example.org/th-bts-mrt-pass/', entry + 'other.html', entry + 'offline.html', entry + 'nested/']) {
    assert.equal(simulate(addr).length, 0);
  }
  assert.equal(simulate(entry, false).length, 0);
  assert.equal(simulate(entry, true, true).length, 0);
});

test('history stays on demand, separate from offline files and automatic upgrades', () => {
  const page = read('index.html'), worker = read('sw.js');
  assert.match(page, /<dialog\b[^>]*aria-labelledby="guide"[\s\S]*?id="versions"[\s\S]*?<\/dialog>/);
  assert.match(page, /src="\.\/versions\.js"/);
  assert.ok(worker.includes("'./versions.js'"));
  assert.doesNotMatch(worker, /\.\/history\//);
  assert.doesNotMatch(read('offline.html'), /id="versions"|\.\/history\/|src="\.\/versions\.js"/);
  for (const t of Object.values(messages)) {
    for (const key of ['pastTitle', 'pastCurrent', 'pastHint', 'openPast', 'savePast', 'pastAll',
      'pastLoading', 'pastEmpty', 'pastUnavailable']) assert.ok(t[key]?.trim(), key);
  }
});

test('archive index is complete, newest first, with isolated, fixed, licensed copies', () => {
  const rows = JSON.parse(read('history/index.json'));
  const blocked = JSON.parse(read('tools/blocked-versions.json'));
  assert.ok(Array.isArray(rows) && Array.isArray(blocked));
  const files = ['index.json'];
  let previous = Infinity;
  for (const version of blocked) assert.match(version, /^v\d{3,}$/);
  for (const { version, date, commit } of rows) {
    assert.match(version, /^v\d{3,}$/);
    assert.ok(!blocked.includes(version), version + ' is blocked');
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(commit, /^[0-9a-f]{40}$/);
    const number = Number(version.slice(1));
    assert.ok(number > 0 && number < previous);
    previous = number;
    const file = version + '.html';
    files.push(file);
    const html = read('history/' + file);
    assert.ok(html.includes("const RELEASE = '" + version + "';"));
    assert.match(html, /Content-Security-Policy.*default-src 'none'/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /serviceWorker|goatcounter|sessionStorage|\bfetch\s*\(/i);
    for (const call of html.matchAll(/(?:localStorage\.\w+|indexedDB\.open)\((.*)/g)) {
      assert.ok(call[1].startsWith("'archive:th-bts-mrt-pass:" + version + ":' + "), file);
    }
  }
  assert.deepEqual(readdirSync('history').sort(), files.sort());
});

test('archive builder refuses networked, unlicensed or unsupported storage copies', () => {
  const html = read('offline.html'), license = read('LICENSE');
  const version = html.match(/const RELEASE = '(v\d+)';/)[1];
  assert.match(fixedHTML(html, version, license), /Content-Security-Policy/);
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>fetch(url)</script></body>'), version, license));
  assert.throws(() => fixedHTML(html, version, ''));
  assert.throws(() => fixedHTML(html.replace('</body>', '<script>localStorage.clear()</script></body>'), version, license));
});

test('preview server allows every local asset referenced by index.html and sw.js', () => {
  const files = new Set();
  const self = { registration: { scope: 'https://example.org/project/' }, addEventListener() {} };
  runInNewContext(read('sw.js') + '\nfor (const f of files) seen.add(f);',
    { self, seen: files, importScripts() {}, RELEASE: 'test' });
  for (const [, url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) files.add(url);
  for (const tag of read('index.html').replace(/<!--[\s\S]*?-->/g, '').matchAll(/<script\b[^>]*>/gi)) {
    const src = /\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(tag[0]);
    if (!src) continue;
    const url = src[1] || src[2] || src[3];
    if (/^(?:https?:|data:|\/\/)/i.test(url)) continue;
    const rel = decodeURIComponent(url.split(/[?#]/)[0]).replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel) && existsSync(rel), 'Missing or blocked local script: ' + rel);
  }
  for (const f of files) {
    if (f === './') continue;
    const rel = f.split(/[?#]/)[0].replace(/^\.\//, '');
    assert.ok(isAllowedPreviewFile(rel), 'preview.mjs must allow ' + rel);
  }
});

test('interactive controls with ids in index.html are wired in scripts', () => {
  const html = read('index.html');
  const scripts = readdirSync('.').filter(f => f.endsWith('.js') && f !== 'sw.js').map(read).join('\n');
  const dialogFormCloseIds = new Set(
    [...html.matchAll(/<form[^>]*method="dialog"[^>]*>[\s\S]*?<\/form>/gi)]
      .flatMap(m => [...m[0].matchAll(/<button\b[^>]*\bid="([^"]+)"/gi)].map(b => b[1]))
  );
  for (const [, tag, id] of html.matchAll(/<(button|select|input)\b[^>]*\bid="([^"]+)"/gi)) {
    if (dialogFormCloseIds.has(id)) continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wired = new RegExp(`(['"\`#])${escaped}\\b`).test(scripts);
    assert.ok(wired, `Orphan <${tag} id="${id}"> in index.html is never referenced by any script`);
  }
});

/**
 * The practice web: a few made-up sites Edge can open (an intranet, a search engine, a weather
 * site, a real and a fake sign-in page, a scam pop-up). Pages are data, drawn by Edge.tsx.
 */

export interface DownloadSpec {
  name: string;
  /** KB */
  size: number;
  /** Edge warns about programs from unknown sites */
  risky?: boolean;
  body?: string;
}

export type Block =
  | { t: 'h1' | 'h2' | 'p' | 'note'; text: string }
  | { t: 'links'; items: { text: string; url?: string; download?: DownloadSpec; note?: string }[] }
  | { t: 'result'; ad?: boolean; title: string; url: string; display: string; text: string }
  | { t: 'tiles'; items: { text: string; color: string; url?: string }[] }
  | { t: 'signin'; fake?: boolean }
  | { t: 'pdf'; pages: string[] }
  | { t: 'newtab' }
  | { t: 'weather' }
  | { t: 'install' };

export interface Page {
  title: string;
  blocks: Block[];
  /** Show the cookie banner until the learner chooses */
  cookies?: boolean;
  /** A full-page scam warning */
  scam?: boolean;
  /** Not found */
  missing?: boolean;
  /** A page in another language: its English version, for Translate */
  lang?: string;
  english?: Block[];
  /** Adverts and menus around the article, which Immersive Reader removes */
  clutter?: string[];
}

export const INTRANET = 'https://intranet.factory.example';
export const OFFICE = 'https://www.office.com';
export const SEARCH = 'https://www.bing.com/search?q=';
export const WEATHER = 'https://www.weather.example';
export const REAL_SIGNIN = 'https://login.microsoftonline.com/common/oauth2/authorize';
export const FAKE_SIGNIN = 'https://microsoft-login.account-verify.co/secure/signin';
export const SCAM = 'https://pc-support-alert.example/warning';
export const MANUALS_AD = 'https://fastmanuals-download.xyz/sewing';
export const MAKER = 'https://support.stitchmaster.example/manuals';
export const NEWTAB = 'edge://newtab';
export const OUTPUT = `${INTRANET}/output/november`;
export const TARGETS = `${INTRANET}/targets/december`;
export const ARTICLE = 'https://www.stitchnews.example/line-balancing';
export const NEEDLES_DE = 'https://www.nadelwerk.example/nadeln';

export const MANUAL: DownloadSpec = { name: 'Machine manual.pdf', size: 2458, body: 'StitchMaster SM-900 lockstitch machine: threading, needle sizes, oiling and safety.' };
export const SAFETY_PDF: DownloadSpec = { name: 'Safety procedures.pdf', size: 860, body: 'Factory safety procedures: fire exits, first aid, chemical handling.' };
export const PRICES: DownloadSpec = { name: 'Supplier price list.xlsx', size: 180 };
export const PHOTOS: DownloadSpec = { name: 'Training photos.zip', size: 34816 };
export const MAKER_MANUAL: DownloadSpec = { name: 'SM-900 user manual.pdf', size: 3120, body: 'StitchMaster SM-900 user manual from the maker: setting up, threading, maintenance.' };
export const DOWNLOADER: DownloadSpec = { name: 'ManualDownloader_setup.exe', size: 5400, risky: true };

/** The address Edge shows for a file on this computer. */
export const fileUrl = (path: string) => `file:///${encodeURIComponent(path).replace(/%2F/g, '/')}`;

/** Is this text a web address rather than a search? */
export const looksLikeUrl = (s: string) => /^(https?:\/\/|edge:\/\/|file:\/\/)/i.test(s.trim()) || (/^[^\s]+\.[a-z]{2,}(\/\S*)?$/i.test(s.trim()) && !s.includes(' '));

export function normalizeUrl(s: string): string {
  const t = s.trim();
  if (/^(https?|edge|file):\/\//i.test(t)) return t;
  return `https://${t}`;
}

/** The domain that owns a site: the part just before the first single slash. */
export function hostOf(url: string): string {
  const m = /^[a-z]+:\/\/([^/?#]+)/i.exec(url);
  return m ? m[1].toLowerCase() : url;
}

const strip = (u: string) => u.replace(/\/+$/, '').toLowerCase();

export function pageFor(url: string): Page {
  const u = strip(url);
  if (u === NEWTAB) return { title: 'New tab', blocks: [{ t: 'newtab' }] };
  if (u.startsWith(strip(SEARCH)) || u.startsWith('https://bing.com/search?q=')) return searchPage(decodeURIComponent(url.slice(url.indexOf('?q=') + 3)).replace(/\+/g, ' '));
  if (u.startsWith('file://')) {
    const name = decodeURIComponent(url.slice(url.lastIndexOf('/') + 1));
    return { title: name, blocks: [{ t: 'pdf', pages: [] }] };
  }
  switch (u) {
    case strip(INTRANET):
    case 'https://intranet.factory.example/home':
      return {
        title: 'Factory intranet',
        blocks: [
          { t: 'h1', text: 'Factory intranet' },
          { t: 'p', text: 'News, documents and forms for everyone at the factory.' },
          {
            t: 'links',
            items: [
              { text: 'Documents and manuals', url: `${INTRANET}/documents` },
              { text: 'Safety rules', url: `${INTRANET}/safety` },
              { text: 'IT help', url: `${INTRANET}/it-help` },
            ],
          },
          { t: 'h2', text: 'News' },
          { t: 'p', text: 'December line targets are on the board in the canteen. New sewing machines arrive on Line 3 next week.' },
        ],
      };
    case `${strip(INTRANET)}/documents`:
      return {
        title: 'Documents and manuals - Factory intranet',
        blocks: [
          { t: 'h1', text: 'Documents and manuals' },
          { t: 'p', text: 'Click a file to download it.' },
          {
            t: 'links',
            items: [
              { text: 'Machine manual.pdf', download: MANUAL, note: 'PDF · 2.4 MB' },
              { text: 'Safety procedures.pdf', download: SAFETY_PDF, note: 'PDF · 860 KB' },
              { text: 'Supplier price list.xlsx', download: PRICES, note: 'Excel · 180 KB' },
              { text: 'Training photos.zip', download: PHOTOS, note: 'ZIP · 34 MB' },
            ],
          },
        ],
      };
    case `${strip(INTRANET)}/safety`:
      return {
        title: 'Safety rules - Factory intranet',
        blocks: [
          { t: 'h1', text: 'Safety rules' },
          { t: 'p', text: '1. Keep fire exits and aisles clear at all times.' },
          { t: 'p', text: '2. Switch off a machine before changing the needle or clearing a jam.' },
          { t: 'p', text: '3. Report spills, damaged cables and missing guards to your supervisor straight away.' },
          { t: 'p', text: '4. Know where the first aid box and the nearest fire extinguisher are.' },
        ],
      };
    case `${strip(INTRANET)}/it-help`:
      return {
        title: 'IT help - Factory intranet',
        blocks: [
          { t: 'h1', text: 'IT help' },
          { t: 'p', text: 'Message the IT Help Desk in Teams. Say what you were doing, paste a screenshot of the error, and say whether others have the same problem.' },
          { t: 'note', text: 'IT will never ask for your password or a sign-in code.' },
        ],
      };
    case strip(OUTPUT):
      return {
        title: 'November output - Factory intranet',
        blocks: [
          { t: 'h1', text: 'November output by line' },
          { t: 'p', text: 'L01: 97% of target. L02: 85% of target, held back by two needle guard faults. L03: 101% of target.' },
          { t: 'p', text: 'Total output: 58,240 pieces.' },
        ],
      };
    case strip(TARGETS):
      return {
        title: 'December targets - Factory intranet',
        blocks: [
          { t: 'h1', text: 'December targets by line' },
          { t: 'p', text: 'L01: 1,220 pieces a day. L02: 1,150 pieces a day until the new guards are fitted. L03: 1,040 pieces a day.' },
          { t: 'p', text: 'Total target: 60,000 pieces.' },
        ],
      };
    case strip(ARTICLE):
      return {
        title: 'Line balancing in five steps - Stitch News',
        clutter: ['SUBSCRIBE NOW: 50% off!', 'You won’t believe these sewing hacks', 'Sponsored: Win a new machine'],
        blocks: [
          { t: 'h1', text: 'Line balancing in five steps' },
          { t: 'p', text: 'A balanced line gives every operator about the same amount of work, so pieces flow without piling up.' },
          { t: 'p', text: 'Time each operation, find the slowest one, and share its work before you ask anyone to go faster.' },
          { t: 'p', text: 'Check again after a week: people get quicker, and the slowest step moves somewhere else.' },
        ],
      };
    case strip(NEEDLES_DE):
      return {
        title: 'Nadelgrößen - Nadelwerk',
        lang: 'German',
        blocks: [
          { t: 'h1', text: 'Die richtige Nadelgröße' },
          { t: 'p', text: 'Wechseln Sie die Nadel nach acht Stunden Nähzeit.' },
          { t: 'p', text: 'Größe 60 bis 75 für feine Stoffe, 80 bis 90 für Baumwolle, 100 bis 110 für Jeans.' },
        ],
        english: [
          { t: 'h1', text: 'The right needle size' },
          { t: 'p', text: 'Change the needle after eight hours of sewing.' },
          { t: 'p', text: 'Size 60 to 75 for fine fabrics, 80 to 90 for cotton, 100 to 110 for denim.' },
        ],
      };
    case strip(OFFICE):
    case 'https://office.com':
      return {
        title: 'Microsoft 365',
        blocks: [
          { t: 'h1', text: 'Good morning, Sam' },
          {
            t: 'tiles',
            items: [
              { text: 'Outlook', color: '#0f6cbd' },
              { text: 'Teams', color: '#5059c9' },
              { text: 'Word', color: '#185abd' },
              { text: 'Excel', color: '#107c41' },
              { text: 'PowerPoint', color: '#c43e1c' },
              { text: 'OneDrive', color: '#0364b8' },
            ],
          },
          { t: 'p', text: 'Recent: 2026-11 Line Output Report.docx · Downtime Log.xlsx' },
        ],
      };
    case strip(WEATHER):
      return { title: 'Weather - Colombo', cookies: true, blocks: [{ t: 'weather' }] };
    case strip(REAL_SIGNIN):
      return { title: 'Sign in to your account', blocks: [{ t: 'signin' }] };
    case strip(FAKE_SIGNIN):
      return { title: 'Sign in to your account', blocks: [{ t: 'signin', fake: true }] };
    case strip(SCAM):
      return { title: 'Security warning', scam: true, blocks: [] };
    case strip(MANUALS_AD):
      return {
        title: 'Free manuals download',
        blocks: [{ t: 'h1', text: 'FREE MANUALS - DOWNLOAD NOW!!!' }, { t: 'install' }, { t: 'links', items: [{ text: 'Download ManualDownloader', download: DOWNLOADER, note: 'Required to view manuals' }] }],
      };
    case strip(MAKER):
      return {
        title: 'Manuals - StitchMaster support',
        blocks: [
          { t: 'h1', text: 'StitchMaster support: manuals' },
          { t: 'p', text: 'User manuals for StitchMaster industrial sewing machines.' },
          { t: 'links', items: [{ text: 'SM-900 user manual.pdf', download: MAKER_MANUAL, note: 'PDF · 3.0 MB' }] },
        ],
      };
  }
  return { title: "Hmm… can't reach this page", missing: true, blocks: [] };
}

function searchPage(q: string): Page {
  const s = q.toLowerCase();
  const blocks: Block[] = [];
  if (/manual|sewing machine|sm-900|stitchmaster/.test(s)) {
    blocks.push(
      { t: 'result', ad: true, title: 'Free Manuals Download - All Brands, Instant PDF', url: MANUALS_AD, display: 'fastmanuals-download.xyz', text: 'Download any manual free. Install our downloader to get started.' },
      { t: 'result', title: 'SM-900 user manual - StitchMaster support', url: MAKER, display: 'support.stitchmaster.example › manuals', text: 'Official user manuals for StitchMaster industrial sewing machines, as PDF.' },
      { t: 'result', title: 'Documents and manuals - Factory intranet', url: `${INTRANET}/documents`, display: 'intranet.factory.example › documents', text: 'Machine manual, safety procedures and other factory documents.' },
    );
  }
  if (/needle/.test(s)) {
    blocks.push(
      { t: 'result', ad: true, title: 'Needles - Huge Sale - 70% Off Today Only', url: 'https://cheap-needles-deal.example', display: 'cheap-needles-deal.example', text: 'Limited offer! Buy now before it ends.' },
      { t: 'result', title: 'Choosing the right sewing machine needle size', url: MAKER, display: 'support.stitchmaster.example › manuals', text: 'Needle sizes from 60/8 for fine fabric to 110/18 for denim, and when to change them.' },
    );
  }
  if (/office|microsoft 365|outlook/.test(s)) blocks.push({ t: 'result', title: 'Microsoft 365 - sign in', url: OFFICE, display: 'www.office.com', text: 'Outlook, Teams, Word, Excel, PowerPoint and OneDrive.' });
  if (/weather|colombo|rain/.test(s)) blocks.push({ t: 'result', title: 'Colombo weather today', url: WEATHER, display: 'www.weather.example', text: '31° · Showers this afternoon.' });
  if (/intranet|safety|factory/.test(s))
    blocks.push(
      { t: 'result', title: 'Factory intranet', url: INTRANET, display: 'intranet.factory.example', text: 'News, documents and forms for everyone at the factory.' },
      { t: 'result', title: 'Safety rules - Factory intranet', url: `${INTRANET}/safety`, display: 'intranet.factory.example › safety', text: 'Fire exits, machines, spills and first aid.' },
    );
  if (!blocks.length) blocks.push({ t: 'p', text: `There are no results for “${q}” in the practice web. Try: sewing machine manual pdf, needle sizes, weather, factory intranet.` });
  return { title: `${q} - Search`, blocks: [{ t: 'h2', text: q }, ...blocks] };
}

export const isSearchUrl = (u: string) => u.toLowerCase().startsWith(SEARCH.toLowerCase());
export const searchUrl = (q: string) => SEARCH + encodeURIComponent(q.trim()).replace(/%20/g, '+');

export interface Site {
  basePath: string;
  addresses: string[];
}

const VIRTUAL_HOST = 'https://site.invalid';
const SINGLE_REFERENCE = /\s(?:href|src|content)="([^"]*)"/g;
const SRCSET = /\ssrcset="([^"]*)"/g;
const CSS_URL = /url\(\s*['"]?([^'")]+)/g;

export function findBrokenLinks(sources: Map<string, string>, files: Set<string>, site: Site): string[] {
  const findings: string[] = [];
  for (const [path, source] of sources) {
    const isPage = path.endsWith('.html');
    const pageUrl = new URL(path, VIRTUAL_HOST + site.basePath);
    const base = isPage ? source.match(/<base href="([^"]*)"/)?.[1] : undefined;
    const baseUrl = base === undefined ? pageUrl : new URL(base, pageUrl);
    for (const reference of isPage ? htmlReferences(source, site) : cssReferences(source)) {
      const own = site.addresses.find((address) => reference.startsWith(address));
      const url = own === undefined
        ? new URL(reference, reference.startsWith('#') ? pageUrl : baseUrl)
        : new URL(reference.slice(own.length), VIRTUAL_HOST + site.basePath);
      if (url.origin !== VIRTUAL_HOST) continue;
      const file = url.pathname.startsWith(site.basePath) ? url.pathname.slice(site.basePath.length) || 'index.html' : undefined;
      if (file === undefined || !files.has(file)) {
        findings.push(`${path}: ${reference} has no file`);
      } else if (url.hash && !sources.get(file)?.includes(` id="${url.hash.slice(1)}"`)) {
        findings.push(`${path}: ${reference} has no anchor`);
      }
    }
  }
  return findings;
}

function htmlReferences(source: string, site: Site): string[] {
  const single = [...source.matchAll(SINGLE_REFERENCE)]
    .filter(([attribute, value]) => !attribute.startsWith(' content') || site.addresses.some((address) => value.startsWith(address)))
    .map(([, value]) => value);
  const sets = [...source.matchAll(SRCSET)]
    .flatMap(([, value]) => value.startsWith('data:') ? [] : value.split(',').map((entry) => entry.trim().split(/\s+/)[0]));
  return [...single, ...sets];
}

function cssReferences(source: string): string[] {
  return [...source.matchAll(CSS_URL)].map(([, value]) => value);
}

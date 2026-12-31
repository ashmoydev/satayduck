// Reads the title and thumbnail that a page offers for link previews.
// This runs when the site is built, not in the visitor's browser.
export interface Preview {
  title?: string;
  image?: string;
}

// Remembers results, so each article is only fetched once per run.
const cache = new Map<string, Promise<Preview>>();

export function getPreview(url: string): Promise<Preview> {
  let preview = cache.get(url);
  if (!preview) {
    preview = fetchPreview(url);
    cache.set(url, preview);
  }
  return preview;
}

async function fetchPreview(url: string): Promise<Preview> {
  try {
    const response = await fetch(url, {
      headers: { accept: "text/html", "user-agent": "satayduck-link-preview" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`the site answered ${response.status}`);
    return readPreview(await response.text(), response.url || url);
  } catch (error) {
    // One unavailable article shouldn't stop the whole site from building.
    const reason = error instanceof Error ? error.message : String(error);
    console.warn(`[news] No preview for ${url}: ${reason}`);
    return {};
  }
}

/** Finds the preview details in a page's HTML. */
export function readPreview(html: string, pageUrl: string): Preview {
  const meta = new Map<string, string>();

  for (const [tag] of html.matchAll(/<meta\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi)) {
    const attributes = new Map<string, string>();
    for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) {
      attributes.set(match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? "");
    }
    const name = (attributes.get("property") ?? attributes.get("name"))?.toLowerCase();
    const content = decode(attributes.get("content") ?? "");
    if (name && content && !meta.has(name)) meta.set(name, content);
  }

  const pageTitle = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1];

  return {
    title: meta.get("og:title") ?? meta.get("twitter:title") ?? (decode(pageTitle ?? "") || undefined),
    image: secureUrl(meta.get("og:image") ?? meta.get("twitter:image"), pageUrl),
  };
}

/** Makes a full address, and skips any image that isn't on https. */
function secureUrl(address: string | undefined, pageUrl: string): string | undefined {
  if (!address) return undefined;
  try {
    const full = new URL(address, pageUrl);
    return full.protocol === "https:" ? full.href : undefined;
  } catch {
    return undefined;
  }
}

/** Turns codes such as &amp; and &#39; back into normal characters. */
function decode(text: string): string {
  const named: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
    lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", hellip: "…",
  };
  return text
    .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, code: string) => {
      if (!code.startsWith("#")) return named[code.toLowerCase()] ?? whole;
      const number = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return number <= 0x10ffff ? String.fromCodePoint(number) : whole;
    })
    .replace(/\s+/g, " ")
    .trim();
}

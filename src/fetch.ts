const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

export async function fetchTemplate(url: string): Promise<string> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`invalid template URL: ${url}`);
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    throw new Error(`unsupported protocol: ${parsed.protocol}`);
  }

  const response = await fetch(parsed, { redirect: 'follow' });
  if (!response.ok) {
    throw new Error(`template request failed: ${response.status}`);
  }
  return await response.text();
}

export class MissingEnvError extends Error {
  missing: string[];

  constructor(missing: string[]) {
    super(`missing environment variables: ${missing.join(', ')}`);
    this.name = 'MissingEnvError';
    this.missing = missing;
  }
}

export interface RenderOptions {
  strict?: boolean;
}

export interface RenderResult {
  output: string;
  missing: string[];
}

const PLACEHOLDER = /\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-([^}]*))?\}/g;

function resolveValue(
  env: Record<string, string | undefined>,
  key: string,
  fallback: string | undefined,
): string | undefined {
  const value = env[key];
  if (value !== undefined) {
    return value;
  }
  return fallback;
}

export function findPlaceholders(template: string): string[] {
  const names = new Set<string>();
  for (const match of template.matchAll(PLACEHOLDER)) {
    names.add(match[1]);
  }
  return [...names];
}

export function renderTemplate(
  template: string,
  env: Record<string, string | undefined>,
  options: RenderOptions = {},
): RenderResult {
  const missing = new Set<string>();
  const output = template.replace(PLACEHOLDER, (match, key: string, fallback: string | undefined) => {
    const value = resolveValue(env, key, fallback);
    if (value !== undefined) {
      return value;
    }
    missing.add(key);
    return options.strict ? match : '';
  });

  const missingNames = [...missing];
  if (options.strict && missingNames.length > 0) {
    throw new MissingEnvError(missingNames);
  }

  return { output, missing: missingNames };
}

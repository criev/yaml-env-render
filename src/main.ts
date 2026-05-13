import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { fetchTemplate } from './fetch.ts';
import { MissingEnvError, renderTemplate } from './render.ts';

const USAGE = `yamlgen <template.yml> [options]

Options:
  --strict        fail when a placeholder has no value
  --url <url>     fetch the template over HTTP(S)
  -h, --help      show this message`;

function printUsage(): void {
  console.log(USAGE);
}

async function loadTemplate(positionals: string[], url: string | undefined): Promise<string> {
  if (url) {
    return fetchTemplate(url);
  }
  const file = positionals[0];
  if (!file) {
    throw new Error('template path or --url is required');
  }
  return readFile(file, 'utf8');
}

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      strict: { type: 'boolean', default: false },
      url: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (values.help) {
    printUsage();
    return 0;
  }

  try {
    const template = await loadTemplate(positionals, values.url);
    const result = renderTemplate(template, process.env, { strict: values.strict });
    process.stdout.write(result.output);
    if (result.missing.length > 0) {
      console.error(`missing variables replaced with empty strings: ${result.missing.join(', ')}`);
    }
    return 0;
  } catch (error) {
    if (error instanceof MissingEnvError) {
      console.error(error.message);
      return 1;
    }
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    return 2;
  }
}

const exitCode = await main(process.argv.slice(2));
process.exitCode = exitCode;

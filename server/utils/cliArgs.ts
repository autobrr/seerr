import { parseArgs } from 'util';

const USAGE = `Usage: seerr [options]

Options:
  -p, --port <port>       Port to listen on (env: PORT, default: 5055)
  -H, --host <host>       Host/address to bind to (env: HOST)
  -b, --base-url <path>   Base URL subpath, e.g. /seerr (env: BASE_URL)
  -c, --config <dir>      Configuration directory (env: CONFIG_DIRECTORY)
  -v, --version           Print version and exit
  -h, --help              Show this help message and exit
`;

export interface ParsedCliResult {
  help: boolean;
  version: boolean;
  port?: string;
  host?: string;
  baseUrl?: string;
  config?: string;
}

export function parseCliArgs(argv: string[]): ParsedCliResult {
  const { values } = parseArgs({
    args: argv,
    strict: false,
    options: {
      port: { type: 'string', short: 'p' },
      host: { type: 'string', short: 'H' },
      'base-url': { type: 'string', short: 'b' },
      config: { type: 'string', short: 'c' },
      version: { type: 'boolean', short: 'v' },
      help: { type: 'boolean', short: 'h' },
    },
  });

  return {
    help: Boolean(values.help),
    version: Boolean(values.version),
    port: typeof values.port === 'string' ? values.port : undefined,
    host: typeof values.host === 'string' ? values.host : undefined,
    baseUrl:
      typeof values['base-url'] === 'string' ? values['base-url'] : undefined,
    config: typeof values.config === 'string' ? values.config : undefined,
  };
}

export function applyCliArgs(argv: string[] = process.argv.slice(2)): void {
  const parsed = parseCliArgs(argv);

  if (parsed.help) {
    process.stdout.write(USAGE);
    process.exit(0);
  }

  if (parsed.version) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getAppVersion } = require('@server/utils/appVersion');
    process.stdout.write(`${getAppVersion()}\n`);
    process.exit(0);
  }

  if (parsed.port) {
    process.env.PORT = parsed.port;
  }
  if (parsed.host) {
    process.env.HOST = parsed.host;
  }
  if (parsed.baseUrl !== undefined) {
    process.env.BASE_URL = parsed.baseUrl;
  }
  if (parsed.config) {
    process.env.CONFIG_DIRECTORY = parsed.config;
  }
}

if (process.env.NODE_ENV !== 'test') {
  applyCliArgs();
}

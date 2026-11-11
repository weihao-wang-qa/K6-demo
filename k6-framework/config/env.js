
const ENV_CONFIG = {
dev: {BASE_URL :'https://quickpizza.grafana.com', },
prod:{BASE_URL :'https://quickpizza.grafana.com', }
}

const CURRENT_ENV = __ENV.ENV || 'dev';

if (!ENV_CONFIG[CURRENT_ENV]) {
    throw new Error(`Unknown environment: ${CURRENT_ENV}`);
}

export const config = ENV_CONFIG[CURRENT_ENV];

export const BASE_URL = config.BASE_URL;
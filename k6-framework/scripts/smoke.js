import { sleep } from 'k6';
import { smokeOptions } from '../config/options.js';
import { getUser } from '../services/user_service.js';
import { checkStatus } from '../utils/checks.js';

export const options = smokeOptions;

export default function () {
    const response = getUser();
    console.log(`GET /login status=${response.status} error=${response.error || ''} body=${response.body?.slice(0, 300)}`);

    checkStatus(response, 200);

    sleep(1);
}

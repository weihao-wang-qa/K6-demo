import { sleep } from 'k6';
import { smokeOptions } from '../config/options.js';
import { getUser } from '../services/user_service.js';
import { checkStatus } from '../utils/checks.js';

export const options = smokeOptions;

export default function () {
    const response = getUser();

    checkStatus(response, 200);

    sleep(1);
}

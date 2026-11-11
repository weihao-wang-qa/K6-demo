import { get } from '../utils/request.js';

export function getUser() {
    return get('/login');
    console.log(`GET /login status=${response.status} error=${response.error || ''}`);
}

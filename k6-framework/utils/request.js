import http from 'k6/http';
import { BASE_URL } from '../config/env.js';

export function get(path, params = {}) {
    return http.get(`${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`, params);
}

export function post(path, body, params = {}) {
    return http.post(
        `${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`,
        JSON.stringify(body),
        {
            headers: { 'Content-Type': 'application/json' },
            ...params,
        }
    );
}

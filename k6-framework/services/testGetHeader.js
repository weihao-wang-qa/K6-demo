import http from 'k6/http'
import { BASE_URL } from '../config/env.js';

export function LoginWithHeader() {
    const path = '/login'
    const headers = {
        "Content-Type":"text/html; charset=utf-8"
    }
    return http.get(`${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`, {headers});
}
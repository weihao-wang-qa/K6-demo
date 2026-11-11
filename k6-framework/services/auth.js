import http from 'k6/http';
import { BASE_URL } from '../config/env.js';

export function Login ( user , password ) {
    const path = '/api/users/token/login?set_cookie=true';

    const headers = {
        "Content-Type":"application/json"
    };

    const body = JSON.stringify({
        "username": user,
        "password": password
    });

    const tags = {
            interface: 'Login',
            module: 'login'

        };



    return http.post(`${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`, body,{headers, tags});
}
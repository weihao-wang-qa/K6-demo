import http from 'k6/http';
import { BASE_URL } from '../config/env.js';

export function Login ( user , password ) {
    const path = '/api/users/token/login?set_cookie=true'
    const headers = {
        "Content-Type":"application/json",
        "set-cookie": "qp_user_token=abcdef0123456789; Path=/; SameSite=Strict"

    }
    const body = JSON.stringify({
        "username": user,
        "password": password
    })


    return http.post(`${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`, body,{headers});
}
import http from 'k6/http';
import { BASE_URL } from '../config/env.js';

export function get(path,token,params = {}) {
    const options = {
        ...params,
        headers :{
         "cookie": `qp_user_token=${token}`,
          ...params.headers
        }
    }
    return http.get(`${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`, options);
}

export function post(path, body,token, params = {}) {

    const options = {
        ...params,
        headers :{
            "cookie": `qp_user_token=${token}`,
            'content-type': 'application/json',
            ...params.headers
        }
    }

    return http.post(
        `${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`,
        JSON.stringify(body),
        options
    );
}

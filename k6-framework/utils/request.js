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

function buildUrl(path) {
    return `${BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

function buildBatchParams(token, params = {}, isJson = false) {
    return {
        ...params,
        headers: {
            cookie: `qp_user_token=${token}`,
            ...(isJson ? { 'content-type': 'application/json' } : {}),
            ...params.headers,
        },
    };
}

/**
 * 并发发送多个 HTTP 请求，可在同一个 batch 中混合 GET、POST、PUT、PATCH、DELETE。
 * 每个请求使用 { method, path, body?, params? }；params 可提供 tags 或自定义 headers。
 *
 * @example
 * const responses = batchRequest({
 *   ratings: { method: 'GET', path: '/api/ratings' },
 *   saveRecord: { method: 'POST', path: '/api/records', body: { productId: 1 } },
 * }, token);
 * responses.ratings.status;
 */
export function batchRequest(requests, token) {
    const batchRequests = {};

    Object.entries(requests).forEach(([name, config]) => {
        const method = (config.method || 'GET').toUpperCase();
        const hasBody = config.body !== undefined;
        const request = {
            method,
            url: buildUrl(config.path),
            params: buildBatchParams(token, config.params, hasBody),
        };

        if (hasBody) {
            request.body = typeof config.body === 'string'
                ? config.body
                : JSON.stringify(config.body);
        }

        batchRequests[name] = request;
    });

    return http.batch(batchRequests);
}

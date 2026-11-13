import http from 'k6/http';
import grpc from 'k6/net/grpc';
import ws from 'k6/ws';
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

/**
 * 创建并加载 gRPC client。请在 init context（脚本顶层）调用；proto 的加载不能在
 * default function / VU 函数中进行。
 *
 * @example
 * const ratingClient = createGrpcClient('./proto/rating.proto', ['../proto']);
 *
 * export default function () {
 *   ratingClient.connect(__ENV.GRPC_HOST, { plaintext: true });
 *   const response = grpcRequest(ratingClient, 'rating.RatingService/GetRating', { id: 1 });
 *   ratingClient.close();
 * }
 */
export function createGrpcClient(protoFiles, importPaths = []) {
    const client = new grpc.Client();
    const files = Array.isArray(protoFiles) ? protoFiles : [protoFiles];
    client.load(importPaths, ...files);
    return client;
}

/**
 * 调用一个 gRPC unary RPC。连接由调用方控制，便于一个 VU 复用同一条 gRPC 连接。
 * token 会作为 cookie metadata 发送；也可以用 params.metadata 覆盖或扩展 metadata。
 */
export function grpcRequest(client, method, payload, token, params = {}) {
    const metadata = {
        ...(token ? { cookie: `qp_user_token=${token}` } : {}),
        ...params.metadata,
    };

    return client.invoke(method, payload, {
        ...params,
        metadata,
    });
}

function buildWebSocketUrl(path) {
    const wsBaseUrl = BASE_URL.replace(/^http/i, 'ws').replace(/\/+$/, '');
    return `${wsBaseUrl}/${path.replace(/^\/+/, '')}`;
}

/**
 * 建立 WebSocket 连接并注册常用事件。k6 的 ws.connect 是同步且会持续到 socket 关闭，
 * 因此通常应在 onOpen 中 send，在收到预期消息后由 onMessage 调用 socket.close()。
 *
 * @example
 * webSocketRequest('/ws/chat', token, {
 *   onOpen: (socket) => socket.send(JSON.stringify({ type: 'subscribe' })),
 *   onMessage: (message, socket) => socket.close(),
 * });
 */
export function webSocketRequest(path, token, handlers = {}, params = {}) {
    const options = {
        ...params,
        headers: {
            ...(token ? { cookie: `qp_user_token=${token}` } : {}),
            ...params.headers,
        },
    };

    return ws.connect(buildWebSocketUrl(path), options, (socket) => {
        socket.on('open', () => handlers.onOpen?.(socket));
        socket.on('message', (message) => handlers.onMessage?.(message, socket));
        socket.on('error', (error) => handlers.onError?.(error, socket));
        socket.on('close', () => handlers.onClose?.(socket));
        socket.on('ping', () => handlers.onPing?.(socket));
        socket.on('pong', () => handlers.onPong?.(socket));
    });
}

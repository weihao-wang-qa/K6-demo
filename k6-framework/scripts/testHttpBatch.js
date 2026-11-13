import http from 'k6/http';
import { check, group } from 'k6';
import { BASE_URL } from '../config/env.js';

// 假设已经通过登录拿到了 token
group('UserHome', function () {
    const headers = {
        cookie: `qp_user_token=${token}`,
    };

    const responses = http.batch({
        profile: {
            method: 'GET',
            url: `${BASE_URL}/api/profile`,
            params: {
                headers,
                tags: {
                    interface: 'get_profile',
                    module: 'user',
                },
            },
        },

        ratings: {
            method: 'GET',
            url: `${BASE_URL}/api/ratings`,
            params: {
                headers,
                tags: {
                    interface: 'get_rating',
                    module: 'rating',
                },
            },
        },

        orders: {
            method: 'GET',
            url: `${BASE_URL}/api/orders`,
            params: {
                headers,
                tags: {
                    interface: 'get_orders',
                    module: 'order',
                },
            },
        },
    });

    // 按名称取回各自的 Response
    check(responses.profile, {
        'profile status is 200': (res) => res.status === 200,
    });

    check(responses.ratings, {
        'ratings status is 200': (res) => res.status === 200,
    });

    check(responses.orders, {
        'orders status is 200': (res) => res.status === 200,
    });
});
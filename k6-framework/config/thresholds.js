export const basicThresholds = {
        http_req_duration:['p(95)<800'],
        http_req_failed:['rate<0.01'],
        http_req_waiting:['p(95)<800'],
     
};


export const ratingThresholds = {
        http_req_duration:['p(95)<800'],
        http_req_failed:['rate<0.01'],
        http_req_waiting:['p(95)<800'],
        'http_req_failed{group:::login}': ['rate<0.01'],
        'http_req_failed{group:::Rating}': ['rate<0.01'],
        'http_req_duration{interface:get_rating}': ['p(95)<800'],
        'http_req_duration{group:::Rating}': ['p(95)<800'],
        'group_duration{group:::Rating}': ['p(95)<800'],
        'http_req_duration{interface:Login}': ['p(95)<800'],
        'http_req_duration{group:::login}': ['p(95)<800'],
        'group_duration{group:::login}': ['p(95)<800'],
        'business_tps{transaction:login}': ['rate>1.9'],
        'business_tps{transaction:get_rating}': ['rate>1.9'],
        'business_success{business:Rating}': ['rate>0.99'],
        'business_success{business:login}': ['rate>0.99'],
        dropped_iterations: ['count==0'],
     
};
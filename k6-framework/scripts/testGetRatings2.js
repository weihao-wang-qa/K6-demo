import { check } from 'k6';
import  { GetRating }  from '../services/GetRating.js';
import { users } from '../data/loginData.js';
import { checkStatus } from '../utils/checks.js';
import { tryParseJson } from '../utils/checks.js';
import { Login } from '../services/auth.js';


export const options = {
     scenarios:{
        splike:{
            executor:'ramping-arrival-rate',
            startRate:1,
            timeUnit:'1s',
            stages:[
            {duration:'10s',target:1},
            {duration:'10s',target:2},
            {duration:'10s',target:1},
            ],
            preAllocatedVUs: 2,
            maxVUs:3
        }
     },
     thresholds:{
        http_req_duration:['p(95)<800'],
        http_req_failed:['rate<0.01'],
        http_req_waiting:['p(95)<800'],
     }
};


export default function (tokens) {
    const userInfo = users[(__VU - 1) % users.length];
    const response1 = Login(userInfo.uid, userInfo.password);
    checkStatus(response1, 200);
     if (response1.status !== 200) {
            throw new Error(`Login failed for ${userInfo.uid}: status ${response.status}`);
        }

    const body = tryParseJson(response1);

    if (!body?.token) {
            throw new Error(`Login response for ${userInfo.uid} did not contain a token`);
        }

    const token = body.token;
     
    const response2 = GetRating(token);

    checkStatus(response2, 200);
    const json = tryParseJson(response2)
    check(response2,{
        "ratings is present": () =>  Array.isArray(json?.ratings)
    })
}


import { check , group } from 'k6';
import  { GetRating }  from '../services/GetRating.js';
import { users } from '../data/loginData.js';
import { checkStatus } from '../utils/checks.js';
import { tryParseJson } from '../utils/checks.js';
import { Login } from '../services/auth.js';


export const options = {
     scenarios:{
        splike:{
            executor:'constant-arrival-rate',
            rate:2,
            timeUnit:'1s',
            duration:'1m',
            preAllocatedVUs: 2,
            maxVUs:3
        }
     },
     thresholds:{
        http_req_duration:['p(95)<800'],
        http_req_failed:['rate<0.01'],
        http_req_waiting:['p(95)<800'],
        'http_req_duration{interface:get_rating}': ['p(95)<800'],
        'http_req_duration{group:::Rating}': ['p(95)<800'],
        'http_req_duration{interface:Login}': ['p(95)<800'],
        'http_req_duration{group:::login}': ['p(95)<800'],
     }
};


export default function (tokens) {
    const userInfo = users[(__VU - 1) % users.length];
    let token;
    group("login",function(){
         const response1 = Login(userInfo.uid, userInfo.password);
        checkStatus(response1, 200);
        if (response1.status !== 200) {
                throw new Error(`Login failed for ${userInfo.uid}: status ${response1.status}`);
            }

        const body = tryParseJson(response1);

        if (!body?.token) {
                throw new Error(`Login response for ${userInfo.uid} did not contain a token`);
            }

        token = body.token;

    })
   
    group("Rating",function(){
        
        const tags = {
            interface: 'get_rating',
            module: 'rating'

        };
        
        const response2 = GetRating(token,{tags});

        checkStatus(response2, 200);
        const json = tryParseJson(response2)
        check(response2,{
            "ratings is present": () =>  Array.isArray(json?.ratings)
        })
            
        }) 
    
}


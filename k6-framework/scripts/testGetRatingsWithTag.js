import { check , group } from 'k6';
import  { GetRating }  from '../services/GetRating.js';
import { users } from '../data/loginData.js';
import { checkStatus,tryParseJson } from '../utils/checks.js';
import { recordTps , recordBusinessSuccess } from '../utils/common.js';
import { Login } from '../services/auth.js';
import { createHtmlSummary } from '../utils/report.js';
import { createOptions } from '../config/options.js';
import { basicConstantArrivalScenarios } from '../config/scenarios.js';
import { ratingThresholds } from '../config/thresholds.js';
import { basicCloud } from '../config/cloud.js';



export const options= createOptions({
    scenarios : basicConstantArrivalScenarios,
    thresholds : ratingThresholds,
    cloud : basicCloud
});


export default function (tokens) {
    const userInfo = users[(__VU - 1) % users.length];
    let token;
    group("login",function(){
        const response1 = Login(userInfo.uid, userInfo.password);
        const statusOk = checkStatus(response1, 200);
        const body = tryParseJson(response1);

        token = body?.token;
        const tokenOk = typeof token === 'string' && token.trim().length > 0;
        const loginSuccess = statusOk && tokenOk;
        recordBusinessSuccess('login', loginSuccess, {
            module: 'login',
        });

        if (!loginSuccess) {
            throw new Error(`Login failed for ${userInfo.uid}`);
        }

        recordTps(response1,'login', { module: 'login' });

    })
   
    group("Rating",function(){
        
        const tags = {
            interface: 'get_rating',
            module: 'rating'

        };
        
        const response2 = GetRating(token,{tags});

        const ratingStatusOk = checkStatus(response2, 200);

        const json = tryParseJson(response2);
        const ratingsPresent = check(response2,{
            "ratings is present": () =>  Array.isArray(json?.ratings)
        });

        if ( ratingStatusOk && ratingsPresent) {
            recordTps(response2, 'get_rating', { module: 'rating' });
            };

        recordBusinessSuccess('Rating', ratingStatusOk && ratingsPresent, {
            module: 'rating',
        });
            
        }) 
    
}

export function handleSummary(data) {
    return createHtmlSummary(data, {
        reportName: 'testGetRatingsWithTag',
        title: '登录与评分业务 - k6 性能测试报告',
    });
}


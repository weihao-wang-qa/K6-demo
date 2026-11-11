import { check } from 'k6';
import { Login } from '../services/testLogin.js';
import { checkStatus } from '../utils/checks.js';
import { users } from '../data/loginData.js';
import { tryParseJson } from '../utils/checks.js';


/*
Scenarios 和 Executors:

shared-iterations	多个 VU 共同完成固定迭代数	固定任务量
per-vu-iterations	每个 VU 执行固定次数	每个用户执行相同操作
constant-vus	固定 VU 持续运行	稳定并发测试
ramping-vus	VU 数量逐渐增加或减少	阶梯式并发测试
constant-arrival-rate	固定速率启动迭代	固定业务请求到达率
ramping-arrival-rate	逐渐提高迭代启动速率	逐步增加系统流量

*/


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

export default function () {

    const userInfo = users[(__VU-1) % users.length]
     console.log(`UID = ${userInfo.uid} password = ${userInfo.password || ''}`);
    const response = Login(userInfo.uid, userInfo.password);

    checkStatus(response, 200);
    const json = tryParseJson(response)
    check(response,{
        "token is right": () => json?.token === "abcdef0123456789"
    })

}
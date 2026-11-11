import { sleep } from 'k6';
import { smokeOptions } from '../config/options.js';
import { LoginWithHeader } from '../services/testGetHeader.js';
import { checkStatus } from '../utils/checks.js';

export const options = {
     scenarios:{
        splike:{
            executor:'ramping-vus',
            startVUs:1,
            stages:[
            {duration:'5s',target:2},
            {duration:'10s',target:3},
            {duration:'5s',target:1},
            ]
        }
     },
     thresholds:{
        http_req_duration:['p(95)<800'],
        http_req_failed:['rate<0.01'],
        http_req_waiting:['p(95)<800'],
     }
};

export default function () {
    const response = LoginWithHeader();

    checkStatus(response, 200);

    sleep(1);
}
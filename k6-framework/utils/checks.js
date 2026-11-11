import { check } from 'k6';

export function checkStatus(response, status = 200) {
    return check(response, {
        [`status is ${status}`]: (r) => r.status === status,
    });
}

export function tryParseJson(res){
    try {
    return JSON.parse(res.body); 
    } catch(e){
        return null;
    } 
}

function baseCheck(json){
    return {
        "Http status is 200":(r) => r.status === 200,
        "api success is true": () => json?.success === true
    }; 
}

export function assertResponse(res){
   const json = tryParseJson(res);
   return check(res,baseCheck(json));
}

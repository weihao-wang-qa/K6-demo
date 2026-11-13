export const smokeScenarios = {
    vus: 2,
    duration: '3s'
};

// 3. 固定 2 个并发用户，持续 1 分钟。
export const basicConstantVUScenarios = {
   steady_users: {
            executor: 'constant-vus',
            vus: 2,
            duration: '1m',
        },
};

export const basicRampingVUScenarios = {
    stress_by_users: {
           executor: 'ramping-vus',
            stages: [
                { duration: '1m', target: 5 },
                { duration: '2m', target: 20 },
                { duration: '2m', target: 50 },
                { duration: '1m', target: 0 },
            ],
        },
};


export const basicRampingArrivalScenarios = {
         stress_by_rps :{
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
     };


export const basicConstantArrivalScenarios = {
       steady_rps:{
            executor:'constant-arrival-rate',
            rate:2,
            timeUnit:'1s',
            duration:'1m',
            preAllocatedVUs: 2,
            maxVUs:5
        }
     };

// 1. 总共执行 100 次，10 个 VU 分摊；不保证每个 VU 正好执行 10 次。
export const basicSharedIterationScenarios = {
        fixed_total_basic :{
            executor: 'shared-iterations',
            vus: 10,
            iterations: 100,
            maxDuration: '1m',
        }
     };

// 2. 10 个 VU，每个必须执行 10 次；总共严格 100 次。
export const basicPerVUIterationScenarios = {
        fixed_per_user_basic :{
            executor: 'per-vu-iterations',
            vus: 10,
            iterations: 10,
            maxDuration: '1m',
        }
     };


// Load test：验证预期业务流量下是否满足 SLA。
// 示例：稳定 20 次业务流程 / 秒，运行 10 分钟。
export const loadScenario = {
    load_test: {
        executor: 'constant-arrival-rate',
        rate: 20,
        timeUnit: '1s',
        duration: '10m',
        preAllocatedVUs: 20,
        maxVUs: 50,
    },
};


// Stress test：不断提高流量，寻找性能拐点和容量上限。
// 示例：从 5 RPS 升到 100 RPS，观察从哪个阶段开始超 SLA。
export const stressScenario = {
    stress_test: {
        executor: 'ramping-arrival-rate',
        startRate: 5,
        timeUnit: '1s',
        preAllocatedVUs: 20,
        maxVUs: 200,
        stages: [
            { target: 10, duration: '2m' },
            { target: 30, duration: '3m' },
            { target: 60, duration: '3m' },
            { target: 100, duration: '3m' },
            { target: 0, duration: '1m' },
        ],
    },
};


// Spike test：模拟瞬时流量暴涨，并验证系统是否能恢复。
// 示例：正常 10 RPS，10 秒内突然升到 100 RPS，再快速回落。
export const spikeScenario = {
    spike_test: {
        executor: 'ramping-arrival-rate',
        startRate: 10,
        timeUnit: '1s',
        preAllocatedVUs: 30,
        maxVUs: 200,
        stages: [
            { target: 10, duration: '1m' },
            { target: 100, duration: '10s' },
            { target: 100, duration: '1m' },
            { target: 10, duration: '30s' },
            { target: 0, duration: '30s' },
        ],
    },
};


// Soak test：长时间稳定运行，发现内存、连接、线程或数据库资源泄漏。
// 示例：稳定 15 RPS，运行 4 小时。
export const soakScenario = {
    soak_test: {
        executor: 'constant-arrival-rate',
        rate: 15,
        timeUnit: '1s',
        duration: '4h',
        preAllocatedVUs: 20,
        maxVUs: 60,
    },
};
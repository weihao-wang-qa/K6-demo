import { Counter, Rate } from 'k6/metrics';

// Counter 在 k6 的测试结束汇总中会同时输出 count 和 rate；rate 即 TPS。
// Counter 是“累计计数器”：每调用一次 .add(1)，总数就加 1。测试结束后，k6 会根据测试运行时间计算它的 rate，即：TPS = 成功事务总数 / 测试持续时间（秒）
// 通过 transaction 标签区分不同的业务事务，避免为每个接口重复定义指标。
export const businessTps = new Counter('business_tps');

// Rate 会计算 true（或非 0）样本在全部样本中的占比，用于业务成功率。
export const businessSuccess = new Rate('business_success');

/**
 * 记录一次成功的业务事务，用于统计 TPS（Transactions Per Second）。
 *
 * @param {object} response k6 http 请求返回的 Response 对象
 * @param {string} transaction 业务事务名称，例如 "get_rating"
 * @param {object} tags 附加指标标签，例如 { module: 'rating' }
 * @param {number|number[]} expectedStatus 成功时允许的 HTTP 状态码，默认 200
 * @returns {boolean} 本次响应是否成功并已计入 TPS
 */
export function recordTps(response, transaction, tags = {}, expectedStatus = 200) {
    const expectedStatuses = Array.isArray(expectedStatus)
        ? expectedStatus
        : [expectedStatus];
    const isSuccess = response && expectedStatuses.includes(response.status);

    if (isSuccess) {
        businessTps.add(1, {
            transaction,
            ...tags,
        });
    }

    return isSuccess;
}

/**
 * 记录一次业务执行的最终结果，用于统计业务成功率。
 * 每次业务尝试结束时只调用一次：成功传 true，失败传 false。
 * 最终 rate 是“成功次数 / 总尝试次数”，即业务成功率。
 *
 * @param {string} business 业务名称，通常与 group 名称一致，例如 "Rating"
 * @param {boolean} isSuccess 本次业务是否满足所有成功条件
 * @param {object} tags 附加指标标签，例如 { module: 'rating' }
 * @returns {boolean} 标准化后的业务结果
 */
export function recordBusinessSuccess(business, isSuccess, tags = {}) {
    const result = Boolean(isSuccess);

    businessSuccess.add(result, {
        ...tags,
        business,
    });

    return result;
}

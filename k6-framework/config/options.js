export function createOptions({ scenarios, thresholds = {}, cloud } = {}) {
    if (!scenarios) {
        throw new Error('createOptions requires scenarios');
    }

    return {
        scenarios,
        thresholds,
        ...(cloud ? { cloud } : {}),
    };
}
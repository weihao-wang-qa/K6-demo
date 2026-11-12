function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function formatNumber(value, digits = 2) {
    return typeof value === 'number' && Number.isFinite(value)
        ? value.toFixed(digits)
        : '-';
}

function formatDuration(milliseconds) {
    if (typeof milliseconds !== 'number' || !Number.isFinite(milliseconds)) return '-';
    if (milliseconds < 1) return `${(milliseconds * 1000).toFixed(2)} μs`;
    if (milliseconds < 1000) return `${milliseconds.toFixed(2)} ms`;
    return `${(milliseconds / 1000).toFixed(2)} s`;
}

function metricValue(metric) {
    const values = metric.values || {};

    if (metric.type === 'trend') {
        return `avg ${formatDuration(values.avg)} · p95 ${formatDuration(values['p(95)'])}`;
    }
    if (metric.type === 'rate') {
        return `${formatNumber((values.rate || 0) * 100)}%`;
    }
    if (metric.type === 'counter') {
        return `${formatNumber(values.count, 0)} · ${formatNumber(values.rate, 2)}/s`;
    }
    return formatNumber(values.value);
}

function collectThresholds(metrics) {
    const rows = [];

    Object.entries(metrics).forEach(([metricName, metric]) => {
        Object.entries(metric.thresholds || {}).forEach(([rule, result]) => {
            rows.push({
                metricName,
                rule,
                ok: result.ok === true,
                value: metricValue(metric),
            });
        });
    });

    return rows;
}

function buildConsoleSummary(thresholds) {
    const failed = thresholds.filter((item) => !item.ok);
    const lines = [
        '\n=== k6 报告已生成（HTML + JSON） ===',
        `阈值：${thresholds.length - failed.length}/${thresholds.length} 通过`,
    ];

    if (failed.length > 0) {
        lines.push('失败项：');
        failed.forEach((item) => lines.push(`- ${item.metricName}: ${item.rule}（${item.value}）`));
    }

    return `${lines.join('\n')}\n`;
}

function buildHtml(data, title) {
    const metrics = data.metrics || {};
    const thresholds = collectThresholds(metrics);
    const failedCount = thresholds.filter((item) => !item.ok).length;
    const metricRows = Object.entries(metrics)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([name, metric]) => `
            <tr>
                <td><code>${escapeHtml(name)}</code></td>
                <td>${escapeHtml(metric.type || '-')}</td>
                <td>${escapeHtml(metricValue(metric))}</td>
            </tr>`)
        .join('');
    const thresholdRows = thresholds.map((item) => `
        <tr>
            <td><span class="status ${item.ok ? 'pass' : 'fail'}">${item.ok ? '通过' : '失败'}</span></td>
            <td><code>${escapeHtml(item.metricName)}</code></td>
            <td><code>${escapeHtml(item.rule)}</code></td>
            <td>${escapeHtml(item.value)}</td>
        </tr>`).join('');

    return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <style>
    :root { color-scheme: light; --ink:#172033; --muted:#667085; --line:#e5e7eb; --pass:#067647; --pass-bg:#ecfdf3; --fail:#b42318; --fail-bg:#fef3f2; --card:#fff; --canvas:#f7f8fb; }
    * { box-sizing:border-box; } body { margin:0; color:var(--ink); background:var(--canvas); font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif; }
    main { max-width:1180px; margin:0 auto; padding:36px 20px 56px; } h1 { margin:0; font-size:28px; } h2 { margin:0 0 14px; font-size:18px; } .meta { color:var(--muted); margin:8px 0 26px; } .cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:14px; margin-bottom:22px; }
    .card, section { background:var(--card); border:1px solid var(--line); border-radius:12px; box-shadow:0 1px 2px rgb(16 24 40 / 4%); } .card { padding:18px; } .label { color:var(--muted); font-size:12px; } .number { margin-top:4px; font-size:26px; font-weight:700; } section { padding:20px; margin-top:18px; overflow:auto; }
    table { width:100%; border-collapse:collapse; min-width:620px; } th, td { padding:11px 10px; border-bottom:1px solid var(--line); text-align:left; vertical-align:top; } th { color:var(--muted); font-size:12px; font-weight:600; } tr:last-child td { border-bottom:0; } code { font:12px/1.4 ui-monospace,SFMono-Regular,Consolas,monospace; overflow-wrap:anywhere; } .status { display:inline-block; border-radius:999px; padding:2px 9px; font-size:12px; font-weight:600; } .pass { color:var(--pass); background:var(--pass-bg); } .fail { color:var(--fail); background:var(--fail-bg); }
  </style>
</head>
<body>
  <main>
    <h1>${escapeHtml(title)}</h1>
    <p class="meta">生成时间：${escapeHtml(new Date().toLocaleString())} · 数据为本次测试结束后的聚合结果</p>
    <div class="cards">
      <div class="card"><div class="label">阈值总数</div><div class="number">${thresholds.length}</div></div>
      <div class="card"><div class="label">通过</div><div class="number">${thresholds.length - failedCount}</div></div>
      <div class="card"><div class="label">失败</div><div class="number">${failedCount}</div></div>
      <div class="card"><div class="label">指标数量</div><div class="number">${Object.keys(metrics).length}</div></div>
    </div>
    <section>
      <h2>阈值结果</h2>
      <table><thead><tr><th>状态</th><th>指标</th><th>规则</th><th>实际值</th></tr></thead><tbody>${thresholdRows || '<tr><td colspan="4">没有配置阈值</td></tr>'}</tbody></table>
    </section>
    <section>
      <h2>聚合指标</h2>
      <table><thead><tr><th>指标</th><th>类型</th><th>摘要</th></tr></thead><tbody>${metricRows}</tbody></table>
    </section>
  </main>
</body>
</html>`;
}

/**
 * 生成统一的测试结束报告：HTML 给人阅读，JSON 给 CI 或后续分析使用。
 * 在测试脚本中导出 handleSummary() 并调用此函数即可。
 */
export function createHtmlSummary(data, options = {}) {
    const reportName = options.reportName || 'k6-summary';
    const title = options.title || `k6 性能测试报告 - ${reportName}`;
    const metrics = data.metrics || {};
    const thresholds = collectThresholds(metrics);

    return {
        stdout: buildConsoleSummary(thresholds),
        [`reports/${reportName}.html`]: buildHtml(data, title),
        [`reports/${reportName}.json`]: JSON.stringify(data, null, 2),
    };
}

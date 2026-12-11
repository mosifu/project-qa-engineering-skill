#!/usr/bin/env node
/**
 * 测试可视化日报生成器
 *
 * 职责：
 *   读取某一天的全部 run JSON，严格校验后合并，把截图转成 data URI 内嵌，
 *   用 skill 自带模板渲染成一个可直接打开/分享的自包含 HTML。
 *
 * 入参：
 *   --project <path>       项目根目录，默认当前目录
 *   --date <YYYY-MM-DD>    报表日期，默认 Asia/Shanghai 当天
 *   --runs-dir <path>      默认 <project>/test-artifacts/visual-report/runs/<date>
 *   --out <path>           默认 <project>/test-artifacts/visual-report/<date>.html
 *   --template <path>      默认本 skill 的 templates/TEST_VISUAL_REPORT.template.html
 *   --project-name <text>  展示用项目名，默认项目目录名
 *   --check                只校验并输出摘要，不写 HTML
 *
 * 返回：
 *   stdout 输出 JSON 摘要；失败时 stderr 输出 { ok:false, error } 并以非 0 退出。
 *
 * 依赖：
 *   Node.js 18+ 内置模块；无第三方依赖。
 */
'use strict';

const fs = require('fs');
const path = require('path');

// 与 project-qa-engineering 的状态定义保持一致，禁止脚本自行扩展状态。
const STATUSES = ['PASS', 'FAIL', 'BLOCKED', 'NOT RUN', 'FLAKY', 'NOT APPLICABLE'];
const VERDICTS = ['PASS', 'PASS WITH RISKS', 'FAIL', 'INCOMPLETE'];
const PRIORITIES = ['P0', 'P1', 'P2', 'P3'];
const EVIDENCE_TYPES = ['screenshot', 'log', 'json', 'command'];
const IMAGE_MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif'
};
// 单文件 HTML 过大会影响打开速度；超过 25MB 告警，超过 50MB 直接失败。
const WARN_TOTAL_BYTES = 25 * 1024 * 1024;
const MAX_TOTAL_BYTES = 50 * 1024 * 1024;

/**
 * 输出命令用法。
 * @returns {void}
 */
function printUsage() {
  console.log(
    [
      '用法: node scripts/render-test-visual-report.js [options]',
      '',
      '  --project <path>       项目根目录（默认当前目录）',
      '  --date <YYYY-MM-DD>    报表日期（默认 Asia/Shanghai 当天）',
      '  --runs-dir <path>      run JSON 目录',
      '  --out <path>           HTML 输出路径',
      '  --template <path>      HTML 模板路径',
      '  --project-name <text>  展示用项目名',
      '  --check                只校验，不写 HTML',
      '  -h, --help             显示帮助'
    ].join('\n')
  );
}

/**
 * 解析命令行参数。
 * @param {string[]} argv - process.argv.slice(2)
 * @returns {Object} 参数对象
 */
function parseArgs(argv) {
  const opts = {
    project: process.cwd(),
    date: '',
    runsDir: '',
    out: '',
    template: '',
    projectName: '',
    check: false,
    help: false
  };

  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (key === '--help' || key === '-h') {
      opts.help = true;
      continue;
    }
    if (key === '--check') {
      opts.check = true;
      continue;
    }
    const value = argv[i + 1];
    if (!value || value.startsWith('--')) {
      throw new Error(`参数 ${key} 缺少值`);
    }
    if (key === '--project') opts.project = value;
    else if (key === '--date') opts.date = value;
    else if (key === '--runs-dir') opts.runsDir = value;
    else if (key === '--out') opts.out = value;
    else if (key === '--template') opts.template = value;
    else if (key === '--project-name') opts.projectName = value;
    else throw new Error(`未知参数 ${key}`);
    i++;
  }

  return opts;
}

/**
 * 校验 YYYY-MM-DD 是否为真实日历日期。
 * @param {string} value - 日期字符串
 * @returns {boolean} 是否合法
 */
function isValidDateString(value) {
  const matched = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!matched) return false;
  const year = Number(matched[1]);
  const month = Number(matched[2]);
  const day = Number(matched[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * 取 Asia/Shanghai 的 YYYY-MM-DD。
 * @param {Date} date - 时间
 * @returns {string} 上海日期
 */
function shanghaiDateOf(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);
  const map = {};
  parts.forEach((part) => {
    map[part.type] = part.value;
  });
  return `${map.year}-${map.month}-${map.day}`;
}

/**
 * 把 ISO 时间格式化为上海本地可读时间。
 * @param {string} iso - ISO 时间
 * @returns {string} yyyy-MM-dd HH:mm:ss
 */
function formatShanghai(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const parts = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date);
  const map = {};
  parts.forEach((part) => {
    map[part.type] = part.value;
  });
  return `${map.year}-${map.month}-${map.day} ${map.hour}:${map.minute}:${map.second}`;
}

/**
 * 抛出可读的校验错误。
 * @param {string} message - 错误信息
 * @returns {never}
 */
function fail(message) {
  const error = new Error(message);
  error.isValidation = true;
  throw error;
}

/**
 * 要求字段为非空字符串。
 * @param {*} value - 字段值
 * @param {string} field - 字段名
 * @param {string} file - 来源文件
 * @returns {string} 去空格后的值
 */
function requireString(value, field, file) {
  if (typeof value !== 'string' || !value.trim()) {
    fail(`${file}: 字段 ${field} 必须是非空字符串`);
  }
  return value.trim();
}

/**
 * 要求字段为数组。
 * @param {*} value - 字段值
 * @param {string} field - 字段名
 * @param {string} file - 来源文件
 * @returns {Array} 原数组
 */
function requireArray(value, field, file) {
  if (!Array.isArray(value)) {
    fail(`${file}: 字段 ${field} 必须是数组`);
  }
  return value;
}

/**
 * 读取并解析 JSON。
 * @param {string} file - JSON 文件
 * @returns {Object} 解析结果
 */
function readJson(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (error) {
    fail(`${file}: 无法读取（${error.message}）`);
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    fail(`${file}: JSON 解析失败（${error.message}）`);
  }
}

/**
 * 校验单个 run 文件。
 * @param {Object} run - run 数据
 * @param {string} file - 文件路径
 * @param {string} date - 报表日期
 * @returns {Object} 原 run
 */
function validateRun(run, file, date) {
  if (!run || typeof run !== 'object' || Array.isArray(run)) {
    fail(`${file}: run 必须是对象`);
  }
  if (run.schemaVersion !== 1) {
    fail(`${file}: schemaVersion 必须为 1`);
  }
  requireString(run.runId, 'runId', file);
  if (requireString(run.date, 'date', file) !== date) {
    fail(`${file}: date=${run.date} 与报表日期 ${date} 不一致`);
  }
  const startedAt = requireString(run.startedAt, 'startedAt', file);
  const startDate = new Date(startedAt);
  if (Number.isNaN(startDate.getTime())) {
    fail(`${file}: startedAt 不是合法时间`);
  }
  if (shanghaiDateOf(startDate) !== date) {
    fail(`${file}: startedAt 的上海日期 ${shanghaiDateOf(startDate)} 与 date=${date} 不一致`);
  }
  if (run.finishedAt) {
    const finishedAt = new Date(run.finishedAt);
    if (Number.isNaN(finishedAt.getTime())) {
      fail(`${file}: finishedAt 不是合法时间`);
    }
    if (finishedAt.getTime() < startDate.getTime()) {
      fail(`${file}: finishedAt 早于 startedAt`);
    }
  }
  requireString(run.mode, 'mode', file);
  const verdict = requireString(run.verdict, 'verdict', file);
  if (!VERDICTS.includes(verdict)) {
    fail(`${file}: verdict=${verdict} 不在允许值 ${VERDICTS.join(' / ')} 内`);
  }
  requireString(run.branch, 'branch', file);
  requireString(run.commit, 'commit', file);
  requireString(run.environment, 'environment', file);
  if (run.summary !== undefined) requireString(run.summary, 'summary', file);
  if (run.notes !== undefined) requireString(run.notes, 'notes', file);

  const features = requireArray(run.features, 'features', file);
  if (!features.length) {
    fail(`${file}: features 不能为空`);
  }
  const featureIds = new Set();
  features.forEach((feature, index) => {
    const label = `${file}: features[${index}]`;
    if (!feature || typeof feature !== 'object' || Array.isArray(feature)) {
      fail(`${label} 必须是对象`);
    }
    const featureId = requireString(feature.featureId, 'featureId', label);
    if (featureIds.has(featureId)) {
      fail(`${file}: featureId=${featureId} 在同一 run 内重复`);
    }
    featureIds.add(featureId);
    requireString(feature.module, 'module', label);
    requireString(feature.name, 'name', label);
    const priority = requireString(feature.priority, 'priority', label);
    if (!PRIORITIES.includes(priority)) {
      fail(`${label}: priority=${priority} 不在允许值 ${PRIORITIES.join(' / ')} 内`);
    }
    const status = requireString(feature.status, 'status', label);
    if (!STATUSES.includes(status)) {
      fail(`${label}: status=${status} 不在允许值 ${STATUSES.join(' / ')} 内`);
    }
    requireString(feature.preconditions, 'preconditions', label);
    const steps = requireArray(feature.steps, 'steps', label);
    if (!steps.length) {
      fail(`${label}: steps 不能为空`);
    }
    steps.forEach((step, stepIndex) => {
      requireString(step, `steps[${stepIndex}]`, label);
    });
    requireString(feature.expected, 'expected', label);
    requireString(feature.actual, 'actual', label);
    // defectId 是可选项；模板用空字符串表示“无缺陷”，这里按未填写处理。
    if (feature.defectId !== undefined && feature.defectId !== '') {
      requireString(feature.defectId, 'defectId', label);
    }
    const evidence = requireArray(feature.evidence, 'evidence', label);
    evidence.forEach((item, evidenceIndex) => {
      const evidenceLabel = `${label}.evidence[${evidenceIndex}]`;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        fail(`${evidenceLabel} 必须是对象`);
      }
      const type = requireString(item.type, 'type', evidenceLabel);
      if (!EVIDENCE_TYPES.includes(type)) {
        fail(`${evidenceLabel}: type=${type} 不在允许值 ${EVIDENCE_TYPES.join(' / ')} 内`);
      }
      requireString(item.path, 'path', evidenceLabel);
      const caption = requireString(item.caption, 'caption', evidenceLabel);
      if (type === 'screenshot' && !caption) {
        fail(`${evidenceLabel}: screenshot 必须有 caption`);
      }
      // id 同样是可选项；空字符串视为未提供，避免模板示例无法通过校验。
      if (item.id !== undefined && item.id !== '') {
        requireString(item.id, 'id', evidenceLabel);
      }
    });
  });

  return run;
}

/**
 * 读取某天的全部 run 文件并按开始时间排序。
 * @param {string} runsDir - run 目录
 * @param {string} date - 报表日期
 * @returns {{runs: Array, warnings: string[]}} run 列表与警告
 */
function collectRuns(runsDir, date) {
  let entries = [];
  try {
    entries = fs.readdirSync(runsDir, { withFileTypes: true });
  } catch (error) {
    fail(`无法读取 run 目录 ${runsDir}（${error.message}）`);
  }

  const files = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.json'))
    .map((entry) => path.join(runsDir, entry.name))
    .sort();
  if (!files.length) {
    fail(`run 目录 ${runsDir} 没有 JSON 文件`);
  }

  const warnings = [];
  const runs = files.map((file) => validateRun(readJson(file), file, date));
  const runIds = new Set();
  runs.forEach((run) => {
    if (runIds.has(run.runId)) {
      fail(`同一天的 runId=${run.runId} 重复，请使用唯一 runId`);
    }
    runIds.add(run.runId);
  });

  runs.sort((a, b) => new Date(a.startedAt) - new Date(b.startedAt));
  return { runs, warnings };
}

/**
 * 计算当日汇总，结论只用于可视化提示，不替代 TEST_SELF_CHECK.md。
 * @param {Array} runs - run 列表
 * @returns {Object} 汇总
 */
function summarize(runs) {
  const statusCounts = {};
  STATUSES.forEach((status) => {
    statusCounts[status] = 0;
  });
  let features = 0;
  let evidenceFiles = 0;
  const screenshotPaths = new Set();
  runs.forEach((run) => {
    run.features.forEach((feature) => {
      features++;
      statusCounts[feature.status]++;
      feature.evidence.forEach((item) => {
        // 同一张截图可能被多个功能项引用，汇总按唯一文件计数，避免虚高。
        if (item.type === 'screenshot') screenshotPaths.add(item.originalPath || item.path);
        else evidenceFiles++;
      });
    });
  });

  let verdict = 'PASS';
  if (runs.some((run) => run.verdict === 'FAIL')) verdict = 'FAIL';
  else if (runs.some((run) => run.verdict === 'INCOMPLETE')) verdict = 'INCOMPLETE';
  else if (runs.some((run) => run.verdict === 'PASS WITH RISKS')) verdict = 'PASS WITH RISKS';

  const executed = statusCounts.PASS + statusCounts.FAIL;
  const passRate = executed ? Math.round((statusCounts.PASS / executed) * 10000) / 100 : null;
  return {
    runs: runs.length,
    features,
    screenshots: screenshotPaths.size,
    evidenceFiles,
    statusCounts,
    passRate,
    verdict
  };
}

/**
 * 把相对路径转为 URL 友好的正斜杠。
 * @param {string} value - 路径
 * @returns {string} 正斜杠路径
 */
function toPosix(value) {
  return value.split(path.sep).join('/');
}

/**
 * 判断路径是否位于项目根目录内，防止把任意本机文件内嵌进 HTML。
 * @param {string} projectRoot - 项目根目录
 * @param {string} filePath - 文件绝对路径
 * @returns {boolean} 是否在项目内
 */
function isInsideProject(projectRoot, filePath) {
  const relative = path.relative(projectRoot, filePath);
  return relative && !relative.startsWith('..') && !path.isAbsolute(relative);
}

/**
 * 解析证据文件，截图转 data URI，日志保留相对链接。
 * @param {Object} item - 证据
 * @param {string} projectRoot - 项目根目录
 * @param {string} outFile - HTML 输出文件
 * @returns {{item: Object, bytes: number}} 处理后的证据与图片字节数
 */
function resolveEvidence(item, projectRoot, outFile) {
  const filePath = path.isAbsolute(item.path)
    ? path.resolve(item.path)
    : path.resolve(projectRoot, item.path);
  if (!isInsideProject(projectRoot, filePath)) {
    fail(`证据路径必须位于项目内：${item.path}`);
  }

  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch (error) {
    fail(`证据文件不存在：${item.path}`);
  }
  if (!stat.isFile()) {
    fail(`证据路径不是文件：${item.path}`);
  }
  if (stat.size <= 0) {
    fail(`证据文件为空：${item.path}`);
  }

  const href = toPosix(path.relative(path.dirname(outFile), filePath));
  const evidence = Object.assign({}, item, {
    originalPath: toPosix(path.relative(projectRoot, filePath)),
    fileName: path.basename(filePath),
    href,
    bytes: stat.size
  });

  if (item.type === 'screenshot') {
    const ext = path.extname(filePath).toLowerCase();
    const mime = IMAGE_MIME[ext];
    if (!mime) {
      fail(`不支持的截图格式 ${ext}：${item.path}`);
    }
    const base64 = fs.readFileSync(filePath).toString('base64');
    evidence.dataUri = `data:${mime};base64,${base64}`;
    return { item: evidence, bytes: stat.size };
  }

  return { item: evidence, bytes: 0 };
}

/**
 * 组装模板需要的完整数据。
 * @param {Object} options - 已解析参数
 * @param {Array} runs - 已校验 run
 * @returns {Object} 报表数据
 */
function buildReportData(options, runs) {
  const projectRoot = path.resolve(options.project);
  const outFile = path.resolve(options.out);
  const runsDir = path.resolve(options.runsDir);
  let imageBytes = 0;

  const enrichedRuns = runs.map((run) => {
    const features = run.features.map((feature) => {
      const evidence = feature.evidence.map((item) => {
        const resolved = resolveEvidence(item, projectRoot, outFile);
        imageBytes += resolved.bytes;
        return resolved.item;
      });
      return Object.assign({}, feature, { evidence });
    });
    return Object.assign({}, run, {
      startedAtLocal: formatShanghai(run.startedAt),
      finishedAtLocal: formatShanghai(run.finishedAt),
      features
    });
  });

  const summary = summarize(enrichedRuns);
  return {
    schemaVersion: 1,
    date: options.date,
    projectName: options.projectName || path.basename(projectRoot),
    generatedAt: new Date().toISOString(),
    generatedAtLocal: formatShanghai(new Date().toISOString()),
    timezone: 'Asia/Shanghai',
    summary,
    runs: enrichedRuns,
    source: {
      runsDir: toPosix(path.relative(projectRoot, runsDir)),
      outFile: toPosix(path.relative(projectRoot, outFile))
    },
    imageBytes,
    disclaimer: '本页是测试证据可视化，不替代 TEST_SELF_CHECK.md 的权威结论。'
  };
}

/**
 * 渲染并写入 HTML。
 * @param {Object} data - 报表数据
 * @param {string} templateFile - 模板文件
 * @param {string} outFile - 输出文件
 * @param {boolean} write - 是否写入；--check 时只渲染校验
 * @returns {number} HTML 字节数
 */
function renderHtml(data, templateFile, outFile, write) {
  let template;
  try {
    template = fs.readFileSync(templateFile, 'utf8');
  } catch (error) {
    fail(`无法读取模板 ${templateFile}（${error.message}）`);
  }
  if (!template.includes('__REPORT_DATA__')) {
    fail(`模板缺少 __REPORT_DATA__ 占位符：${templateFile}`);
  }

  const json = JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  const html = template.replace('__REPORT_DATA__', json);
  const htmlBytes = Buffer.byteLength(html, 'utf8');
  // 先检查体积再写入，避免超限时留下一个无法交付的超大 HTML。
  if (htmlBytes > MAX_TOTAL_BYTES) {
    fail(`生成的 HTML 为 ${(htmlBytes / 1024 / 1024).toFixed(1)}MB，超过 50MB 上限`);
  }
  if (write) {
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, html, 'utf8');
  }
  return htmlBytes;
}

/**
 * 入口。
 * @returns {void}
 */
function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printUsage();
    return;
  }

  const projectRoot = path.resolve(opts.project);
  if (!fs.existsSync(projectRoot)) {
    fail(`项目目录不存在：${projectRoot}`);
  }
  const date = opts.date || shanghaiDateOf(new Date());
  if (!isValidDateString(date)) {
    fail(`--date 必须是合法日期 YYYY-MM-DD：${date}`);
  }
  const runsDir = path.resolve(
    opts.runsDir || path.join(projectRoot, 'test-artifacts', 'visual-report', 'runs', date)
  );
  const outFile = path.resolve(
    opts.out || path.join(projectRoot, 'test-artifacts', 'visual-report', `${date}.html`)
  );
  const templateFile = path.resolve(
    opts.template || path.join(__dirname, '..', 'templates', 'TEST_VISUAL_REPORT.template.html')
  );

  const collected = collectRuns(runsDir, date);
  const data = buildReportData(
    Object.assign({}, opts, { project: projectRoot, date, runsDir, out: outFile }),
    collected.runs
  );
  const htmlBytes = renderHtml(data, templateFile, outFile, !opts.check);
  const warnings = collected.warnings.slice();
  if (data.imageBytes > WARN_TOTAL_BYTES) {
    warnings.push(`内嵌截图共 ${(data.imageBytes / 1024 / 1024).toFixed(1)}MB，超过 25MB 告警线`);
  }

  const result = {
    ok: true,
    check: opts.check,
    date,
    runs: data.summary.runs,
    features: data.summary.features,
    screenshots: data.summary.screenshots,
    evidenceFiles: data.summary.evidenceFiles,
    verdict: data.summary.verdict,
    out: opts.check ? null : toPosix(path.relative(projectRoot, outFile)),
    htmlBytes,
    warnings
  };
  console.log(JSON.stringify(result, null, 2));
}

main();

/**
 * 豁免报告里「失败 case」行的解析（从 waiver_batch.mjs 抽出来以便单测）。
 *
 * 背景（2026-12-04 用户报障）：报告正文的用例行允许带「（报告耗时 5.798 s）」这类尾注，
 * 提交给平台的 Testcase 只要裸用例名；但**用例名自带括号参数**时不能删——
 * `AudioInputRoutingTest(WiredHeadset)` 被删成 `AudioInputRoutingTest` 后，
 * 平台侧五条用例全变成同名基础用例，等于漏提了参数维度。
 */

/** 用例行正文：去掉列表符号与「失败用例：」标签后的 `模块#套件#用例`。 */
const CASE_BODY_RE = /^([A-Za-z0-9_]+)#([A-Za-z0-9_]+)#(.+?)\s*$/
/** 用例行的两种前缀：列表符号 `- ` / `* `，以及中文标签「失败用例：」。 */
const CASE_BULLET_RE = /^[-*]\s*/
const CASE_LABEL_RE = /^(?:失败用例|用例)\s*[：:]\s*/
/** 行尾括号组（半角或全角括号都算）。 */
const TRAILING_PAREN_RE = /[（(]([^（）()]*)[)）]\s*$/
/**
 * 只有「说明」才该去掉：括号内含中文（报告耗时 / dpi 240 耗时……），或纯时长（`12 s`、`30秒`）。
 * 纯英文/数字的参数（WiredHeadset、TypeC、BT、Api11）一律保留。
 */
const NOTE_INNER_RE = /[\u3400-\u9fff]|^\s*\d+(?:\.\d+)?\s*(?:ms|s|秒|分钟|分)?\s*$/i

/** 去掉用例名末尾的说明性括号；用例自带的参数括号原样保留。 */
export function stripTrailingNote(name) {
  const text = String(name ?? '').trim()
  const match = TRAILING_PAREN_RE.exec(text)
  if (!match) return text
  if (!NOTE_INNER_RE.test(match[1])) return text
  const head = text.slice(0, match.index).trim()
  return head || text
}

/** 一行一条 `模块#套件#用例`；不匹配的行直接忽略。 */
export function parseCaseLine(line) {
  const body = String(line ?? '').trim().replace(CASE_BULLET_RE, '').replace(CASE_LABEL_RE, '')
  const match = CASE_BODY_RE.exec(body)
  if (!match) return null
  return { module: match[1], testsuite: match[2], testcase: stripTrailingNote(match[3]) }
}

/** 批量解析，保留出现顺序。 */
export function parseCases(lines) {
  const cases = []
  for (const line of lines ?? []) {
    const parsed = parseCaseLine(line)
    if (parsed) cases.push(parsed)
  }
  return cases
}

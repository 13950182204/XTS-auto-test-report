import assert from 'node:assert/strict'
import test from 'node:test'
import { parseCases, stripTrailingNote } from '../scripts/waiver_cases.mjs'

// 回归：2026-12-04 用户报障——豁免里写的 `AudioInputRoutingTest(WiredHeadset)`
// 提交到平台却变成 `AudioInputRoutingTest`，参数维度被吃掉。

test('用例名自带参数括号必须原样保留', () => {
  const cases = parseCases([
    'ActsValidator#ActsAudioTest#AudioInputRoutingTest(WiredHeadset)\t',
    'ActsValidator#ActsAudioTest#AudioInputRoutingTest(TypeC)\t',
    'ActsValidator#ActsAudioTest#AudioOutputRoutingTest(BT)',
  ])
  assert.deepEqual(cases.map((item) => item.testcase), [
    'AudioInputRoutingTest(WiredHeadset)',
    'AudioInputRoutingTest(TypeC)',
    'AudioOutputRoutingTest(BT)',
  ])
})

test('报告尾注仍然去掉（含中文的括号说明）', () => {
  assert.equal(stripTrailingNote('LayoutManagerTest_007（报告耗时 5.798 s）'), 'LayoutManagerTest_007')
  assert.equal(stripTrailingNote('textArea_bottom_001（dpi 240 耗时 6.497s；dpi 260 耗时 6.489s）'), 'textArea_bottom_001')
  assert.equal(stripTrailingNote('Foo_0200(12s)'), 'Foo_0200')
})

test('三种用例行写法都认', () => {
  assert.equal(parseCases(['- M#S#C1'])[0].testcase, 'C1')
  assert.equal(parseCases(['* M#S#C2'])[0].testcase, 'C2')
  assert.equal(parseCases(['失败用例：M#S#C3'])[0].testcase, 'C3')
  assert.equal(parseCases(['M#S#C4'])[0].testcase, 'C4')
})

test('非用例行不产生记录', () => {
  assert.deepEqual(parseCases(['1. 失败 case', '', '设备硬件上不支持 3.5mm 耳机接口']), [])
})

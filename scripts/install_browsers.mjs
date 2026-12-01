#!/usr/bin/env node
/**
 * 把 Playwright 的 Chromium 装进 node_modules/playwright-core/.local-browsers，
 * 让打包后的应用自带浏览器，不再依赖用户机器上的 Edge/Chrome。
 *
 * 用法：npm run install:browsers（打包前跑一次，产物由 electron-builder 一并带上）
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import process from 'node:process';

const require = createRequire(import.meta.url);
const cli = require.resolve('playwright-core/cli.js');
console.log('安装随包 Chromium（PLAYWRIGHT_BROWSERS_PATH=0）…');
execFileSync(process.execPath, [cli, 'install', 'chromium'], {
  stdio: 'inherit',
  env: { ...process.env, PLAYWRIGHT_BROWSERS_PATH: '0' },
});
const bundled = require.resolve('playwright-core/package.json').replace(/package\.json$/, '.local-browsers');
console.log(existsSync(bundled) ? `完成：${bundled}` : '警告：未找到 .local-browsers，安装可能失败');

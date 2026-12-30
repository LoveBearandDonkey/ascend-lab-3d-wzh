// 在仓库根目录执行 node --test test/release.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const html = readFileSync('index.html', 'utf8')
const readme = readFileSync('README.md', 'utf8')

test('README 保留九个已分享的 Pages 地址，包括查询串和片段', () => {
  const prefix = 'https://mengchengtang.github.io/ascend-lab-3d/?v=44#'
  const routes = [
    '950-256', '950-256/npu', '950-flex-128-2+1', '950-flex-128-4+2',
    '950-1024-16+2/split/R16-L1.04-P17',
    '950-256/npu?layer=die&die=1&core=29',
    '950-256/npu?layer=core&die=1&core=29',
    '950-flex-128-4+2/operator/attention/node',
    '950-flex-128-4+2/comm/alltoall/cross',
  ]
  for (const route of routes) assert.ok(readme.includes('](' + prefix + route + ')'), route)
})

test('脚本、样式和图片均可从单个 HTML 读取', () => {
  assert.ok(/<script\b[^>]*>\s*\S[\s\S]+<\/script>/i.test(html))
  assert.ok(/<style\b[^>]*>\s*\S[\s\S]+<\/style>/i.test(html))
  const files = /<(?:script|link|img|source|iframe|video|audio)\b[^>]*?\s(?:src|href|srcset)\s*=\s*["']?([^\s"'>]+)/gi
  for (const [, path] of html.matchAll(files)) assert.match(path, /^(?:data:|#)/)
  assert.ok(!/@import\b|\burl\(\s*["']?(?!["'#\s]|data:)|\bimport\s*\(/i.test(html))
  // 代码演示可选的本机 Python 接口。浏览器推演无需此服务。
  for (const [, path] of html.matchAll(/\bfetch\(\s*["']([^"']+)["']/g)) assert.equal(path, '/step')
})

test('硬件资料限于官方产品、技术文档和图库，不引用新闻', () => {
  const allowed = {
    'e.huawei.com': /^\/cn\/(?:documents\/(?:products|solutions)\/computing\/[a-f0-9]{32}|products\/computing\/ascend\/atlas-800t-a2)$/,
    'www.hiascend.com': /^(?:\/|\/(?:cn\/)?hardware\/(?:cluster(?:\/950flex)?)?|\/doc_center\/source\/zh\/canncommercial\/.*)$/,
    'info.support.huawei.com': /^\/computing\/tools\/gallery\/enterprise\/ascend-computing\/detail$/,
    'support.huaweicloud.com': /^\/resmgmt-modelarts\/resmgmt-a5_000[23]\.html$/,
    'public-download.obs.cn-east-2.myhuaweicloud.com': /^\/ascend\/昇腾950 NPU架构白皮书\.pdf$/,
    // 以下仅供代码单步和算法演示引用。
    'github.com': /^\/(?:Ascend\/(?:op-plugin|pytorch)|NVIDIA\/Megatron-LM|pytorch\/pytorch)\/blob\/[0-9a-f]{40}\//,
    'huggingface.co': /^\/deepseek-ai\/DeepSeek-V4\.1-Flash-1214\/blob\/[0-9a-f]{40}\//,
    'arxiv.org': /^\/pdf\/1909\.08053$/,
  }
  const links = new Set(html.match(/https?:\/\/[^\s"'<>\\\x60)]+/g))
  for (const link of links) {
    if (/^http:\/\/www\.w3\.org\/(?:1999\/x(?:html|link)|2000\/svg)$/.test(link)) continue
    const url = new URL(link)
    assert.ok(url.protocol === 'https:' && Object.hasOwn(allowed, url.host), link)
    assert.match(decodeURIComponent(url.pathname), allowed[url.host], link)
  }
  assert.ok(!/\/(?:dynamic-news|news|press-releases?)\//i.test(html))
  for (const id of ['6ad5e7d9453242be9b58fb7a2ee6ae44', '3ba3d3784e814e08a7af7af3989edee7'])
    assert.ok(links.has('https://e.huawei.com/cn/documents/products/computing/' + id), id)
})

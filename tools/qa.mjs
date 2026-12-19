import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.HOME+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const browser=await chromium.launch()
try {
const page=await browser.newPage()
console.log('Chromium', browser.version())
if(require('node:fs').existsSync('index.html')){
page.on('pageerror',err=>console.error(err))
await page.goto(pathToFileURL(path.resolve('index.html')).href)
await page.screenshot({path:'tools/overview.png'})
}
}finally{await browser.close()}

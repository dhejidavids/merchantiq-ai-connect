import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const port = 4182, base = 'http://127.0.0.1:'+port;
const server = spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{stdio:'ignore'});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let browser;
try {
 for(let i=0;i<40;i++){try{if((await fetch(base)).ok)break}catch{}if(i===39)throw Error('Preview unavailable');await pause(250)}
 const cb=await fetch(base+'/callback.html');assert.equal(cb.status,200);assert.match(await cb.text(),/Completing AI Connect sign-in/);
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[], requests=[], responses=[], failures=[];
 const safe = url=>{const u=new URL(url); return u.origin+u.pathname.replace(/tpk_[A-Za-z0-9_-]+/g,'[site-key]')};
 page.on('pageerror',e=>errors.push(e.message.replace(/tpk_[A-Za-z0-9_-]+/g,'[site-key]')));
 page.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))requests.push([r.method(),safe(r.url())])});
 page.on('response',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))responses.push([r.status(),safe(r.url())])});
 page.on('requestfailed',r=>{if(!r.url().startsWith(base))failures.push([safe(r.url()),r.failure()?.errorText])});
 await page.goto(base);await page.getByRole('heading',{name:'Payment intelligence'}).waitFor();
 await page.getByRole('button',{name:'Run lookup'}).click();
 await page.getByRole('heading',{name:'Settlement exception'}).waitFor();
 assert.match(await page.locator('.result').innerText(),/₦3,500/);
 await page.getByRole('tab',{name:'AI Connect',exact:true}).click();
 await page.getByRole('heading',{name:'Enable the genuine SDK'}).waitFor();
 assert.equal(requests.length,0,'External traffic must be zero before explicitly activating SDK');
 console.log('PASS: configured app and deliberate activation gate; local control case and callback page');
 await page.getByRole('button',{name:'Enable live mode'}).click();
 await page.locator('.sdk-chat').waitFor();
 await pause(7000);
 console.log('SDK_STATE:',await page.locator('.sdk-state').innerText());
 console.log('SDK_UI:',(await page.locator('.sdk-chat').innerText()).slice(0,1500));
 console.log('QUESTION_ENABLED:',await page.getByLabel('Ask about fictional payments').isEnabled());
 console.log('EXTERNAL_REQUESTS:',JSON.stringify(requests));
 console.log('EXTERNAL_RESPONSES:',JSON.stringify(responses));
 console.log('EXTERNAL_FAILURES:',JSON.stringify(failures));
 console.log('PAGE_ERRORS:',JSON.stringify(errors));
 assert.equal(errors.length,0);
 // Genuine model prompts are not sent through an automated browser that is excluded by the provider.
 // An eligible user may run the separately documented manual validation with the approved connection.
} finally {await browser?.close();server.kill()}

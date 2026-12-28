import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {chromium} from "@playwright/test";

const url=pathToFileURL("dist-usb/机器人星球救援计划/双击开始救援.html").href;
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
try{
 const page=await browser.newPage({offline:true,reducedMotion:"reduce",hasTouch:true,viewport:{width:1366,height:768}});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
 page.on("requestfailed",req=>errors.push(req.failure()?.errorText));
 const tap=name=>page.getByRole("button",{name,exact:typeof name==="string"}).tap();
 await page.addInitScript(()=>{
   const play=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
     const voice=this.dataset.voice;
     if(voice) this.addEventListener("playing",()=>document.documentElement.dataset.heard=voice,{once:true});
     return play.call(this);
   };
 });
 const heard=name=>page.waitForFunction(key=>document.documentElement.dataset.heard===key,name,{timeout:4000});
 await page.goto(url);
 const pilotMotion=()=>page.locator(".pilot-rig").evaluate(el=>getComputedStyle(el).animationName);
 assert.equal(await pilotMotion(),"cover-hover");
 await tap("教师控制");
 await tap("动画");
 await tap("关闭");
 await page.reload();
 assert.equal(await pilotMotion(),"none");
 await tap("教师控制");
 await tap("动画");
 await tap("关闭");
 assert.equal(await pilotMotion(),"cover-hover");
 await tap("开始救援");
 await tap("跳过故事");
 await heard("map-start");
 await page.waitForFunction(()=>document.querySelector(".planet-stop") && document.getAnimations().some(a=>a.playState==="running"));
 await tap("教师控制");
 await page.getByText("离线已就绪").waitFor();
 await page.getByRole("dialog").getByRole("button",{name:/迷宫森林/}).tap();
 await heard("level-2-basic");
 await tap("向左转");
 await page.reload();
 await page.getByRole("button",{name:"删除第1条指令"}).waitFor();
 await page.evaluate(()=>Promise.all([...document.images].filter(img=>img.offsetWidth).map(img=>img.decode())));
 assert.deepEqual(errors,[]);
 console.log("单文件断网启动、配音、图片解码和草稿恢复通过");
}finally{await browser.close()}

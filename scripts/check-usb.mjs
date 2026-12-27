import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {chromium} from "@playwright/test";

const url=pathToFileURL("dist-usb/机器人星球救援计划/双击开始救援.html").href;
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
try{
 const page=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1366,height:768}});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 page.on("request",req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
 page.on("requestfailed",req=>errors.push(req.failure()?.errorText));
 const tap=name=>page.getByRole("button",{name,exact:typeof name==="string"}).tap();
 await page.goto(url);
 await tap("教师控制");
 await page.getByText("离线已就绪").waitFor();
 await tap(/迷宫森林/);
 await tap("向左转");
 await page.reload();
 await page.getByRole("button",{name:"删除第1条指令"}).waitFor();
 await page.evaluate(()=>Promise.all([...document.images].filter(img=>img.offsetWidth).map(img=>img.decode())));
 assert.deepEqual(errors,[]);
 console.log("单文件断网启动、图片解码和草稿恢复通过");
}finally{await browser.close()}

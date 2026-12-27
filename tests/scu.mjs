import assert from "node:assert/strict";
import {JSDOM} from "jsdom";
import {readSCU,makeTask,importSCU} from "../SCU-C/js/scu.js";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
const dom=new JSDOM('<span>考试:1000</span><iframe></iframe>',{url:'https://acm.scu.edu.cn/teach/'});
const {window}=dom;
Object.assign(globalThis,{document:window.document,location:window.location,getComputedStyle:e=>e.ownerDocument.defaultView.getComputedStyle(e)});
const frame=window.frames[0], body=frame.document.body;
for (const w of [window,frame]) w.Element.prototype.getClientRects=function(){return this.closest('[hidden]')?[]:[{}]};
body.innerHTML='<div class="active"><b>98.</b>模拟题甲<div>得分: 0 / 10</div></div><div><b>99.</b>模拟题乙<div>得分: 0 / 10</div></div><h2>输入</h2><pre>忽略</pre><h2>样例</h2><p>输入</p><pre>2\n 1 2  </pre><p>输出</p><pre>3</pre><p>输入 2</p><pre>4</pre><p>输出 2</p><pre>5</pre><div hidden><p>输入</p><pre>隐藏</pre></div>';
let a=makeTask(await readSCU());
assert.equal(a.name,'98.c');
assert.deepEqual(a.tests,[{input:'2\n 1 2  \n',output:'3\n'},{input:'4\n',output:'5\n'}]);
const [first,second]=body.children;
const change=()=>{first.className='';second.style.backgroundColor='rgb(64,158,255)'};
setTimeout(change,50);
assert.match((await readSCU()).failure,/切换/);
let b=makeTask(await readSCU());
assert.notEqual(a.url,b.url);
assert.equal(b.name,'99.c');
const script=fs.readFileSync('SCU-Template/path-script.js','utf8');
const names=await vm.runInNewContext(script+'\nprocess()', {workspaceFolders:[{path:'test'}],path,fs:{existsSync:()=>false},problems:[a,b],ui:{chooseFolder:async()=>'test'},URL,logger:{debug(){},info(){},error:console.error}});
assert.deepEqual(Array.from(names),[a,b].map(x=>path.join('test',x.name)));
console.log(names);
let requests=0;
globalThis.fetch=async(url,options)=>{assert.equal(url,'http://localhost:27121/');assert.equal(JSON.parse(options.body).name,b.name);requests++;return {ok:true}};
let badge='!'; globalThis.chrome={action:{setTitle(){},setBadgeText({text}){badge=text},setBadgeBackgroundColor(){}},scripting:{executeScript:async({func})=>[{result:await func()}]}};
await Promise.all([importSCU(1),importSCU(1)]);
assert.equal(requests,1); assert.equal(badge,'');
first.className='active';
assert.match((await readSCU()).failure,/唯一/);
first.className='';
body.querySelectorAll('pre')[4].remove();
assert.match((await readSCU()).failure,/完整/);
console.log('PASS');


const others=['https://www.luogu.com.cn/problem/P1001','https://codeforces.com/contest/123/problem/A','https://atcoder.jp/contests/abc123/tasks/abc123_a','https://qoj.ac/problem/23','https://example.org/'].map(url=>({url,name:"Test 01"}));
const paths=source=>vm.runInNewContext(source+'\nprocess()', {workspaceFolders:[{path:'test'}],path,problems:others,ui:{chooseFolder:async()=>'test'},URL,logger:{info(){},error:console.error}});
assert.deepEqual(Array.from(await paths(script)),['P1001.cpp','123A.cpp','abc123a.cpp','qoj23.cpp','Test_01.cpp'].map(f=>path.join('test',f)));


for(const next of [undefined,'other']){
  const dirs=['initial',next];
  const result=await vm.runInNewContext(script+'\nprocess()',{
    workspaceFolders:[{path:'test'}],path,problems:[{...a,url:a.url.replace(/-98$/,'-023')}],
    fs:{existsSync:p=>p===path.join('initial','23.c')},ui:{chooseFolder:async()=>dirs.shift()},logger:{info(){}}
  });
  assert.equal(result[0],next?path.join(next,'23.c'):null);
}
console.log('Existing file protection PASS');

const vscode=require('vscode'), fs=require('fs'), path=require('path'),z=require('zlib'), assert=require('assert/strict');
const sleep=t=>new Promise(r=>setTimeout(r,t));
exports.run=async()=>{
 const root=vscode.workspace.workspaceFolders[0].uri.fsPath;
 assert(root.endsWith('scu-test-folder'));
 await vscode.extensions.getExtension('scu-local.scu-c-template').activate();
 await sleep(200);
 fs.mkdirSync(path.join(root,'.cph-ng'),{recursive:true});
 const checks=[];
 for (const [name,url,content,expected] of [
 ['P1591.cpp','https://www.luogu.com.cn/problem/P1591','','cpp'],
 ['CF123A.cpp','https://www.luogu.com.cn/problem/CF123A?contestId=1','','cpp'],
 ['P1057.cpp','https://www.luogu.com.cn/problem/P1057','// keep',false],
 ['P1990.cpp','https://www.luogu.com.cn/problem/P1991','',false],
 ['123A.cpp','https://codeforces.com/contest/123/problem/A','',false],
 ['23.c','https://acm.scu.edu.cn/teach/#scu-1000-23','',true],
 ['24.c','https://acm.scu.edu.cn/teach/#scu-1000-24','// keep',false],
 ['25.c','https://www.luogu.com.cn/problem/P25','',false],
 ['26.c','https://acm.scu.edu.cn/teach/#scu-1000-27','',false],
 ['27.cpp','https://acm.scu.edu.cn/teach/#scu-1000-27','',false]]){
   const file=path.join(root,name);
   fs.writeFileSync(file,content,{flag:'wx'});
   fs.writeFileSync(path.join(root,'.cph-ng',name+'.bin'),z.gzipSync(JSON.stringify({name:name==='P1591.cpp'?'P1591 示例':name,url})));
   const editor=await vscode.window.showTextDocument(vscode.Uri.file(file));
   await sleep(700);
   const saved=fs.readFileSync(file,'utf8').replaceAll('\r','');
   checks.push({name,saved,position:[editor.selection.active.line,editor.selection.active.character]});
   fs.writeFileSync(path.join(root,'result.json'),JSON.stringify(checks));
   if(expected==='cpp'){
    assert.equal(saved,'#include <bits/stdc++.h>\n\n\n\nusing namespace std;\n\n\n\nint main()\n{\n    \n\n\n\n\n\n    return 0;\n}\n');
    assert.deepEqual(checks.at(-1).position,[10,4]);
   }else if(expected){
    assert.equal(saved,'#include <stdio.h>\n\n\n\nint main()\n{\n    \n\n\n\n\n\n    return 0;\n}\n');
    assert.deepEqual(checks.at(-1).position,[6,4]);
   }else assert.equal(saved,content);
 }
 fs.appendFileSync(path.join(root,'passed.txt'),'OK');
}

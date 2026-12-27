const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const setup = require('../SCU-Template/setup.js');
(async () => {
  const dir = await fs.mkdtemp(path.join(require('node:os').tmpdir(),'scu-check-'));
  let saved, decision = '取消', value = 'custom.js';
  const context = {
    extension: { packageJSON: require('../SCU-Template/package.json') },
    globalStorageUri: { fsPath:dir },
    asAbsolutePath: file => path.join(__dirname,'../SCU-Template',file),
    globalState: { get:()=>saved, update:(_,s)=>{saved=s;} }
  };
  const config = {inspect:()=>({globalValue:value}), update:(_,v)=>{value=v;}};
  const vscode = {
    extensions:{getExtension:()=>true},
    window:{showInformationMessage:()=>decision, showWarningMessage:()=>{}},
    workspace:{getConfiguration:()=>config}, ConfigurationTarget:{Global:1}
  };
  const run = action => setup(vscode,context,action);
  await run('setup');
  assert.equal(value,'custom.js');
  decision='启用';
  await run('setup');
  assert.equal(await fs.readFile(value,'utf8'),await fs.readFile(context.asAbsolutePath('path-script.js'),'utf8'));
  await run('setup');
  await run('restore');
  assert.equal(value,'custom.js');
  value=undefined;
  await run('setup');
  await run('restore');
  assert.equal(value,undefined);
  await run('setup');
  value='a-new-user-choice.js';
  await run('restore');
  assert.equal(value,'a-new-user-choice.js');
  console.log('Setup, cancellation, restore and manual settings PASS');
})();

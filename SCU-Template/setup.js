const fs = require('node:fs/promises');
const path = require('node:path');

module.exports = async function configure(vscode, context, operation) {
  const ui = vscode.window;
  const state = context.globalState;
  const key = 'savedPathRule';
  const saved = state.get(key);
  const config = vscode.workspace.getConfiguration('cph-ng.companion');
  const field = 'customPathScript';
  const current = config.inspect(field);
  const global = vscode.ConfigurationTarget.Global;
  if (operation === 'restore') {
    if (!saved || current?.globalValue !== saved.installed)
      return ui.showWarningMessage('未发现本扩展启用的规则，现有设置保持不变。');
    await config.update(field, saved.previous, global);
    await state.update(key, undefined);
    return ui.showInformationMessage('已恢复原保存规则。');
  }
  if (!vscode.extensions.getExtension('langningchen.cph-ng') || !current)
    return ui.showErrorMessage('请先安装并启用 CPH-NG，然后重新加载窗口。');
  if (current.workspaceValue !== undefined || current.workspaceFolderValue !== undefined)
    return ui.showWarningMessage('工作区已指定保存脚本。请先备份并移除工作区的自定义路径设置。');
  const dir = context.globalStorageUri.fsPath;
  const installed = path.join(dir, 'scu-path-' + context.extension.packageJSON.version + '.js');
  const source = await fs.readFile(context.asAbsolutePath('path-script.js'));
  const detail = '此设置对当前 VS Code 配置中的所有工作区生效。川大保存为题号.c，其他平台也会弹出选目录窗口。原设置可用 SCU: 恢复原保存规则 还原。';
  if (await ui.showInformationMessage('启用 CPH-NG 保存规则？', {modal:true, detail}, '启用') !== '启用') return;
  await fs.mkdir(dir, {recursive:true});
  try {
    await fs.writeFile(installed, source, {flag:'wx'});
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    if (!(await fs.readFile(installed)).equals(source))
      return ui.showErrorMessage('已存在内容不同的保存脚本，未覆盖。');
  }
  const previous = saved && saved.installed === current.globalValue ? saved.previous : current.globalValue;
  await state.update(key, {installed, previous});
  try {
    await config.update(field, installed, global);
  } catch (e) {
    await state.update(key, saved);
    throw e;
  }
  return ui.showInformationMessage('保存规则已启用。请把题目放在当前工作区内。');
};

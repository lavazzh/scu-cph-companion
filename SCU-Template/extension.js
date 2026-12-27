const vscode = require('vscode');
const fs = require('node:fs/promises');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');

const body = [
  ...Array(3).fill(''),
  'int main()',
  '{',
  '    ',
  ...Array(5).fill(''),
  '    return 0;',
  '}',
  ''
];
function templateFor(filename, data) {
  const scu = /^https:\/\/acm\.scu\.edu\.cn\/teach\/#scu-\d+-(\d+)$/.exec(data.url);
  if (scu && Number(scu[1]) + '.c' === filename && data.name === filename)
    return ['#include <stdio.h>', ...body];
  const luogu = /^https:\/\/(?:[a-z0-9-]+\.)*luogu\.com\.cn\/problem\/(\w+)\/?(?:[?#].*)?$/i.exec(data.url);
  if (luogu && luogu[1] + '.cpp' === filename)
    return ['#include <bits/stdc++.h>', ...Array(3).fill(''), 'using namespace std;', ...body];
}
const pending = new Set();
const handled = new Set();

async function fill(editor, started) {
  const doc = editor.document;
  if (doc.uri.scheme !== 'file' || doc.isDirty || doc.getText() !== '') return;
  const file = doc.uri.fsPath;
  const filename = path.basename(file);
  const root = vscode.workspace.getWorkspaceFolder(doc.uri)?.uri.fsPath;
  if (!/^(?:\d+\.c|\w+\.cpp)$/.test(filename) || !root || pending.has(file) || handled.has(file)) return;
  const version = doc.version;
  pending.add(file);
  try {
    const source = await fs.lstat(file);
    if (!source.isFile() || source.size || source.birthtimeMs < started ||
        Date.now() - source.birthtimeMs > 30000) return;
    const metadata = path.join(root, '.cph-ng', path.relative(root, file) + '.bin');
    const info = await fs.lstat(metadata);
    if (!info.isFile() || info.size > 2000000 || info.mtimeMs < source.birthtimeMs - 1000) return;
    const data = JSON.parse(gunzipSync(await fs.readFile(metadata), {maxOutputLength:8000000}).toString());
    const lines = templateFor(filename, data);
    if (!lines) return;
    const cursorLine = lines.indexOf('    ');
    const check = await fs.lstat(file);
    if (check.size || check.ino !== source.ino || doc.isClosed || doc.version !== version ||
        doc.isDirty || doc.getText() !== '' || !vscode.window.visibleTextEditors.includes(editor)) return;
    const text = lines.join(doc.eol === vscode.EndOfLine.CRLF ? '\r\n' : '\n');
    if (!await editor.edit(builder => builder.insert(new vscode.Position(0, 0), text))) return;
    handled.add(file);
    if (doc.getText() !== text) return;
    if (!await doc.save()) vscode.window.showWarningMessage('抓题模板已插入，请手动保存。');
    if (doc.isClosed || doc.isDirty || doc.lineCount <= cursorLine || doc.lineAt(cursorLine).text.trim()) return;
    if (doc.lineAt(cursorLine).text === '') {
      // Some save configurations trim indentation on blank lines.
      await editor.edit(builder => builder.insert(new vscode.Position(cursorLine, 0), '    '));
    }
    if (doc.lineAt(cursorLine).text === '    ') editor.selection = new vscode.Selection(cursorLine, 4, cursorLine, 4);
  } catch (error) {
    if (error.code !== 'ENOENT') console.warn('SCU C template:', error.message);
  } finally {
    pending.delete(file);
  }
}

exports.activate = context => {
  const configure = require('./setup');
  for (const operation of ['setup', 'restore']) {
    context.subscriptions.push(vscode.commands.registerCommand('scuCompanion.' + operation,
      () => configure(vscode, context, operation)));
  }
  const started = Date.now();
  context.subscriptions.push(vscode.window.onDidChangeVisibleTextEditors(editors => {
    for (const editor of editors) void fill(editor, started);
  }));
};

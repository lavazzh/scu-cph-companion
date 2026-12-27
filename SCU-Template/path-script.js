// Adapted from CPH-NG 0.7.13, res/defaultScript.js
// https://github.com/langningchen/cph-ng
// Modified by lavazzh on 2026-12-27: SCU .c naming, folder selection,
// collision handling and platform-specific .cpp naming.
// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Langning Chen
//
// This file is part of cph-ng.
//
// cph-ng is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// cph-ng is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with cph-ng.  If not, see <https://www.gnu.org/licenses/>.

// CPH-NG 自定义保存路径脚本
// 川大使用题号.c，其他站点保留原 .cpp 命名。
// MODE = 'ask'   → 每次抓题弹文件夹选择器，选哪个目录就生成到哪
// MODE = 'fixed' → 不弹窗，固定写到 SUBDIR（相对工作区根，用正斜杠）
const MODE = 'ask';
const SUBDIR = 'problems';

const process = async () => {
  if (!workspaceFolders || workspaceFolders.length === 0) {
    return 'No workspace folder found';
  }
  const root = workspaceFolders[0].path;

  const isSCU = p => /^https:\/\/acm\.scu\.edu\.cn\/teach\/#scu-\d+-\d+$/.test(p.url);
  let folder;
  if (MODE === 'ask') {
    // ui.chooseFolder 走 VSCode 的文件夹选择器，受 cph-ng.basic.folderOpener 控制
    folder = await ui.chooseFolder(problems.every(isSCU) ? '选择川大题目 .c 要放入的文件夹' : '选择题目 .cpp 要放入的文件夹');
    if (!folder) {
      logger.info('User cancelled folder selection');
      return problems.map(() => null); // 取消 = 全部跳过，不报错
    }
  } else {
    folder = path.join(root, SUBDIR);
    if (!fs.existsSync(folder)) {
      logger.error('Target folder not found', { folder });
      return `目标目录不存在：${folder}（请先建好，或改 SUBDIR）`;
    }
  }


  const results = [];

  for (const problem of problems) {
    const ext = 'cpp';
    const { name, url } = problem;
    if (isSCU(problem)) {
      const number = Number(url.split('-').pop());
      if (!Number.isSafeInteger(number)) return '川大题号无效';
      const basename = number + '.c';
      let target = path.join(folder, basename);
      while (fs.existsSync(target) || results.includes(target)) {
        const next = await ui.chooseFolder(basename + ' 已存在，请选择其他目录或取消导入');
        if (!next) { target = null; break; }
        target = path.join(next, basename);
      }
      results.push(target);
      continue;
    }
    let filename = null;

    if (url) {
      try {
        const u = new URL(url);
        const host = u.hostname;
        let m;

        if ((host === 'luogu.com.cn' || host.endsWith('.luogu.com.cn')) &&
            (m = url.match(/problem\/(\w+)/))) {
          filename = `${m[1]}.${ext}`;
        } else if (host === 'codeforces.com' || host.endsWith('.codeforces.com')) {
          const pats = [
            /\/contest\/(\d+)\/problem\/(\w+)/,
            /\/problemset\/problem\/(\d+)\/(\w+)/,
            /\/gym\/(\d+)\/problem\/(\w+)/,
          ];
          for (const p of pats) {
            const mm = url.match(p);
            if (mm) { filename = `${mm[1]}${mm[2]}.${ext}`; break; }
          }
        } else if (host === 'atcoder.jp' || host.endsWith('.atcoder.jp')) {
          if ((m = url.match(/tasks\/(\w+)_(\w+)/))) filename = `${m[1]}${m[2]}.${ext}`;
        } else if (host === 'qoj.ac' || host.endsWith('.qoj.ac')) {
          if ((m = url.match(/problem\/(\w+)/))) filename = `qoj${m[1]}.${ext}`;
        }
      } catch (e) {
        logger.error('URL parse error', e && e.message ? e.message : e);
      }
    }

    // 兜底：用题目标题生成，避免文件名重复时被覆盖
    if (!filename) {
      const words = (name || 'problem').match(/[\p{L}]+|[0-9]+/gu);
      filename = `${words ? words.join('_') : 'problem'}.${ext}`;
    }

    logger.info('CPH-NG path resolved', { filename, folder });
    results.push(path.join(folder, filename));
  }

  return results;
};

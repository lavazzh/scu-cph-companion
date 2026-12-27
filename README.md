# SCU CPH Companion

> **非官方川大适配版** · 本项目由 lavazzh 基于 [Competitive Companion](https://github.com/jmerle/competitive-companion)（© 2017 Jasper van Merle）和 [CPH-NG](https://github.com/langningchen/cph-ng)（© 2026 Langning Chen）的成果开发。原项目版权归原作者所有。感谢两位作者及社区贡献者。[版权声明、修改范围与许可证](SCU-Template/NOTICE.md)

从川大教学站把当前题目的样例导入本机 CPH-NG。红色加号负责抓题，VS Code 扩展负责文件名和代码模板。仅供课程允许的练习使用，项目与学校无隶属关系。

**[下载完整安装包](https://github.com/lavazzh/scu-cph-companion/releases/latest/download/scu-cph-companion.zip)** · [所有版本与校验值](https://github.com/lavazzh/scu-cph-companion/releases)

## 安装

完整包内有 SCU-C 文件夹、scu-c-template.vsix、版权声明、许可证和本说明。普通用户无需安装 Node.js。建议先解压到长期保留的目录，移动扩展文件夹后需重新加载。

1. 安装桌面版 VS Code、[CPH-NG](https://marketplace.visualstudio.com/items?itemName=langningchen.cph-ng) 和本机编译器。C 使用 gcc，洛谷 C++ 模板需要支持 bits/stdc++.h 的 g++。先在 VS Code 打开自己的本地作业文件夹。
2. 在 VS Code 扩展面板的“…”菜单里选择“从 VSIX 安装”，打开 scu-c-template.vsix。若提示重载窗口，按提示操作。
3. 打开命令面板（Windows / Linux 按 Ctrl+Shift+P，macOS 按 Cmd+Shift+P），运行 **SCU: 启用抓题保存规则** 并确认。扩展自动生成当前电脑的脚本路径。规则对当前 VS Code 配置的所有工作区生效，其他平台也会弹出选目录窗口。如已有自定义脚本，启用前请确认是否接受临时替换。原脚本文件不会被覆盖。
4. 在 Edge 打开 edge://extensions，开启开发人员模式，点击“加载解压缩的扩展”，选择含 manifest.json 的 **SCU-C** 文件夹。固定红色加号。Chrome 可在 chrome://extensions 使用同样的方式加载，尚未实机验证。
5. CPH-NG 的监听端口应为 27121。仅在本机使用时，建议把 cph-ng.companion.bindAddress 设为 127.0.0.1，按需要重启 VS Code。扩展不会自动更改网络设置。

## 第一次抓题

在[川大作业与考试系统](https://acm.scu.edu.cn/teach/)自行登录，选择一道允许本地练习且有完整样例的题。等左侧选中题号和右侧题面更新后点一次红色加号。悬停可查看发送结果，成功时没有角标。切回 VS Code，在当前工作区内选择目录，核对样例并运行本地测试。

| 场景 | 结果 |
| --- | --- |
| 川大第 23 题 | 23.c，stdio.h 和 main，光标定位在第 7 行第 5 列 |
| 洛谷 P1001 | P1001.cpp，万能头和 using namespace std，光标定位在第 11 行第 5 列 |
| 其他网站 | 保存规则默认使用 .cpp，不插入以上模板 |

洛谷需要另装 [Competitive Companion](https://github.com/jmerle/competitive-companion)，用它的绿色加号抓题。此包不包含洛谷抓取器、自动提交、题库或编译器。

不同作业请使用不同子目录。川大重名时重新选目录或取消，不覆盖同名代码。扩展只为启动后新建、30 秒内打开且内容为空的匹配文件填写模板。题目编号由页面读取，URL 片段用于区分题目，打开链接时仍需手动选题。

## 排查与卸载

- 红色叹号或没收到题目时，检查页面提示、CPH-NG 是否运行、本机 27121 端口和工作区。只保留一个考试标签，确认样例已加载。发送成功仅代表本机服务接收，仍需选目录。
- 若生成 .cpp 而非 .c，检查是否运行了启用命令，工作区配置是否覆盖了 cph-ng.companion.customPathScript。已有自定义脚本的用户也可手动合并 SCU-Template/path-script.js 中的川大分支。
- 没有模板时，检查文件是否位于已信任工作区内，保留 CPH-NG 默认 .cph-ng 数据目录和空的 templateFile 设置。版本或元数据格式变化可能影响识别。
- 升级时安装新版 VSIX 并再次运行启用命令。卸载前先运行 **SCU: 恢复原保存规则**，再移除两个扩展。若期间手动改过设置，恢复命令会保留手动修改。

## 数据与限制

浏览器扩展仅在点击时读取当前川大页面及同源子页面，发送题号、题名、作业编号和样例等题目信息到 http://localhost:27121/。无 Cookie 权限，不批量抓取、不提交代码。VS Code 扩展读取对应的本地 CPH-NG 题目数据。请勿将个人 .cph-ng 数据、账号截图或课程材料提交到公开仓库。

默认按标准输入输出、2 秒、256 MB 生成本地题目信息。以学校题面为准。页面布局变化、跨域子页面、交互题和无样例题可能无法识别。已在 Windows、Edge 和 CPH-NG 0.7.13 环境验证核心流程，其他环境需自行验证。

## 开发与打包

源码中 SCU-C 是浏览器扩展，SCU-Template 是 VS Code 扩展及保存脚本。使用 Node.js 24 和 PowerShell 7，在仓库根目录执行以下命令。

~~~powershell
npm ci --prefix tests --ignore-scripts
node tests/scu.mjs
node tests/setup.cjs
./build.ps1
~~~

产物在 dist 中。tests/vscode-test.cjs 为 VS Code 扩展宿主集成测试，只使用隔离的临时工作区。

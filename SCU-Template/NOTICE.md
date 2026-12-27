# 版权声明与上游致谢

SCU CPH Companion 是 lavazzh 基于已有开源成果制作的川大教学站非官方适配。原项目的版权归各自权利人所有。本项目没有取得四川大学、洛谷或上游项目的官方背书。

## Competitive Companion

[Competitive Companion](https://github.com/jmerle/competitive-companion) 的作者是 Jasper van Merle。浏览器端参考了它的抓题流程、JSON 通信格式和加号图标设计。川大扩展对当前题面和样例进行解析，使用红色加号区分原版。安装包不包含原版扩展程序。

Copyright (c) 2017 Jasper van Merle

原版采用 MIT License。完整许可及免责声明见 SCU-C/LICENSE 和 VSIX 内的 licenses/Competitive-Companion-MIT.txt。

## CPH-NG

[CPH-NG](https://github.com/langningchen/cph-ng) 由 Langning Chen 开发，负责 VS Code 端接收题目与本地评测。用户需单独安装 CPH-NG。本项目不提供原版评测器。

Copyright (C) 2026 Langning Chen

CPH-NG 0.7.13 的包级许可证为 AGPL-3.0-only，随附参考文本 licenses/CPH-NG-AGPL-3.0.txt。该版 res/defaultScript.js 文件头单独标明 GNU GPL 第 3 版或更高版本。这里分别保留这两项声明。

SCU-Template/path-script.js 基于上述默认脚本改编。lavazzh 于 2026-12-27 调整了目录选择、川大题号命名、同名文件保护和其他平台的文件命名。该脚本保留原作者声明，按 GPL-3.0-or-later 提供，完整许可见 licenses/GPL-3.0.txt。脚本源码直接包含在 VSIX 内。

## 适配范围

本项目新增川大页面识别和样例提取、题号.c 保存规则、VS Code 配置辅助、川大 C 与洛谷 C++ 模板及光标定位。上游许可证仅针对相应部分。本声明不改变上游授权，也不将原项目列为适配者的原创作品。

[本版本源码和构建说明](https://github.com/lavazzh/scu-cph-companion/tree/v1.2.0) · [问题反馈](https://github.com/lavazzh/scu-cph-companion/issues)

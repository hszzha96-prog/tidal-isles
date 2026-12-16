# 潮汐群岛 · 更新日志

[返回版本列表](README.md#版本历史) · [游玩当前版](https://hszzha96-prog.github.io/tidal-isles/)

原仓库从 1.6 开始记录。2026 年 12 月 16 日按保存的源码包补录 1.0 至 1.4，每版均保留原始文件和测试。Git 提交时间表示补录时间。1.5 的说明来自 1.6 中保留的版本注释。

<a id="v17"></a>

## 1.7 · 活潮

新航季默认开启随机事件，每轮翻开一张事件卡。抉择事件在自己回合二选一，不占行动。电脑对手有三种性格，会在岛上说话，偶尔主动提出交易。掷骰改为立体骰子，点自己的岛可打开行动转盘。岛上有居民走动，交货和交易时有货船驶过。新增点按墨晕、卡牌倾斜高光、画面震动和四种音效。

旧存档不含事件设置，仍按原规则逐步重放。150 局三人模拟中，开启事件后平均 6.32 轮结束，关闭时为 6.60 轮，三个座位的胜场为 47、53、50。

[网页版](https://hszzha96-prog.github.io/tidal-isles/)

<a id="v16"></a>

## 1.6 · 港务大厅

港务大厅提供继续航季、30 级成长航线和船坞商会。航海档案记录近期对局、胜率和整局回放。网页版支持导出账号备份，并提供离线缓存。

[2026-12-14 原始提交](https://github.com/hszzha96-prog/tidal-isles/commit/043e93b7761e0ba5ff27907f816b0b89632251df) · [港务大厅实现](https://github.com/hszzha96-prog/tidal-isles/blob/043e93b7761e0ba5ff27907f816b0b89632251df/index.html#L11167) · [下载 HTML](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.6/TidalIsles-1.6.html)

<a id="v15"></a>

## 1.5 · 手绘纸面与手牌

点击材料卡可打开集市，拖动订单到灯塔城可以交货。商会卡按效果拖到海面或指定对手的港口。

**记录来源**　1.6 源码保留了标记为 1.5 的[纸面样式](https://github.com/hszzha96-prog/tidal-isles/blob/043e93b7761e0ba5ff27907f816b0b89632251df/index.html#L2336-L2462)、[手牌布局](https://github.com/hszzha96-prog/tidal-isles/blob/043e93b7761e0ba5ff27907f816b0b89632251df/index.html#L2463-L2602)和[卡牌交互](https://github.com/hszzha96-prog/tidal-isles/blob/043e93b7761e0ba5ff27907f816b0b89632251df/index.html#L10893-L11166)。尚未找到可核验的 1.5 独立源码包、离线文件或发布日期，因此只列出能核实的变化。

<a id="v14"></a>

## 1.4 · 存档保护与观战

显示偏好与对局分开读取。主存档损坏时尝试恢复备份，两份都无法读取时暂停自动保存。发现其他窗口已更新进度时，旧窗口停止自动写入。修复四倍速观战时暂停按钮失效的问题。

原包日期为 2026-12-14。本次复测通过 30 项 Node.js 测试。

[下载 HTML](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.4/TidalIsles-1.4.html) · [下载原始源码 ZIP](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.4/TidalIsles-Source-1.4.zip) · [查看源码](https://github.com/hszzha96-prog/tidal-isles/tree/161e1bff2498b3c0e47169eb40bc71bacff1c0e1) · [原版开发记录](https://github.com/hszzha96-prog/tidal-isles/blob/161e1bff2498b3c0e47169eb40bc71bacff1c0e1/CHANGELOG.md) · [与 1.3 比较](https://github.com/hszzha96-prog/tidal-isles/compare/2ca8f8ffa5c71ad6709b4939331eb5650f528fe8..161e1bff2498b3c0e47169eb40bc71bacff1c0e1)

<a id="v13"></a>

## 1.3 · 手机横屏与首航

首航提示会根据当前局面更新，撤回或恢复进度后也能继续。紧凑横屏调整了行动按钮、资源栏与手牌角标，修复领航建议弹窗过小的问题。

原包日期为 2026-12-14。本次复测通过 25 项 Node.js 测试。

[下载 HTML](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.3/TidalIsles-1.3.html) · [下载原始源码 ZIP](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.3/TidalIsles-Source-1.3.zip) · [查看源码](https://github.com/hszzha96-prog/tidal-isles/tree/2ca8f8ffa5c71ad6709b4939331eb5650f528fe8) · [原版开发记录](https://github.com/hszzha96-prog/tidal-isles/blob/2ca8f8ffa5c71ad6709b4939331eb5650f528fe8/CHANGELOG.md) · [与 1.2 比较](https://github.com/hszzha96-prog/tidal-isles/compare/9204724770b7087171ca8133bcd1598b5cad6be6..2ca8f8ffa5c71ad6709b4939331eb5650f528fe8)

<a id="v12"></a>

## 1.2 · 沙盘导航

滚轮或双指缩放会靠近指向的岛屿。左右方向键每次旋转 60°，点空白海面退出近景。平面海图的罗盘随视角转动。小屏榜单默认收起，减少与岛名、天气和工具栏的遮挡。

原包日期为 2026-12-14。本次复测通过 22 项 Node.js 测试。

[下载 HTML](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.2/TidalIsles-1.2.html) · [下载原始源码 ZIP](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.2/TidalIsles-Source-1.2.zip) · [查看源码](https://github.com/hszzha96-prog/tidal-isles/tree/9204724770b7087171ca8133bcd1598b5cad6be6) · [原版开发记录](https://github.com/hszzha96-prog/tidal-isles/blob/9204724770b7087171ca8133bcd1598b5cad6be6/CHANGELOG.md) · [与 1.1 比较](https://github.com/hszzha96-prog/tidal-isles/compare/cca87accb17461fc6c344a78888ed5846a947b3b..9204724770b7087171ca8133bcd1598b5cad6be6)

<a id="v11"></a>

## 1.1 · 电脑终局策略

电脑会先比较两步内的操作组合，例如先扩地再建地标、先接单再交货。临近终局时会检查能否在本回合达标。订单板区分本轮到期和仍可保留的订单，并修复了领航建议报错。

原包日期为 2026-12-14。本次复测通过 19 项 Node.js 测试。

[下载 HTML](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.1/TidalIsles-1.1.html) · [下载原始源码 ZIP](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.1/TidalIsles-Source-1.1.zip) · [查看源码](https://github.com/hszzha96-prog/tidal-isles/tree/cca87accb17461fc6c344a78888ed5846a947b3b) · [原版开发记录](https://github.com/hszzha96-prog/tidal-isles/blob/cca87accb17461fc6c344a78888ed5846a947b3b/CHANGELOG.md) · [与 1.0 比较](https://github.com/hszzha96-prog/tidal-isles/compare/4db809a0414160278689099bf76d53c2c1327473..cca87accb17461fc6c344a78888ed5846a947b3b)

<a id="v10"></a>

## 1.0 · 海岛经营初版

六座外围岛屿围绕灯塔城，支持 2–6 席、同屏轮流操作、电脑对手和实时观战。首位港主达到目标后，所有人完成当前轮，再依次比较繁荣、交单数和金币。

原包日期为 2026-12-14。本次复测通过 15 项 Node.js 测试。

[下载 HTML](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.0/TidalIsles-1.0.html) · [下载原始源码 ZIP](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.0/TidalIsles-Source-1.0.zip) · [查看源码](https://github.com/hszzha96-prog/tidal-isles/tree/4db809a0414160278689099bf76d53c2c1327473) · [原版开发记录](https://github.com/hszzha96-prog/tidal-isles/blob/4db809a0414160278689099bf76d53c2c1327473/CHANGELOG.md)

## 校验与复测

1. 在仓库的 versions 目录运行 `shasum -a 256 -c SHA256SUMS`，核对 5 份 HTML 和 5 份 ZIP。
2. 将源码 ZIP 解压到独立目录，在该目录运行 `shasum -a 256 -c SHA256SUMS`，核对原包文件。
3. 使用 Node.js 22 或更高版本运行 `node --test *.test.mjs`。五个版本共通过 111 项测试，涵盖规则、导航、首航与存档保护。各版本测试范围不同。

各版 HTML 与其源码包内的同名文件逐字节一致。1.4 原包附有[早期存档导入记录](https://github.com/hszzha96-prog/tidal-isles/blob/161e1bff2498b3c0e47169eb40bc71bacff1c0e1/migration.txt)。建议保留独立备份，避免用旧版本打开新存档。

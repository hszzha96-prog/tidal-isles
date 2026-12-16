# 潮汐群岛 · Tidal Isles 1.4
2026-12-14 · 新加坡 · 游戏设计 / A

### 直接试玩

在桌面浏览器中打开 TidalIsles-1.4.html 即可离线游玩，无须安装。推荐启用 WebGL 2 的现代浏览器。图形能力不足会自动使用平面海图。可在设置切换两种模式。点击右上方眼睛启动「实时观战」，或在游戏地址末尾加上 #watch。观战时三位电脑港主按正常规则行动，支持暂停、单步和 1/2/4 倍速度，结算后自动开始下一局。关闭演示会恢复原始对局，演示不写进游戏存档。

默认 1 人对 2 位标准电脑，目标 20 点。新对局可选 2–6 个席位、1–6 位同屏玩家、三档电脑、12/20/30 分。真人同屏轮流操作，未提供远程联网。港口间可以谈判，对方是电脑时会考虑订单所需物资并还价。电脑不会主动发起换货。

点击绿色「首航」提示可直接跟着三步示例操作，设置中可关闭引导。第一轮可以掷骰，进「航路」修陆桥，再去「订单」交付首航委托。每回合另有一次免费接单、集市买卖、谈判换货和出牌机会。点击右上角手册查看详细规则。每座岛是一位港主的经营区，灯塔城接收交货，未分配的岛屿为景观。开始新局将替换本机进度。

**存档**　在浏览器允许时，本机自动保存并尽量保留上一份进度。设置页会显示保存状态。浏览器限制、隐私模式或更换文件位置可能导致本机进度不可用。换版本前请在设置导出 JSON。导入时会逐步重放并验证。不要在多窗口同时操作同一局。版本 1 存档由初始配置、随机种子、行动历史构成，兼容维护需保留原随机数顺序及效果。

### 恢复进度

若主存档损坏，浏览器会尝试读取前一次备份并告知你。恢复后检查回合和物资。若提示自动保存已暂停，请先在设置中导出当前进度，再根据情况刷新或导入。导入要在确认后才会替换本局。备份也在同一浏览器中，清除数据可能一并丢失。

### 研发与复测

- game.js 包含规则、随机数与状态变化。bot.js 使用同一合法行动与结算逻辑作有限深度搜索。
- scene.js、islands.js 负责三维场景与建筑，fallback.js 是轻量海图。icons.js、ui.js、app.js、style.css、guide.js 和 index.html 组成交互层。
- 安装 Node.js 22 或以上版本，在本目录依次运行 npm ci 和 node build.mjs，生成独立的 TidalIsles-1.4.html。构建阶段使用 esbuild 与 Three.js，运行阶段无需网络。许可已嵌入单文件。
- 规则测试命令为 node --test engine.test.mjs。运行 node balance.mjs 200 可按每种人数各 200 局重测总计 1,000 局。tests.txt 与 balance.json 是本版实测结果。
- 界面测试先运行 node build.mjs --test，然后使用配置了 Playwright 和 Chromium 的 Python 执行 python smoke.py。可设置 CHROME_PATH 指向浏览器可执行文件。debug.html 仅作本地验证，正式构建不含调试入口。
- 测试用例含资源结算、潮间带奖励、临时封港、公共运输、过路费、雾天、订单失效、保险、成就、终局、随机合法行动与存档重放。实际真人时间、不同平台性能和真人策略仍待验证。

### 1.1 新增验收

- 运行 `node stress.mjs normal 20`，将 normal 换为 easy、hard 可比较三档。每档覆盖 5 种人数 × 3 种目标 × 20 个固定种子。为便于重放存档，第一席配置为真人，测试程序代其调用同一电脑策略。详见 archive/1.1/stress-*.json。旧版对照在 archive/1.0 中。
- legacy-v1.json 保存由 1.0 生成的四席第 3 轮存档及预期状态。运行 `python release.py TidalIsles-1.4.html` 在断网浏览器中测试正式文件，不需要生成调试版。smoke.py 仍需调试版。
- 在解压后的项目目录运行 `sha256sum -c SHA256SUMS` 可检查文件完整性。导入旧存档后，既往记录保持一致，电脑后续行动采用更新后的策略。

### 1.2 沙盘操作与验收

横拖旋转、纵拖调俯视角。滚轮可对准岛屿放大，在触摸屏上把两指放在岛屿两侧向外分开。也可以点岛名后选「拉近查看」。点击空白海面退出近景。左右方向键旋转，0 复位。小窗口中点「繁荣榜」可以展开或收起。对局操作、撤回和结算规则没有改变。

- navigation.js 负责岛屿定位和界面标签避让。运行 `node --test engine.test.mjs navigation.test.mjs` 检查规则和布局。
- 在 `node build.mjs --test` 后依次运行 `python camera.py`、`python reload.py`、`python smoke.py`。镜头验收使用 Playwright Chromium 和模拟触控。运行 `node build.mjs` 后用 `python release.py` 验证离线正式版。
- 1.2 测试记录位于 archive/1.2。历史记录在 archive 下按版本保留。测试不要求联网，构建前需备好依赖和 Chromium。

### 1.3 触控与首航验收

- 在浏览器中打开 TidalIsles-1.4.html。部分手机文件预览器会限制脚本执行，建议使用支持本地 HTML 的浏览器。
- first-voyage.js 根据本轮行动、持有订单、物资与航路计算新手提示。运行 `node --test *.test.mjs` 复测全部用例。
- 运行 `node build.mjs --test` 后执行 `python mobile.py` 检查调试版平面海图的模拟触控及横竖屏布局。运行 `node build.mjs` 后执行 `python touch-release.py` 检查断网正式版的三维触控首航，执行 `python release.py` 检查旧存档导入。
- 1.3 验收记录见 archive/1.3。旧版记录在 archive 目录。独立构建完毕且目录中没有同版本源码包时，使用 `bash pack.sh` 生成校验清单与压缩包。

### 1.4 正式版端到端回归

- persistence.js 单独管理偏好读取、进度写入、备份与旧窗口保护。用 `node --test *.test.mjs` 运行全部单元与规则测试。
- `python e2e.py` 在正式版中以界面命令完成三局，导出后自动用 verify-e2e.mjs 重放核对结算，结果见 e2e.txt。需已安装 Node.js、Python Playwright 和 Chromium。
- `python recovery.py` 在临时浏览器配置中模拟偏好与自动存档损坏、重复窗口、换步期间按下暂停、退出演示和重新加载。见 recovery.txt。
- `python migration.py TidalIsles-1.4.html 旧版.html` 通过旧版实际导出的 JSON 测试迁移。可附多个旧版文件路径，历史版本单独保留。见 migration.txt。
- 其余结果分列在 tests.txt、release.txt、touch-release.txt、reload.txt、smoke.txt、camera.txt、mobile.txt、balance.json。建议串行执行浏览器脚本以减轻软件渲染负载。正式文件无需联网，也不包含调试入口。

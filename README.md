# 潮汐群岛 · Tidal Isles

手绘墨线风格的海岛经营卡牌桌游。亲手掷出骰子收集鲜鱼、木材、矿石，趁潮汐涨落修陆桥、开航线，把货物运往灯塔城。每轮翻开一张事件卡，电脑对手会开口说话、主动找你交易。点自己的岛弹出行动转盘，拖动订单交货或打出商会卡。

[开始游玩 1.7](https://hszzha96-prog.github.io/tidal-isles/) · [查看全部版本](#版本历史) · [更新日志](CHANGELOG.md)

![潮汐群岛](thumb.jpg)

## 在线游玩

- 网页版：https://hszzha96-prog.github.io/tidal-isles/
- 手机上用浏览器打开后「添加到主屏幕」，就能像 App 一样全屏、离线游玩。

## 版本历史

| 版本 | 主题 | 主要变化 | 入口 |
|---|---|---|---|
| [**1.7**](CHANGELOG.md#v17) | 活潮 | 每轮事件卡与抉择、会说话和发起交易的对手、立体骰子、岛屿行动转盘、居民与货船。 | [在线游玩](https://hszzha96-prog.github.io/tidal-isles/) |
| [**1.6**](CHANGELOG.md#v16) | 港务大厅 | 加入港主等级、钻石、成长航线、船坞商会和对局回放。 | [离线版](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.6/TidalIsles-1.6.html) · [原始提交](https://github.com/hszzha96-prog/tidal-isles/commit/043e93b7761e0ba5ff27907f816b0b89632251df) |
| [**1.5**](CHANGELOG.md#v15) | 手绘纸面与手牌 | 手绘纸面界面，材料、订单和商会卡进入手牌区。 | [代码依据](CHANGELOG.md#v15) |
| [**1.4**](CHANGELOG.md#v14) | 存档保护与观战 | 新增上一次进度备份，降低多窗口覆盖存档的风险。 | [离线版](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.4/TidalIsles-1.4.html) · [源码包](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.4/TidalIsles-Source-1.4.zip) · [浏览源码](https://github.com/hszzha96-prog/tidal-isles/tree/161e1bff2498b3c0e47169eb40bc71bacff1c0e1) |
| [**1.3**](CHANGELOG.md#v13) | 手机横屏与首航 | 增加掷骰、修桥、交单三步引导，改善横屏操作。 | [离线版](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.3/TidalIsles-1.3.html) · [源码包](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.3/TidalIsles-Source-1.3.zip) · [浏览源码](https://github.com/hszzha96-prog/tidal-isles/tree/2ca8f8ffa5c71ad6709b4939331eb5650f528fe8) |
| [**1.2**](CHANGELOG.md#v12) | 沙盘导航 | 围绕目标岛屿缩放，旋转地图时岛名避让面板。 | [离线版](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.2/TidalIsles-1.2.html) · [源码包](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.2/TidalIsles-Source-1.2.zip) · [浏览源码](https://github.com/hszzha96-prog/tidal-isles/tree/9204724770b7087171ca8133bcd1598b5cad6be6) |
| [**1.1**](CHANGELOG.md#v11) | 电脑终局策略 | 电脑会为下一步留材料，订单板标出最后交货机会。 | [离线版](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.1/TidalIsles-1.1.html) · [源码包](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.1/TidalIsles-Source-1.1.zip) · [浏览源码](https://github.com/hszzha96-prog/tidal-isles/tree/cca87accb17461fc6c344a78888ed5846a947b3b) |
| [**1.0**](CHANGELOG.md#v10) | 海岛经营初版 | 掷骰收集物资，退潮修桥、涨潮开航，向灯塔城交货。 | [离线版](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.0/TidalIsles-1.0.html) · [源码包](https://github.com/hszzha96-prog/tidal-isles/raw/refs/heads/main/versions/1.0/TidalIsles-Source-1.0.zip) · [浏览源码](https://github.com/hszzha96-prog/tidal-isles/tree/4db809a0414160278689099bf76d53c2c1327473) |

[逐版更新与差异](CHANGELOG.md) · [文件校验值](versions/SHA256SUMS)

**试玩旧版前请先导出当前存档。** 下载 HTML 后在本地打开。多个版本在同一站点使用相同的存档键，请避免在同一浏览器中同时运行多个版本。1.5 仅有代码记录，尚未找到独立发行包。

## 1.7 · 活潮版

- **每轮事件**：开局默认开启，每轮翻开一张事件卡。全局事件有大潮、鱼汛、商队、灯节、海怪、皇家订单、海盗；抉择事件（漂流瓶、落难商船、行商、学者）由每位港主在自己回合二选一，不占行动
- **对手有性格**：三种电脑性格会在岛上冒出对白气泡，被收过路费、被海盗盯上、抢到皇家订单都会有反应；偶尔会主动找你换物资，你可以成交或婉拒
- **手感**：立体骰子掷出落地、点按墨晕与轻震动、卡牌随鼠标倾斜反光、按钮按压回弹、海怪和海盗来袭时画面震动；新增骰子、落卡、金币、号角音效
- **岛屿行动转盘**：点自己的岛，行动按钮绕岛展开
- **活起来的群岛**：岛上居民走动，交货和交易时货船沿航线驶过，海面随潮起伏；产出、繁荣点会从岛上飘起并飞向分数
- 旧存档按原规则重放，不受事件影响；可在「开启新航季」里关闭随机事件

## 1.6 · 港务大厅版

- **港务大厅**：港主等级、经验、钻石，一键继续航季
- **钻石奖励**：冠军按难度与局长发放，3 人以上亚军拿一半，另有每日首胜、成就、零违约奖励
- **成长航线**：30 级，每级领取钻石或解锁物品
- **船坞商会**：画风（春樱 / 秋枫 / 冬雪）、墨线、卡框、船帆、头像、玩法扩展包
- **扩展包**：新建筑「造船厂」、新商会卡「顺风满帆」「集市日」、进阶难度
- **航海档案**：胜率等数据统计、最近对局、整局回放
- **存档**：本网页版存在浏览器里，可在「设置 → 导出账号备份」带到其他设备；claude.ai 版本会用 Claude 账号云端自动同步

## 文件

| 文件 | 说明 |
|---|---|
| `index.html` | 完整游戏（单文件，内含 three.js r170，MIT 许可） |
| `manifest.webmanifest` · `sw.js` | 手机安装与离线缓存 |
| `icon-*.png` · `thumb.jpg` | 图标与预览图 |

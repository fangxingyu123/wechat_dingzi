# 打个螺丝小游戏

一款基于微信小游戏的休闲益智解谜游戏。

## 📝 项目说明

这是一个"打个螺丝"（Screw Pin Puzzle）小游戏的完整实现。玩家需要通过拧开螺丝，让木板按正确顺序掉落。

## 🎮 游戏特点

- ✅ 60个精心设计的关卡
- ✅ 简单易上手的操作方式
- ✅ 物理引擎驱动的真实掉落效果
- ✅ 道具系统（重置道具、额外孔位）
- ✅ 星级评定系统
- ✅ 本地数据持久化
- ✅ 音效和背景音乐
- ✅ 预留国际化接口

## 📁 项目结构

```
screw-game/
├── js/
│   ├── libs/              # 第三方库（需手动添加 matter.min.js）
│   ├── base/              # 基础类
│   ├── runtime/           # 运行时核心
│   │   ├── GameEngine.js      # 游戏引擎核心
│   │   ├── PhysicsWorld.js    # 物理世界管理
│   │   └── RenderEngine.js    # 渲染引擎
│   ├── player/            # 玩家交互
│   │   └── InputController.js # 输入控制器
│   ├── databus/           # 全局数据
│   │   └── DataBus.js         # 数据总线
│   ├── entities/          # 游戏实体
│   │   ├── Screw.js           # 螺丝实体
│   │   ├── WoodBoard.js       # 木板实体
│   │   └── Hole.js            # 孔位实体
│   ├── managers/          # 管理器
│   │   ├── LevelManager.js    # 关卡管理器
│   │   ├── ScoreManager.js    # 分数管理器
│   │   ├── AudioManager.js    # 音频管理器
│   │   ├── PropManager.js     # 道具管理器
│   │   └── StorageManager.js  # 存储管理器
│   └── utils/             # 工具函数
│       └── I18n.js            # 国际化模块
├── levels/
│   └── levels.json        # 关卡配置文件
├── images/                # 图片资源（需自行添加）
│   ├── bg/
│   ├── screws/
│   ├── boards/
│   └── ui/
├── audio/                 # 音频资源（需自行添加）
│   ├── bgm.mp3
│   ├── screw_turn.mp3
│   ├── board_fall.mp3
│   └── success.mp3
├── game.js               # 游戏入口
├── game.json             # 游戏配置
└── project.config.json   # 项目配置
```

## 🚀 快速开始

### 1. 环境准备

1. 下载并安装微信开发者工具
2. 注册微信小游戏账号，获取AppID

### 2. 安装依赖

由于项目使用了简化的物理引擎，如需完整物理效果，请：

1. 下载 Matter.js：https://github.com/liabru/matter-js
2. 将 `matter.min.js` 放到 `js/libs/` 目录
3. 在 `game.js` 中引入 Matter.js

### 3. 配置项目

1. 打开 `project.config.json`
2. 修改 `appid` 为你的小游戏AppID
3. 保存文件

### 4. 添加资源

需要自行添加以下资源文件：

**音频文件** (`audio/` 目录)：
- `bgm.mp3` - 背景音乐
- `screw_turn.mp3` - 螺丝旋转音效
- `board_fall.mp3` - 木板掉落音效
- `success.mp3` - 过关音效
- `fail.mp3` - 失败音效
- `button_click.mp3` - 按钮点击音效

**图片文件** (`images/` 目录，可选)：
- 背景图片
- UI图标
- 装饰元素

### 5. 运行项目

1. 用微信开发者工具打开项目目录
2. 选择"小游戏"类型
3. 点击"编译"按钮
4. 在模拟器中预览游戏

### 6. 真机预览

1. 点击工具栏的"预览"按钮
2. 使用微信扫描二维码
3. 在手机上体验游戏

## 🎯 核心功能说明

### 游戏引擎 (GameEngine)

负责游戏主循环、状态管理、模块协调。

主要状态：
- `LOADING` - 加载中
- `MENU` - 主菜单
- `PLAYING` - 游戏进行中
- `PAUSED` - 暂停
- `SUCCESS` - 过关成功

### 物理世界 (PhysicsWorld)

管理游戏物理模拟。当前使用简化版物理引擎，可以替换为完整的 Matter.js。

### 游戏实体

- **Screw（螺丝）**：可点击拧开，固定木板
- **WoodBoard（木板）**：受重力影响，会自由掉落
- **Hole（孔位）**：临时存放螺丝的位置

### 关卡系统

关卡配置在 `levels/levels.json` 中，支持：
- 自定义木板数量、尺寸、颜色
- 自定义螺丝位置
- 最优步数设定

### 道具系统

- **重置道具**：重新开始当前关卡（初始3个）
- **额外孔位道具**：添加2个临时螺丝孔（初始2个）

获得方式：
- 3星通关奖励
- 每日签到
- 观看广告（预留接口）

### 计分系统

- 基础分：1000分
- 步数奖励：步数越少，分数越高
- 星级评定：1-3星

### 数据存储

- 本地存储：关卡进度、用户设置
- 云端同步：支持微信云开发（需配置）

## 🔧 开发指南

### 添加新关卡

编辑 `levels/levels.json`：

```json
{
  "id": 61,
  "difficulty": "hard",
  "optimalSteps": 8,
  "boards": [...],
  "screws": [...],
  "holes": [...]
}
```

### 自定义物理参数

修改 `PhysicsWorld.js` 中的参数：

```javascript
{
  gravity: { x: 0, y: 1 },    // 重力
  friction: 0.3,               // 摩擦力
  restitution: 0.2,            // 弹性
  density: 0.001               // 密度
}
```

### 添加新道具

1. 在 `DataBus.js` 中添加道具类型
2. 在 `PropManager.js` 中实现道具效果
3. 在 `RenderEngine.js` 中添加UI显示

### 国际化

使用 `I18n.js` 管理多语言：

```javascript
import I18n from './js/utils/I18n'

const i18n = new I18n()
i18n.init('en-US')  // 切换到英文

const text = i18n.t('game_title')  // 获取翻译文本
```

## 📊 性能优化建议

1. **对象池**：复用游戏对象，减少GC
2. **离屏渲染**：静态元素使用离屏Canvas
3. **按需加载**：关卡数据按需加载
4. **资源预加载**：音频、图片提前加载

## 🐛 已知问题

1. 简化版物理引擎不支持复杂碰撞检测
2. 木板旋转时的碰撞检测不够精确
3. 大量木板同时掉落时可能有性能问题

建议集成完整的 Matter.js 物理引擎以获得更好的效果。

## 📝 更新日志

### v1.0.0 (2026-02-05)

- ✅ 完成核心游戏逻辑
- ✅ 实现60个关卡
- ✅ 添加道具系统
- ✅ 实现计分和星级系统
- ✅ 本地数据持久化
- ✅ 音效和背景音乐
- ✅ 预留国际化接口

## 📄 License

MIT License

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题，请联系开发者。

---

**祝你游戏开发愉快！** 🎮

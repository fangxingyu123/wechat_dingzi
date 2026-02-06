/**
 * GameEngine.js - 游戏引擎核心
 * 职责：游戏主循环、状态管理、模块协调
 */

import DataBus from '../databus/DataBus'
import PhysicsWorld from './PhysicsWorld'
import RenderEngine from './RenderEngine'
import InputController from '../player/InputController'
import LevelManager from '../managers/LevelManager'
import AudioManager from '../managers/AudioManager'
import ScoreManager from '../managers/ScoreManager'
import PropManager from '../managers/PropManager'
import StorageManager from '../managers/StorageManager'

export default class GameEngine {
  /**
   * 构造函数
   * @param {Canvas} canvas - Canvas对象
   * @param {CanvasRenderingContext2D} context - 2D绘图上下文
   * @param {number} width - 游戏宽度
   * @param {number} height - 游戏高度
   */
  constructor(canvas, context, width, height) {
    this.canvas = canvas
    this.ctx = context
    this.width = width
    this.height = height

    // 获取全局数据总线
    this.dataBus = DataBus.getInstance()

    // 初始化各个管理器
    this.physicsWorld = null
    this.renderEngine = null
    this.inputController = null
    this.levelManager = null
    this.audioManager = null
    this.scoreManager = null
    this.propManager = null
    this.storageManager = null

    // 游戏循环
    this.lastTime = Date.now()
    this.animationId = null
    this.isRunning = false

    console.log('GameEngine 构造完成', { width, height })
  }

  /**
   * 初始化游戏引擎
   */
  init() {
    console.log('GameEngine 初始化开始...')

    // 初始化存储管理器（最先初始化，加载用户数据）
    this.storageManager = new StorageManager()
    this.storageManager.init()
    const savedData = this.storageManager.loadGameProgress()
    if (savedData) {
      // 不自动加载关卡进度，始终从第1关开始
      // 只加载道具、设置等数据
      if (savedData.props) this.dataBus.props = savedData.props
      if (savedData.settings) this.dataBus.settings = savedData.settings
      if (savedData.totalScore) this.dataBus.totalScore = savedData.totalScore
      if (savedData.totalStars) this.dataBus.totalStars = savedData.totalStars
      console.log('加载存档数据（不加载关卡进度）:', savedData)
    }
    
    // 确保从第1关开始
    this.dataBus.currentLevel = 1
    this.dataBus.maxLevel = 1

    // 初始化物理引擎
    this.physicsWorld = new PhysicsWorld()
    this.physicsWorld.createWorld(this.width, this.height)

    // 初始化渲染引擎
    this.renderEngine = new RenderEngine(this.ctx, this.width, this.height)
    this.renderEngine.init()

    // 初始化输入控制器
    this.inputController = new InputController(this.canvas, this)
    this.inputController.init()

    // 初始化关卡管理器
    this.levelManager = new LevelManager(this.physicsWorld, this.width)
    this.levelManager.init()
    
    // 设置总关卡数到dataBus供UI使用
    this.dataBus.totalLevels = this.levelManager.getTotalLevels()

    // 初始化音频管理器
    this.audioManager = new AudioManager()
    this.audioManager.init()

    // 初始化分数管理器
    this.scoreManager = new ScoreManager()

    // 初始化道具管理器
    this.propManager = new PropManager(this)
    this.propManager.init()

    // 注册事件监听
    this.registerEvents()

    // 设置游戏状态为菜单
    this.dataBus.gameState = 'MENU'

    console.log('GameEngine 初始化完成')
  }

  /**
   * 注册事件监听
   */
  registerEvents() {
    // 螺丝被拧开事件
    this.dataBus.on('screw_unscrewed', (screw) => {
      this.dataBus.currentSteps++
      this.audioManager.playSound('screw_turn')
      console.log('螺丝被拧开:', screw.id, '当前步数:', this.dataBus.currentSteps)
    })

    // 木板掉落事件
    this.dataBus.on('board_dropped', (board) => {
      this.audioManager.playSound('board_fall')
      console.log('木板掉落:', board.id)
      this.checkLevelComplete()
    })

    // 关卡完成事件
    this.dataBus.on('level_complete', () => {
      this.onLevelComplete()
    })

    // 使用道具事件
    this.dataBus.on('prop_used', (propType) => {
      console.log('使用道具:', propType)
    })
    
    // 螺丝消除事件
    this.dataBus.on('screws_matched', (data) => {
      console.log('消除螺丝:', data)
      this.audioManager.playSound('screw_turn')
    })
  }

  /**
   * 启动游戏
   */
  start() {
    console.log('游戏启动')
    this.isRunning = true
    this.lastTime = Date.now()
    this.loop()
  }

  /**
   * 开始关卡
   * @param {number} levelId - 关卡ID
   */
  startLevel(levelId) {
    console.log('开始关卡:', levelId)

    // 清空游戏对象
    this.dataBus.clearGameObjects()

    // 生成关卡
    this.levelManager.generateLevel(levelId)

    // 设置当前关卡
    this.dataBus.currentLevel = levelId
    this.dataBus.gameState = 'PLAYING'
    this.dataBus.isPaused = false

    // 每局刷新道具次数：打散和清空各3次，重置不限
    this.dataBus.props.shuffle = 3
    this.dataBus.props.clear = 3

    // 播放背景音乐
    if (this.dataBus.settings.musicEnabled) {
      this.audioManager.playBGM('bgm')
    }
  }

  /**
   * 游戏主循环
   */
  loop() {
    if (!this.isRunning) return

    const now = Date.now()
    const deltaTime = Math.min((now - this.lastTime) / 1000, 0.1) // 限制最大时间步长
    this.lastTime = now

    // 更新游戏状态
    this.update(deltaTime)

    // 渲染游戏画面
    this.render()

    // 请求下一帧
    this.animationId = requestAnimationFrame(() => this.loop())
  }

  /**
   * 更新游戏状态
   * @param {number} deltaTime - 时间差（秒）
   */
  update(deltaTime) {
    // 游戏暂停时不更新
    if (this.dataBus.isPaused) return

    // 只在游戏进行中更新
    if (this.dataBus.gameState === 'PLAYING') {
      // 更新物理世界
      this.physicsWorld.step(deltaTime)

      // 更新游戏对象
      this.updateGameObjects(deltaTime)

      // 更新粒子效果
      this.updateParticles(deltaTime)
    }

    // 更新FPS
    this.dataBus.frame++
    if (this.dataBus.frame % 60 === 0) {
      this.dataBus.fps = Math.round(1 / deltaTime)
    }
  }

  /**
   * 更新游戏对象
   * @param {number} deltaTime - 时间差
   */
  updateGameObjects(deltaTime) {
    // 更新所有螺丝
    this.dataBus.screws.forEach(screw => {
      if (screw.update) {
        screw.update(deltaTime)
      }
    })

    // 更新所有木板
    this.dataBus.boards.forEach(board => {
      if (board.update) {
        board.update(deltaTime)
      }
    })
  }

  /**
   * 更新粒子效果
   * @param {number} deltaTime - 时间差
   */
  updateParticles(deltaTime) {
    // 更新粒子并移除过期的粒子
    this.dataBus.particles = this.dataBus.particles.filter(particle => {
      particle.update(deltaTime)
      return !particle.isDead
    })
  }

  /**
   * 渲染游戏画面
   */
  render() {
    this.renderEngine.render(this.dataBus)
  }

  /**
   * 检查关卡是否完成
   */
  checkLevelComplete() {
    if (this.dataBus.gameState !== 'PLAYING') return

    const isComplete = this.levelManager.checkLevelComplete()
    if (isComplete) {
      this.dataBus.emit('level_complete')
    }
  }

  /**
   * 关卡完成处理
   */
  onLevelComplete() {
    console.log('关卡完成!')
    this.dataBus.gameState = 'SUCCESS'

    // 播放成功音效
    this.audioManager.playSound('success')

    // 计算得分和星级
    const levelData = this.levelManager.getLevelData(this.dataBus.currentLevel)
    const score = this.scoreManager.calculateScore(
      this.dataBus.currentSteps,
      0 // 暂时不计算时间
    )
    const stars = this.scoreManager.calculateStars(
      this.dataBus.currentSteps,
      levelData.optimalSteps || this.dataBus.currentSteps
    )

    console.log('得分:', score, '星级:', stars)

    // 保存关卡数据
    this.dataBus.updateLevelData(this.dataBus.currentLevel, score, stars)
    this.scoreManager.saveLevelScore(this.dataBus.currentLevel, score, stars)

    // 3星通关奖励道具
    if (stars === 3) {
      this.dataBus.addProp('reset', 1)
      console.log('3星通关！奖励重置道具 x1')
    }

    // 保存游戏进度
    this.storageManager.saveGameProgress()

    // 延迟显示结算界面
    setTimeout(() => {
      this.showResultScreen(score, stars)
    }, 1000)
  }

  /**
   * 显示结算界面
   * @param {number} score - 得分
   * @param {number} stars - 星级
   */
  showResultScreen(score, stars) {
    // 这里应该显示UI结算界面
    // 暂时用console输出
    console.log('=== 关卡结算 ===')
    console.log('得分:', score)
    console.log('星级:', stars)
    console.log('步数:', this.dataBus.currentSteps)
    console.log('================')

    // 可以在这里触发UI事件
    this.dataBus.emit('show_result', { score, stars })
  }

  /**
   * 暂停游戏
   */
  pause() {
    if (this.dataBus.gameState === 'PLAYING') {
      this.dataBus.isPaused = true
      this.audioManager.pauseBGM()
      console.log('游戏暂停')
    }
  }

  /**
   * 恢复游戏
   */
  resume() {
    if (this.dataBus.isPaused) {
      this.dataBus.isPaused = false
      this.audioManager.resumeBGM()
      console.log('游戏恢复')
    }
  }

  /**
   * 重新开始当前关卡
   */
  restart() {
    console.log('重新开始关卡')
    this.startLevel(this.dataBus.currentLevel)
  }

  /**
   * 加载下一关
   */
  loadNextLevel() {
    const totalLevels = this.levelManager.getTotalLevels()
    const nextLevel = this.dataBus.currentLevel + 1
    if (nextLevel <= totalLevels) {
      this.startLevel(nextLevel)
    } else {
      console.log('恭喜！已完成所有关卡!')
      this.dataBus.gameState = 'MENU'
      
      // 显示通关提示
      wx.showModal && wx.showModal({
        title: '🎉 全部通关！',
        content: '恭喜你完成了所有关卡！',
        showCancel: false
      })
    }
  }

  /**
   * 返回主菜单
   */
  backToMenu() {
    console.log('返回主菜单')
    this.dataBus.gameState = 'MENU'
    this.audioManager.stopBGM()
    this.dataBus.clearGameObjects()
  }

  /**
   * 停止游戏
   */
  stop() {
    this.isRunning = false
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
    console.log('游戏停止')
  }

  /**
   * 销毁游戏引擎
   */
  destroy() {
    this.stop()
    this.inputController.destroy()
    this.audioManager.destroy()
    console.log('GameEngine 销毁')
  }
}

/**
 * DataBus.js - 全局数据总线
 * 职责：全局数据共享、事件通信
 */

export default class DataBus {
  constructor() {
    // 单例模式
    if (DataBus.instance) {
      return DataBus.instance
    }
    DataBus.instance = this

    // 初始化游戏数据
    this.reset()

    // 事件监听器
    this.eventListeners = {}
  }

  /**
   * 获取单例实例
   */
  static getInstance() {
    if (!DataBus.instance) {
      DataBus.instance = new DataBus()
    }
    return DataBus.instance
  }

  /**
   * 重置游戏数据
   */
  reset() {
    // 关卡数据
    this.currentLevel = 1        // 当前关卡
    this.maxLevel = 1             // 最高解锁关卡
    this.totalScore = 0           // 累计总分
    this.totalStars = 0           // 累计总星数
    this.currentSteps = 0         // 当前关卡步数
    this.levelScores = {}         // 每关得分记录
    this.levelStars = {}          // 每关星级记录

    // 道具数据
    this.props = {
      reset: -1,                  // 重置道具（-1表示无限次）
      shuffle: 3,                 // 打散功能，每局刷新3次
      clear: 3                    // 清空暂存区道具，每局刷新3次
    }

    // 用户设置
    this.settings = {
      soundEnabled: true,         // 音效开关
      musicEnabled: true,         // 音乐开关
      vibrationEnabled: true,     // 震动开关
      language: 'zh-CN'           // 语言设置
    }

    // 游戏状态
    this.gameState = 'LOADING'    // LOADING, MENU, PLAYING, PAUSED, SUCCESS, FAILED
    this.isPaused = false
    
    // 当前游戏对象
    this.screws = []              // 螺丝数组
    this.boards = []              // 木板数组
    this.holes = []               // 孔位数组
    this.constraints = []         // 物理约束数组
    this.particles = []           // 粒子效果数组
    
    // 积攒区数据
    this.storedScrews = []        // 暂存的螺丝（最多5个）
    this.maxStorageSlots = 5      // 最大暂存位

    // 性能统计
    this.frame = 0
    this.fps = 0
  }

  /**
   * 注册事件监听
   * @param {string} eventName - 事件名称
   * @param {Function} callback - 回调函数
   */
  on(eventName, callback) {
    if (!this.eventListeners[eventName]) {
      this.eventListeners[eventName] = []
    }
    this.eventListeners[eventName].push(callback)
  }

  /**
   * 移除事件监听
   * @param {string} eventName - 事件名称
   * @param {Function} callback - 回调函数
   */
  off(eventName, callback) {
    if (!this.eventListeners[eventName]) return

    const index = this.eventListeners[eventName].indexOf(callback)
    if (index > -1) {
      this.eventListeners[eventName].splice(index, 1)
    }
  }

  /**
   * 触发事件
   * @param {string} eventName - 事件名称
   * @param {any} data - 事件数据
   */
  emit(eventName, data) {
    if (!this.eventListeners[eventName]) return

    this.eventListeners[eventName].forEach(callback => {
      callback(data)
    })
  }

  /**
   * 清空所有游戏对象
   */
  clearGameObjects() {
    this.screws = []
    this.boards = []
    this.holes = []
    this.constraints = []
    this.particles = []
    this.storedScrews = []
    this.currentSteps = 0
  }
  
  /**
   * 添加螺丝到暂存区
   * @param {Object} screw - 螺丝对象
   * @returns {boolean} 是否成功
   */
  addScrewToStorage(screw) {
    // 检查是否已满
    if (this.storedScrews.length >= this.maxStorageSlots) {
      console.log('暂存区已满!')
      return false
    }
    
    // 添加到暂存区
    this.storedScrews.push({
      color: screw.color,
      id: screw.id
    })
    
    console.log('螺丝添加到暂存区:', screw.color, '当前数量:', this.storedScrews.length)
    
    // 检查是否有三个相同颜色可消除
    this.checkAndRemoveMatchingScrews()
    
    return true
  }
  
  /**
   * 检查并移除相同颜色的螺丝（三个消除）
   */
  checkAndRemoveMatchingScrews() {
    // 统计每种颜色的数量
    const colorCount = {}
    this.storedScrews.forEach(screw => {
      colorCount[screw.color] = (colorCount[screw.color] || 0) + 1
    })
    
    // 找出数量>=3的颜色
    for (let color in colorCount) {
      if (colorCount[color] >= 3) {
        // 移除三个相同颜色的螺丝
        let removed = 0
        this.storedScrews = this.storedScrews.filter(screw => {
          if (screw.color === color && removed < 3) {
            removed++
            return false
          }
          return true
        })
        
        console.log('消除三个相同颜色螺丝:', color)
        
        // 触发消除事件
        this.emit('screws_matched', { color, count: 3 })
        
        // 只处理一种颜色，然后递归检查
        if (this.storedScrews.length >= 3) {
          this.checkAndRemoveMatchingScrews()
        }
        break
      }
    }
  }
  
  /**
   * 清空暂存区
   */
  clearStorage() {
    this.storedScrews = []
    console.log('暂存区已清空')
  }
  
  /**
   * 获取暂存区可用空位数量
   * @returns {number}
   */
  getStorageAvailableSlots() {
    return this.maxStorageSlots - this.storedScrews.length
  }
  
  /**
   * 从暂存区移除指定位置的螺丝
   * @param {number} index - 槽位索引
   * @returns {Object|null} 移除的螺丝数据
   */
  removeScrewFromStorage(index) {
    if (index < 0 || index >= this.storedScrews.length) {
      console.warn('无效的暂存槽位索引:', index)
      return null
    }
    
    const screw = this.storedScrews.splice(index, 1)[0]
    console.log('从暂存区移除螺丝:', screw.color, '剩余:', this.storedScrews.length)
    
    return screw
  }

  /**
   * 更新关卡数据
   * @param {number} levelId - 关卡ID
   * @param {number} score - 得分
   * @param {number} stars - 星级
   */
  updateLevelData(levelId, score, stars) {
    // 更新关卡最高分
    if (!this.levelScores[levelId] || score > this.levelScores[levelId]) {
      this.levelScores[levelId] = score
    }

    // 更新关卡最高星级
    if (!this.levelStars[levelId] || stars > this.levelStars[levelId]) {
      const oldStars = this.levelStars[levelId] || 0
      this.levelStars[levelId] = stars
      this.totalStars += (stars - oldStars)
    }

    // 解锁下一关
    if (levelId >= this.maxLevel) {
      this.maxLevel = levelId + 1
    }

    // 累计总分
    this.totalScore += score
  }

  /**
   * 使用道具
   * @param {string} propType - 道具类型
   * @returns {boolean} 是否成功
   */
  useProp(propType) {
    // -1 表示无限次，直接返回成功，不扣减
    if (this.props[propType] === -1) {
      return true
    }
    if (this.props[propType] > 0) {
      this.props[propType]--
      return true
    }
    return false
  }

  /**
   * 添加道具
   * @param {string} propType - 道具类型
   * @param {number} count - 数量
   */
  addProp(propType, count = 1) {
    if (this.props[propType] !== undefined) {
      this.props[propType] += count
    }
  }

  /**
   * 获取道具数量
   * @param {string} propType - 道具类型
   * @returns {number}
   */
  getPropCount(propType) {
    const v = this.props[propType]
    if (v === undefined) return 0
    return v  // -1 表示无限
  }
}

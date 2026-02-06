/**
 * InputController.js - 输入控制器
 * 职责：处理用户触摸输入，转换为游戏操作
 */

import DataBus from '../databus/DataBus'

export default class InputController {
  /**
   * 构造函数
   * @param {Canvas} canvas - Canvas对象
   * @param {GameEngine} gameEngine - 游戏引擎
   */
  constructor(canvas, gameEngine) {
    this.canvas = canvas
    this.gameEngine = gameEngine
    this.dataBus = DataBus.getInstance()
    
    // 触摸状态
    this.touchStartX = 0
    this.touchStartY = 0
    this.touchStartTime = 0
    this.isTouching = false
    
    // 绑定事件处理函数的this
    this.handleTouchStart = this.onTouchStart.bind(this)
    this.handleTouchMove = this.onTouchMove.bind(this)
    this.handleTouchEnd = this.onTouchEnd.bind(this)
    
    console.log('InputController 构造完成')
  }

  /**
   * 初始化输入监听
   */
  init() {
    console.log('InputController 初始化...')
    
    // 微信小游戏使用 wx.onTouchStart/Move/End
    wx.onTouchStart(this.handleTouchStart)
    wx.onTouchMove(this.handleTouchMove)
    wx.onTouchEnd(this.handleTouchEnd)
    
    console.log('输入监听已绑定')
  }

  /**
   * 触摸开始处理
   * @param {TouchEvent} event - 触摸事件
   */
  onTouchStart(event) {
    if (!event.touches || event.touches.length === 0) return
    
    const touch = event.touches[0]
    this.touchStartX = touch.clientX
    this.touchStartY = touch.clientY
    this.touchStartTime = Date.now()
    this.isTouching = true
    
    // console.log('触摸开始:', this.touchStartX, this.touchStartY)
  }

  /**
   * 触摸移动处理
   * @param {TouchEvent} event - 触摸事件
   */
  onTouchMove(event) {
    if (!this.isTouching) return
    if (!event.touches || event.touches.length === 0) return
    
    // 可以在这里实现拖拽功能（如果需要）
  }

  /**
   * 触摸结束处理
   * @param {TouchEvent} event - 触摸事件
   */
  onTouchEnd(event) {
    if (!this.isTouching) return
    
    const touchDuration = Date.now() - this.touchStartTime
    
    // 只处理短时间触摸（点击）
    if (touchDuration < 300) {
      this.handleClick(this.touchStartX, this.touchStartY)
    }
    
    this.isTouching = false
  }

  /**
   * 处理点击
   * @param {number} x - 点击X坐标
   * @param {number} y - 点击Y坐标
   */
  handleClick(x, y) {
    // 优先检测UI点击（所有状态下都可以点击UI）
    const uiClick = this.gameEngine.renderEngine.uiManager.handleClick(x, y)
    
    if (uiClick) {
      if (uiClick.type === 'prop') {
        // 处理道具点击
        this.handlePropClick(uiClick.propType)
        return
      } else if (uiClick.type === 'pause') {
        // 处理暂停按钮
        this.gameEngine.pause()
        return
      } else if (uiClick.type === 'storage_slot') {
        // 处理暂存槽位点击（撤回螺丝）
        this.handleStorageSlotClick(uiClick.slotIndex)
        return
      }
    }
    
    // 只在游戏进行中处理游戏对象点击
    if (this.dataBus.gameState !== 'PLAYING') {
      // 可以处理其他UI点击
      this.handleUIClick(x, y)
      return
    }
    
    // 检测点击的游戏对象
    const clickedObject = this.detectClickedObject(x, y)
    
    if (clickedObject) {
      if (clickedObject.type === 'screw') {
        this.handleScrewClick(clickedObject.object)
      } else if (clickedObject.type === 'hole') {
        this.handleHoleClick(clickedObject.object)
      }
    }
  }

  /**
   * 检测点击的游戏对象
   * @param {number} x - 点击X坐标
   * @param {number} y - 点击Y坐标
   * @returns {Object|null}
   */
  detectClickedObject(x, y) {
    // 检测螺丝（从后向前遍历 = 从上层到下层）
    for (let i = this.dataBus.screws.length - 1; i >= 0; i--) {
      const screw = this.dataBus.screws[i]
      if (screw.containsPoint(x, y)) {
        // 核心规则：螺丝圆形区域与上层板子有任何重叠 → 不可点击
        if (this.isScrewBlocked(screw)) {
          console.log('螺丝被遮挡，无法点击:', screw.id)
          continue  // 跳过被遮挡的螺丝
        }
        return { type: 'screw', object: screw }
      }
    }
    
    // 检测孔位
    for (let i = this.dataBus.holes.length - 1; i >= 0; i--) {
      const hole = this.dataBus.holes[i]
      if (hole.containsPoint(x, y)) {
        return { type: 'hole', object: hole }
      }
    }
    
    // 检测木板（可选）
    // for (let i = this.dataBus.boards.length - 1; i >= 0; i--) {
    //   const board = this.dataBus.boards[i]
    //   if (board.containsPoint(x, y)) {
    //     return { type: 'board', object: board }
    //   }
    // }
    
    return null
  }

  /**
   * 执行点击螺丝操作
   * @param {Screw} screw - 被点击的螺丝
   */
  handleScrewClick(screw) {
    console.log('点击螺丝:', screw.id)
    
    // 检查是否可拧开
    if (!screw.canUnscrew()) {
      console.warn('螺丝无法拧开')
      // 可以播放失败音效或震动提示
      if (this.dataBus.settings.vibrationEnabled) {
        wx.vibrateShort && wx.vibrateShort()
      }
      return
    }
    
    // 检查暂存区是否已满
    if (this.dataBus.getStorageAvailableSlots() <= 0) {
      console.warn('暂存区已满，无法拧开更多螺丝')
      wx.showToast && wx.showToast({
        title: '暂存区已满',
        icon: 'none',
        duration: 1500
      })
      if (this.dataBus.settings.vibrationEnabled) {
        wx.vibrateShort && wx.vibrateShort()
      }
      return
    }
    
    // 拧开螺丝
    const success = screw.unscrew()
    
    if (success) {
      // 从所有关联的木板上移除螺丝
      screw.attachedBoards.forEach(board => {
        board.detachScrew(screw, this.gameEngine.physicsWorld)
      })
      
      // 添加到暂存区
      this.dataBus.addScrewToStorage(screw)
      
      // 触觉反馈
      if (this.dataBus.settings.vibrationEnabled) {
        wx.vibrateLong && wx.vibrateLong()
      }
    }
  }

  /**
   * 执行点击孔位操作
   * @param {Hole} hole - 被点击的孔位
   */
  handleHoleClick(hole) {
    console.log('点击孔位:', hole.id)
    
    // 这里可以实现螺丝拖放到孔位的功能
    // 暂时不实现，因为基础版本不需要这个功能
  }

  /**
   * 处理暂存槽位点击（撤回螺丝）
   * @param {number} slotIndex - 槽位索引
   */
  handleStorageSlotClick(slotIndex) {
    console.log('点击暂存槽位:', slotIndex)
    
    // 检查游戏状态
    if (this.dataBus.gameState !== 'PLAYING') {
      return
    }
    
    // 检查该槽位是否有螺丝
    if (slotIndex >= this.dataBus.storedScrews.length) {
      console.log('该槽位为空')
      return
    }
    
    // 从暂存区移除螺丝
    const screwData = this.dataBus.removeScrewFromStorage(slotIndex)
    
    if (screwData) {
      console.log('撤回螺丝，颜色:', screwData.color)
      
      // 显示提示
      wx.showToast && wx.showToast({
        title: '螺丝已撤回',
        icon: 'success',
        duration: 1000
      })
      
      // 触觉反馈
      if (this.dataBus.settings.vibrationEnabled) {
        wx.vibrateShort && wx.vibrateShort()
      }
    }
  }
  
  /**
   * 处理道具点击
   * @param {string} propType - 道具类型
   */
  handlePropClick(propType) {
    console.log('点击道具:', propType)
    
    // 检查游戏状态
    if (this.dataBus.gameState !== 'PLAYING') {
      console.warn('只能在游戏中使用道具')
      return
    }
    
    // 使用道具
    const success = this.gameEngine.propManager.useProp(propType)
    
    if (success) {
      console.log('道具使用成功:', propType)
      // 触觉反馈
      if (this.dataBus.settings.vibrationEnabled) {
        wx.vibrateShort && wx.vibrateShort()
      }
    } else {
      console.log('道具使用失败或数量不足')
      // 可以显示提示
      wx.showToast && wx.showToast({
        title: '道具不足',
        icon: 'none',
        duration: 1500
      })
    }
  }

  /**
   * 处理UI点击
   * @param {number} x - 点击X坐标
   * @param {number} y - 点击Y坐标
   */
  handleUIClick(x, y) {
    // 根据游戏状态处理不同的UI点击
    if (this.dataBus.gameState === 'MENU') {
      // 主菜单点击
      this.handleMenuClick(x, y)
    } else if (this.dataBus.gameState === 'SUCCESS' || this.dataBus.gameState === 'FAILED') {
      // 结算界面点击
      this.handleResultClick(x, y)
    }
  }

  /**
   * 处理主菜单点击
   * @param {number} x - 点击X坐标
   * @param {number} y - 点击Y坐标
   */
  handleMenuClick(x, y) {
    // 检测"开始游戏"按钮区域
    // 按钮位置: 中心在(centerX, centerY/2)，大小200x80
    const centerX = this.canvas.width / 2
    const centerY = this.canvas.height / 2
    
    const buttonX = centerX - 100
    const buttonY = centerY - 40
    const buttonWidth = 200
    const buttonHeight = 80
    
    if (x >= buttonX && x <= buttonX + buttonWidth &&
        y >= buttonY && y <= buttonY + buttonHeight) {
      console.log('开始游戏 - 点击按钮')
      this.gameEngine.startLevel(this.dataBus.currentLevel)
    }
  }

  /**
   * 处理结算界面点击
   * @param {number} x - 点击X坐标
   * @param {number} y - 点击Y坐标
   */
  handleResultClick(x, y) {
    // 简单示例：点击下半屏继续下一关
    if (y > this.canvas.height / 2) {
      console.log('加载下一关')
      this.gameEngine.loadNextLevel()
    }
  }

  /**
   * 检测螺丝是否被上层玻璃遮挡（核心规则）
   * 策略：螺丝中心在上层板子的扩展区域(+螺丝半径+描边)内 → 不可点击
   * @param {Screw} screw - 要检测的螺丝
   * @returns {boolean} - 是否被遮挡
   */
  isScrewBlocked(screw) {
    const screwBoards = screw.attachedBoards || []
    
    if (screwBoards.length === 0) {
      return false
    }
    
    let maxScrewBoardIndex = -1
    screwBoards.forEach(board => {
      const boardIndex = this.dataBus.boards.indexOf(board)
      if (boardIndex > maxScrewBoardIndex) {
        maxScrewBoardIndex = boardIndex
      }
    })
    
    // padding = 螺丝半径(15) + 白色描边(6) = 21
    const blockPadding = (screw.radius || 15) + 6
    
    for (let i = maxScrewBoardIndex + 1; i < this.dataBus.boards.length; i++) {
      const board = this.dataBus.boards[i]
      
      if (board.isDropping || board.hasDropped || board.isShattered) {
        continue
      }
      
      if (board.containsPoint(screw.x, screw.y, blockPadding)) {
        return true
      }
    }
    
    return false
  }

  /**
   * 销毁输入控制器
   */
  destroy() {
    // 移除事件监听
    wx.offTouchStart(this.handleTouchStart)
    wx.offTouchMove(this.handleTouchMove)
    wx.offTouchEnd(this.handleTouchEnd)
    
    console.log('InputController 已销毁')
  }
}

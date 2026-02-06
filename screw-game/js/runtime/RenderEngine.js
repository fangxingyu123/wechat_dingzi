/**
 * RenderEngine.js - 渲染引擎
 * 职责：管理游戏画面渲染
 */

import UIManager from '../ui/UIManager'

export default class RenderEngine {
  /**
   * 构造函数
   * @param {CanvasRenderingContext2D} ctx - 2D绘图上下文
   * @param {number} width - 画布宽度
   * @param {number} height - 画布高度
   */
  constructor(ctx, width, height) {
    this.ctx = ctx
    this.width = width
    this.height = height
    
    // UI管理器
    this.uiManager = new UIManager(ctx, width, height)
    
    // 离屏Canvas（用于优化）
    this.offscreenCanvas = null
    this.offscreenCtx = null
    
    console.log('RenderEngine 构造完成', { width, height })
  }

  /**
   * 初始化渲染引擎
   */
  init() {
    console.log('RenderEngine 初始化...')
    
    // 设置绘图参数
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    
    console.log('渲染引擎初始化完成')
  }

  /**
   * 清空画布
   */
  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height)
  }

  /**
   * 渲染背景
   */
  renderBackground() {
    const ctx = this.ctx
    
    // 天空渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height)
    gradient.addColorStop(0, '#87CEEB')
    gradient.addColorStop(0.5, '#B0E0E6')
    gradient.addColorStop(1, '#E0F6FF')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, this.width, this.height)
    
    // 装饰性云朵
    this.drawCloud(80, 80, 40)
    this.drawCloud(this.width - 100, 100, 35)
    this.drawCloud(this.width / 2, 60, 30)
  }
  
  /**
   * 绘制云朵装饰
   */
  drawCloud(x, y, size) {
    const ctx = this.ctx
    ctx.save()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
    
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.arc(x + size * 0.8, y, size * 0.8, 0, Math.PI * 2)
    ctx.arc(x + size * 1.4, y, size * 0.6, 0, Math.PI * 2)
    ctx.fill()
    
    ctx.restore()
  }

  /**
   * 渲染所有游戏对象
   * @param {DataBus} dataBus - 数据总线
   */
  renderGameObjects(dataBus) {
    // 渲染孔位
    dataBus.holes.forEach(hole => {
      hole.render(this.ctx)
    })
    
    // 渲染木板
    dataBus.boards.forEach(board => {
      board.render(this.ctx)
    })
    
    // 渲染螺丝（被遮盖的螺丝变淡）
    dataBus.screws.forEach(screw => {
      const blocked = this.isScrewBlocked(screw, dataBus)
      if (blocked) {
        this.ctx.save()
        this.ctx.globalAlpha = 0.25  // 被遮盖的螺丝变淡
        screw.render(this.ctx)
        this.ctx.restore()
      } else {
        screw.render(this.ctx)
      }
    })
    
    // 渲染粒子效果
    this.renderParticles(dataBus.particles)
  }

  /**
   * 检测螺丝是否被上层玻璃遮挡
   * 策略：螺丝中心点在上层板子的「扩展区域」(板子形状 + screwRadius + 白色描边)内 → 被遮挡
   * 这样只要螺丝圆形与板子视觉区域有任何交叉，就判定遮挡
   */
  isScrewBlocked(screw, dataBus) {
    const screwBoards = screw.attachedBoards || []
    if (screwBoards.length === 0) return false
    
    let maxScrewBoardIndex = -1
    screwBoards.forEach(board => {
      const idx = dataBus.boards.indexOf(board)
      if (idx > maxScrewBoardIndex) maxScrewBoardIndex = idx
    })
    
    // padding = 螺丝半径(15) + 白色描边(6) = 21，保证视觉重叠就判遮挡
    const blockPadding = (screw.radius || 15) + 6
    
    for (let i = maxScrewBoardIndex + 1; i < dataBus.boards.length; i++) {
      const board = dataBus.boards[i]
      if (board.isDropping || board.hasDropped || board.isShattered) continue
      
      if (board.containsPoint(screw.x, screw.y, blockPadding)) {
        return true
      }
    }
    return false
  }

  /**
   * 渲染UI层
   * @param {DataBus} dataBus - 数据总线
   */
  renderUI(dataBus) {
    if (dataBus.gameState === 'MENU') {
      this.renderMenu(dataBus)
    } else if (dataBus.gameState === 'PLAYING') {
      this.renderGameUI(dataBus)
    } else if (dataBus.gameState === 'SUCCESS') {
      this.renderSuccessUI(dataBus)
    } else if (dataBus.gameState === 'PAUSED') {
      this.renderPauseUI(dataBus)
    }
  }

  /**
   * 渲染主菜单
   * @param {DataBus} dataBus - 数据总线
   */
  renderMenu(dataBus) {
    this.uiManager.renderMenu()
  }

  /**
   * 渲染游戏UI
   * @param {DataBus} dataBus - 数据总线
   */
  renderGameUI(dataBus) {
    // 只渲染UI层，不渲染背景
    this.uiManager.renderGameUIOnly()
  }


  /**
   * 渲染成功界面
   * @param {DataBus} dataBus - 数据总线
   */
  renderSuccessUI(dataBus) {
    // 半透明遮罩
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    this.ctx.fillRect(0, 0, this.width, this.height)
    
    // 成功面板
    const panelWidth = 300
    const panelHeight = 400
    const panelX = (this.width - panelWidth) / 2
    const panelY = (this.height - panelHeight) / 2
    
    this.ctx.fillStyle = '#FFFFFF'
    this.ctx.fillRect(panelX, panelY, panelWidth, panelHeight)
    
    // 标题
    this.ctx.fillStyle = '#4CAF50'
    this.ctx.font = 'bold 36px Arial'
    this.ctx.fillText('关卡完成!', this.width / 2, panelY + 60)
    
    // 星级（简化显示）
    this.ctx.font = '48px Arial'
    this.ctx.fillText('⭐⭐⭐', this.width / 2, panelY + 140)
    
    // 步数
    this.ctx.fillStyle = '#666666'
    this.ctx.font = '20px Arial'
    this.ctx.fillText(`步数: ${dataBus.currentSteps}`, this.width / 2, panelY + 200)
    
    // 继续按钮
    this.ctx.fillStyle = '#4CAF50'
    this.ctx.fillRect(panelX + 50, panelY + 280, panelWidth - 100, 50)
    
    this.ctx.fillStyle = '#FFFFFF'
    this.ctx.font = 'bold 24px Arial'
    this.ctx.fillText('下一关', this.width / 2, panelY + 305)
    
    // 提示文字
    this.ctx.fillStyle = '#999999'
    this.ctx.font = '14px Arial'
    this.ctx.fillText('点击屏幕继续', this.width / 2, panelY + 360)
  }

  /**
   * 渲染暂停界面
   * @param {DataBus} dataBus - 数据总线
   */
  renderPauseUI(dataBus) {
    // 半透明遮罩
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    this.ctx.fillRect(0, 0, this.width, this.height)
    
    // 暂停文字
    this.ctx.fillStyle = '#FFFFFF'
    this.ctx.font = 'bold 48px Arial'
    this.ctx.fillText('游戏暂停', this.width / 2, this.height / 2)
    
    this.ctx.font = '20px Arial'
    this.ctx.fillText('点击继续', this.width / 2, this.height / 2 + 60)
  }

  /**
   * 渲染粒子特效
   * @param {Array} particles - 粒子数组
   */
  renderParticles(particles) {
    particles.forEach(particle => {
      if (particle.render) {
        particle.render(this.ctx)
      }
    })
  }

  /**
   * 主渲染函数（每帧调用）
   * @param {DataBus} dataBus - 数据总线
   */
  render(dataBus) {
    // 清空画布
    this.clear()
    
    // 渲染背景
    this.renderBackground()
    
    // 渲染游戏对象（只在游戏进行中或成功状态）
    if (dataBus.gameState === 'PLAYING' || 
        dataBus.gameState === 'SUCCESS' || 
        dataBus.gameState === 'PAUSED') {
      this.renderGameObjects(dataBus)
    }
    
    // 渲染UI
    this.renderUI(dataBus)
    
    // 调试信息（可选）
    if (false) { // 改为true显示调试信息
      this.renderDebugInfo(dataBus)
    }
  }

  /**
   * 渲染调试信息
   * @param {DataBus} dataBus - 数据总线
   */
  renderDebugInfo(dataBus) {
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    this.ctx.fillRect(10, this.height - 80, 150, 70)
    
    this.ctx.fillStyle = '#00FF00'
    this.ctx.font = '14px monospace'
    this.ctx.textAlign = 'left'
    this.ctx.fillText(`FPS: ${dataBus.fps}`, 15, this.height - 65)
    this.ctx.fillText(`Screws: ${dataBus.screws.length}`, 15, this.height - 45)
    this.ctx.fillText(`Boards: ${dataBus.boards.length}`, 15, this.height - 25)
    
    this.ctx.textAlign = 'center'
  }
}

/**
 * UIManager.js - UI管理器
 * 职责：管理所有UI元素的渲染和交互
 */

import DataBus from '../databus/DataBus'

export default class UIManager {
  constructor(ctx, width, height) {
    this.ctx = ctx
    this.width = width
    this.height = height
    this.dataBus = DataBus.getInstance()
    
    // UI布局配置 - 上中下三区域布局
    this.layout = {
      // 顶部信息栏（简化版）
      topBar: {
        height: 50,
        pauseButton: { x: 20, y: 10, size: 30 },
        levelInfo: { x: width / 2, y: 25 }
      },
      
      // 积攒区（暂存螺丝）
      storageArea: {
        top: 50,
        height: 100,
        y: 50,
        maxSlots: 5, // 最多5个暂存位
        slotSize: 40,
        slotSpacing: 10
      },
      
      // 游戏区域（主要游戏区，增加下方掉落空间）
      gameArea: {
        top: 160,
        bottom: height - 180,  // 增加50px掉落空间（从-130改为-180）
        height: height - 160 - 180  // 动态计算高度
      },
      
      // 底部道具栏（向下移50px）
      propBar: {
        height: 130,
        y: height - 130,
        buttons: [
          { type: 'shuffle', x: width / 4, icon: '🔀' },  // 打散功能
          { type: 'clear', x: width / 2, icon: '🧹' },   // 清空
          { type: 'reset', x: width * 3 / 4, icon: '🔄' }  // 重置
        ]
      }
    }
    
    console.log('UIManager 构造完成')
  }

  /**
   * 渲染主菜单
   */
  renderMenu() {
    const ctx = this.ctx
    
    // 背景渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height)
    gradient.addColorStop(0, '#87CEEB')  // 天蓝色
    gradient.addColorStop(1, '#E0F6FF')  // 浅蓝色
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, this.width, this.height)
    
    // 游戏标题
    ctx.save()
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 5
    
    ctx.fillStyle = '#FF6B6B'
    ctx.font = 'bold 48px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('打个螺丝', this.width / 2, this.height / 4)
    ctx.restore()
    
    // 开始游戏按钮
    this.drawButton(
      this.width / 2 - 100,
      this.height / 2 - 40,
      200,
      80,
      '开始游戏',
      '#4CAF50'
    )
    
    // 关卡信息
    ctx.fillStyle = '#666'
    ctx.font = '20px Arial'
    ctx.fillText(
      `当前关卡: ${this.dataBus.currentLevel} / ${this.dataBus.totalLevels || 3}`,
      this.width / 2,
      this.height / 2 + 80
    )
  }

  /**
   * 渲染游戏界面（完整版，包含背景）
   */
  renderGame() {
    // 渲染背景
    this.renderBackground()
    
    // 渲染顶部栏
    this.renderTopBar()
    
    // 渲染底部道具栏
    this.renderPropBar()
  }
  
  /**
   * 仅渲染游戏UI层（不包含背景，用于游戏状态）
   */
  renderGameUIOnly() {
    // 渲染顶部栏
    this.renderTopBar()
    
    // 渲染积攒区
    this.renderStorageArea()
    
    // 渲染底部道具栏
    this.renderPropBar()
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
   * 渲染顶部栏
   */
  renderTopBar() {
    const ctx = this.ctx
    const { topBar } = this.layout
    
    // 半透明白色背景
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.fillRect(0, 0, this.width, topBar.height)
    
    // 暂停按钮
    this.drawPauseButton(
      topBar.pauseButton.x,
      topBar.pauseButton.y,
      topBar.pauseButton.size
    )
    
    // 关卡信息
    ctx.fillStyle = '#333'
    ctx.font = 'bold 18px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(
      `第 ${this.dataBus.currentLevel} 关`,
      topBar.levelInfo.x,
      topBar.levelInfo.y
    )
    
    // 进度条（右侧）
    const progressBarX = this.width - 80
    const progressBarY = 15
    this.drawProgressBar(progressBarX, progressBarY, 70, 20)
  }
  
  /**
   * 渲染积攒区（暂存螺丝）
   */
  renderStorageArea() {
    const ctx = this.ctx
    const { storageArea } = this.layout
    
    // 背景
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.fillRect(0, storageArea.y, this.width, storageArea.height)
    
    // 底部分割线
    ctx.strokeStyle = '#DDD'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, storageArea.y + storageArea.height)
    ctx.lineTo(this.width, storageArea.y + storageArea.height)
    ctx.stroke()
    
    // 标题
    ctx.fillStyle = '#666'
    ctx.font = 'bold 14px Arial'
    ctx.textAlign = 'left'
    ctx.fillText('暂存区 (三个相同消除)', 15, storageArea.y + 20)
    
    // 绘制暂存槽位
    const centerY = storageArea.y + storageArea.height / 2 + 10
    const totalWidth = storageArea.maxSlots * (storageArea.slotSize + storageArea.slotSpacing)
    const startX = (this.width - totalWidth) / 2
    
    for (let i = 0; i < storageArea.maxSlots; i++) {
      const x = startX + i * (storageArea.slotSize + storageArea.slotSpacing)
      this.drawStorageSlot(x, centerY, storageArea.slotSize, i)
    }
  }
  
  /**
   * 绘制暂存槽位
   */
  drawStorageSlot(x, y, size, index) {
    const ctx = this.ctx
    const storedScrews = this.dataBus.storedScrews || []
    const screw = storedScrews[index]
    
    // 槽位背景
    ctx.save()
    ctx.strokeStyle = '#CCC'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 3])
    ctx.beginPath()
    ctx.arc(x + size / 2, y, size / 2, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
    
    // 如果有螺丝，绘制螺丝
    if (screw) {
      ctx.save()
      ctx.fillStyle = screw.color || '#888'
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)'
      ctx.shadowBlur = 5
      ctx.beginPath()
      ctx.arc(x + size / 2, y, size / 2 - 5, 0, Math.PI * 2)
      ctx.fill()
      
      // 螺丝纹路
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x + size / 2 - 8, y)
      ctx.lineTo(x + size / 2 + 8, y)
      ctx.moveTo(x + size / 2, y - 8)
      ctx.lineTo(x + size / 2, y + 8)
      ctx.stroke()
      ctx.restore()
    }
  }

  /**
   * 绘制暂停按钮
   */
  drawPauseButton(x, y, size) {
    const ctx = this.ctx
    
    // 圆形背景
    ctx.save()
    ctx.fillStyle = '#2196F3'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)'
    ctx.shadowBlur = 5
    ctx.beginPath()
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    
    // 暂停图标（两条竖线）
    ctx.fillStyle = '#FFFFFF'
    const barWidth = size / 6
    const barHeight = size / 2
    const centerX = x + size / 2
    const centerY = y + size / 2
    
    ctx.fillRect(centerX - barWidth - 2, centerY - barHeight / 2, barWidth, barHeight)
    ctx.fillRect(centerX + 2, centerY - barHeight / 2, barWidth, barHeight)
  }

  /**
   * 绘制进度条
   */
  drawProgressBar(x, y, width, height) {
    const ctx = this.ctx
    const totalLevels = this.dataBus.totalLevels || 3
    const progress = this.dataBus.currentLevel / totalLevels
    
    // 背景
    ctx.fillStyle = '#DDD'
    ctx.fillRect(x, y, width, height)
    
    // 进度
    const gradient = ctx.createLinearGradient(x, y, x + width, y)
    gradient.addColorStop(0, '#4CAF50')
    gradient.addColorStop(1, '#8BC34A')
    ctx.fillStyle = gradient
    ctx.fillRect(x, y, width * progress, height)
    
    // 文字 - 显示关卡数而不是百分比
    ctx.fillStyle = '#333'
    ctx.font = '12px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(`${this.dataBus.currentLevel}/${totalLevels}`, x + width / 2, y + height / 2 + 4)
  }

  /**
   * 渲染底部道具栏
   */
  renderPropBar() {
    const ctx = this.ctx
    const { propBar } = this.layout
    
    // 半透明白色背景
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.fillRect(0, propBar.y, this.width, propBar.height)
    
    // 顶部分割线
    ctx.strokeStyle = '#DDD'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, propBar.y)
    ctx.lineTo(this.width, propBar.y)
    ctx.stroke()
    
    // 道具按钮
    propBar.buttons.forEach(button => {
      this.drawPropButton(button)
    })
  }

  /**
   * 绘制道具按钮
   */
  drawPropButton(button) {
    const ctx = this.ctx
    const { propBar } = this.layout
    const centerY = propBar.y + propBar.height / 2
    const size = 60
    
    // 按钮背景
    ctx.save()
    ctx.shadowColor = 'rgba(0, 0, 0, 0.2)'
    ctx.shadowBlur = 8
    
    const colors = {
      'shuffle': '#9C27B0',    // 打散功能 - 紫色
      'clear': '#FF9800',
      'reset': '#4CAF50',
      'extra_hole': '#9C27B0'  // 兼容旧名称
    }
    
    ctx.fillStyle = colors[button.type] || '#999'
    ctx.beginPath()
    ctx.arc(button.x, centerY, size / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    
    // 图标
    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 32px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(button.icon, button.x, centerY)
    
    // 道具数量
    const count = this.dataBus.props[button.type]
    if (count === -1) {
      // 无限次 - 显示 ∞ 标记
      ctx.fillStyle = '#4CAF50'
      ctx.beginPath()
      ctx.arc(button.x + size / 2 - 5, centerY - size / 2 + 5, 15, 0, Math.PI * 2)
      ctx.fill()
      
      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 14px Arial'
      ctx.fillText('∞', button.x + size / 2 - 5, centerY - size / 2 + 5)
    } else if (count > 0) {
      ctx.fillStyle = '#FF5252'
      ctx.beginPath()
      ctx.arc(button.x + size / 2 - 5, centerY - size / 2 + 5, 15, 0, Math.PI * 2)
      ctx.fill()
      
      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 12px Arial'
      ctx.fillText(`+${count}`, button.x + size / 2 - 5, centerY - size / 2 + 5)
    }
    
    // 道具名称
    const names = {
      'shuffle': '打散',       // 打散功能
      'clear': '清空',
      'reset': '重置',
      'extra_hole': '打散'     // 兼容旧名称
    }
    ctx.fillStyle = '#666'
    ctx.font = '14px Arial'
    ctx.fillText(names[button.type], button.x, centerY + size / 2 + 20)
  }

  /**
   * 绘制通用按钮
   */
  drawButton(x, y, width, height, text, color) {
    const ctx = this.ctx
    
    ctx.save()
    // 阴影
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 5
    
    // 按钮背景
    ctx.fillStyle = color
    this.roundRect(x, y, width, height, 10)
    ctx.fill()
    ctx.restore()
    
    // 按钮文字
    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 24px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, x + width / 2, y + height / 2)
  }

  /**
   * 绘制圆角矩形
   */
  roundRect(x, y, width, height, radius) {
    const ctx = this.ctx
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.arc(x + width - radius, y + radius, radius, -Math.PI / 2, 0)
    ctx.lineTo(x + width, y + height - radius)
    ctx.arc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2)
    ctx.lineTo(x + radius, y + height)
    ctx.arc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI)
    ctx.lineTo(x, y + radius)
    ctx.arc(x + radius, y + radius, radius, Math.PI, Math.PI * 3 / 2)
    ctx.closePath()
  }

  /**
   * 检测点击
   */
  handleClick(x, y) {
    const { propBar, topBar, storageArea } = this.layout
    
    // 检测暂停按钮（最高优先级）
    const { pauseButton } = topBar
    if (x >= pauseButton.x && x <= pauseButton.x + pauseButton.size &&
        y >= pauseButton.y && y <= pauseButton.y + pauseButton.size) {
      return { type: 'pause' }
    }
    
    // 检测积攒区槽位点击（可撤回螺丝）
    if (y >= storageArea.y && y < storageArea.y + storageArea.height) {
      const centerY = storageArea.y + storageArea.height / 2 + 10
      const totalWidth = storageArea.maxSlots * (storageArea.slotSize + storageArea.slotSpacing)
      const startX = (this.width - totalWidth) / 2
      
      // 检测点击了哪个槽位
      for (let i = 0; i < storageArea.maxSlots; i++) {
        const slotX = startX + i * (storageArea.slotSize + storageArea.slotSpacing)
        const slotCenterX = slotX + storageArea.slotSize / 2
        
        const dx = x - slotCenterX
        const dy = y - centerY
        const distance = Math.sqrt(dx * dx + dy * dy)
        
        if (distance < storageArea.slotSize / 2) {
          return { type: 'storage_slot', slotIndex: i }
        }
      }
      
      // 点击了积攒区但不在槽位上，阻止穿透
      return { type: 'storage', area: 'storage' }
    }
    
    // 检测道具按钮点击
    if (y > propBar.y) {
      const centerY = propBar.y + propBar.height / 2
      const size = 60
      
      for (let button of propBar.buttons) {
        const dx = x - button.x
        const dy = y - centerY
        const distance = Math.sqrt(dx * dx + dy * dy)
        
        if (distance < size / 2) {
          return { type: 'prop', propType: button.type }
        }
      }
      
      // 点击了道具栏区域但不在按钮上，也要阻止穿透
      return { type: 'prop_bar', area: 'prop_bar' }
    }
    
    return null
  }
}

/**
 * Screw.js - 螺丝实体
 * 职责：螺丝对象的表现和行为
 */

import DataBus from '../databus/DataBus'

export default class Screw {
  /**
   * 构造函数
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} radius - 半径
   * @param {number} id - 唯一标识
   * @param {string} color - 螺丝颜色
   */
  constructor(x, y, radius = 20, id = null, color = null) {
    this.id = id || `screw_${Date.now()}_${Math.random()}`
    this.x = x
    this.y = y
    this.radius = radius
    this.angle = 0 // 旋转角度
    
    // 彩色螺丝 - 5种鲜亮色：珊瑚红、天蓝、金黄、亮紫、翠绿
    const colors = ['#FF6B6B', '#4FC3F7', '#FFD54F', '#BA68C8', '#81C784']
    this.color = color || colors[Math.floor(Math.random() * colors.length)]
    
    // 状态
    this.state = 'IDLE' // IDLE, HIGHLIGHTED, UNSCREWING, REMOVED
    this.canBeUnscrewed = true
    this.isHighlighted = false
    
    // 动画相关
    this.animationTime = 0
    this.animationDuration = 0.3 // 拧开动画时长（秒）
    this.scale = 1.0 // 缩放比例
    
    // 物理刚体
    this.physicsBody = null
    
    // 关联的木板
    this.attachedBoards = []
    
    this.dataBus = DataBus.getInstance()
    
    console.log('Screw 创建:', this.id, { x, y })
  }

  /**
   * 创建物理刚体
   * @param {PhysicsWorld} physicsWorld - 物理世界
   */
  createPhysicsBody(physicsWorld) {
    this.physicsBody = physicsWorld.createCircleBody(
      this.x,
      this.y,
      this.radius,
      {
        isStatic: true, // 螺丝是静态对象
        density: 0.001,
        friction: 0.3
      }
    )
    
    physicsWorld.addBody(this.physicsBody)
  }

  /**
   * 检测螺丝是否可以拧开
   * @returns {boolean}
   */
  canUnscrew() {
    // 已经被移除
    if (this.state === 'REMOVED' || this.state === 'UNSCREWING') {
      return false
    }
    
    // 检查是否有木板压住
    // 这里简化处理，实际应该检查物理引擎的碰撞
    // 可以检查关联的木板数量和层级关系
    
    return this.canBeUnscrewed
  }

  /**
   * 拧开螺丝
   */
  unscrew() {
    if (!this.canUnscrew()) {
      console.warn('螺丝无法拧开:', this.id)
      return false
    }
    
    console.log('开始拧开螺丝:', this.id)
    this.state = 'UNSCREWING'
    this.animationTime = 0
    
    // 触发事件
    this.dataBus.emit('screw_unscrewed', this)
    
    return true
  }

  /**
   * 高亮显示
   */
  highlight() {
    if (this.canUnscrew()) {
      this.isHighlighted = true
      this.state = 'HIGHLIGHTED'
    }
  }

  /**
   * 取消高亮
   */
  unhighlight() {
    if (this.state === 'HIGHLIGHTED') {
      this.isHighlighted = false
      this.state = 'IDLE'
    }
  }

  /**
   * 添加关联木板
   * @param {WoodBoard} board - 木板对象
   */
  attachBoard(board) {
    if (!this.attachedBoards.includes(board)) {
      this.attachedBoards.push(board)
    }
  }

  /**
   * 移除关联木板
   * @param {WoodBoard} board - 木板对象
   */
  detachBoard(board) {
    const index = this.attachedBoards.indexOf(board)
    if (index > -1) {
      this.attachedBoards.splice(index, 1)
    }
  }

  /**
   * 更新状态
   * @param {number} deltaTime - 时间差（秒）
   */
  update(deltaTime) {
    // 拧开动画
    if (this.state === 'UNSCREWING') {
      this.animationTime += deltaTime
      const progress = Math.min(this.animationTime / this.animationDuration, 1)
      
      // 旋转动画（旋转360度）
      this.angle = progress * Math.PI * 2
      
      // 缩放动画（逐渐缩小）
      this.scale = 1.0 - progress * 0.5
      
      // 动画完成
      if (progress >= 1) {
        this.state = 'REMOVED'
        this.scale = 0
        
        // 从数组中移除
        const index = this.dataBus.screws.indexOf(this)
        if (index > -1) {
          this.dataBus.screws.splice(index, 1)
        }
        
        console.log('螺丝已移除:', this.id)
      }
    }
    
    // 高亮闪烁效果
    if (this.isHighlighted) {
      this.scale = 1.0 + Math.sin(Date.now() / 200) * 0.1
    }
  }

  /**
   * 渲染螺丝（图2风格：彩色圆形带+号）
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    if (this.state === 'REMOVED') return
    
    ctx.save()
    
    // 移动到螺丝位置
    ctx.translate(this.x, this.y)
    ctx.rotate(this.angle)
    ctx.scale(this.scale, this.scale)
    
    // 绘制光晕（高亮状态）
    if (this.isHighlighted) {
      ctx.beginPath()
      ctx.arc(0, 0, this.radius + 10, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
      ctx.fill()
    }
    
    // 阴影效果
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = 3
    
    // 绘制螺丝主体（彩色圆形）
    ctx.beginPath()
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = this.color
    ctx.fill()
    
    // 重置阴影
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    ctx.shadowOffsetY = 0
    
    // 绘制边缘高光
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.lineWidth = 2
    ctx.stroke()
    
    // 绘制+号标记（图2风格）
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    
    const crossSize = this.radius * 0.5
    ctx.beginPath()
    ctx.moveTo(-crossSize, 0)
    ctx.lineTo(crossSize, 0)
    ctx.moveTo(0, -crossSize)
    ctx.lineTo(0, crossSize)
    ctx.stroke()
    
    ctx.restore()
  }

  /**
   * 检测点击
   * @param {number} x - 点击X坐标
   * @param {number} y - 点击Y坐标
   * @returns {boolean}
   */
  containsPoint(x, y) {
    const dx = x - this.x
    const dy = y - this.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    return distance <= this.radius + 10 // 增大点击区域
  }
}

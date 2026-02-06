/**
 * WoodBoard.js - 木板实体（玻璃板）
 * 职责：木板对象的物理和渲染
 * 支持旋转角度 + 旋转后碰撞检测
 */

import DataBus from '../databus/DataBus'
import GlassShardParticle from './GlassShardParticle'

export default class WoodBoard {
  /**
   * 构造函数
   * @param {number} x - 中心X坐标
   * @param {number} y - 中心Y坐标
   * @param {number} width - 宽度
   * @param {number} height - 高度
   * @param {string} color - 颜色
   * @param {Array} screwHoles - 螺丝孔位置数组
   * @param {number} id - 唯一标识
   * @param {string} shape - 形状：'rectangle', 'circle', 'triangle'
   */
  constructor(x, y, width, height, color, screwHoles = [], id = null, shape = 'rectangle') {
    this.id = id || `board_${Date.now()}_${Math.random()}`
    this.x = x
    this.y = y
    this.width = width
    this.height = height
    this.color = color
    this.angle = 0  // 旋转角度（弧度），由LevelManager在创建后设置
    this.shape = shape || 'rectangle'
    
    // 螺丝孔（相对于木板中心的坐标）
    this.screwHoles = screwHoles
    
    // 固定的螺丝
    this.attachedScrews = []
    this.constraints = []
    
    // 状态
    this.hasDropped = false
    this.isDropping = false
    this.isShattered = false
    
    // 物理刚体
    this.physicsBody = null
    
    this.dataBus = DataBus.getInstance()
    
    console.log('WoodBoard 创建:', this.id, { x, y, width, height, color, shape: this.shape })
  }

  createPhysicsBody(physicsWorld) {
    this.physicsBody = physicsWorld.createRectangleBody(
      this.x,
      this.y,
      this.width,
      this.height,
      {
        isStatic: false,
        density: 0.001,
        friction: 0.3,
        restitution: 0.2,
        frictionAir: 0.01
      }
    )
    
    // 同步初始角度到物理体
    if (this.physicsBody && this.angle !== 0) {
      this.physicsBody.angle = this.angle
    }
    
    physicsWorld.addBody(this.physicsBody)
  }

  attachScrew(screw, physicsWorld) {
    if (this.attachedScrews.includes(screw)) return
    
    this.attachedScrews.push(screw)
    screw.attachBoard(this)
    
    if (this.physicsBody && screw.physicsBody) {
      const constraint = physicsWorld.createConstraint(
        this.physicsBody,
        screw.physicsBody,
        {
          stiffness: 1,
          length: 0,
          damping: 0
        }
      )
      
      this.constraints.push(constraint)
      console.log('木板固定到螺丝:', this.id, '->', screw.id)
    }
  }

  detachScrew(screw, physicsWorld) {
    const index = this.attachedScrews.indexOf(screw)
    if (index === -1) return
    
    this.attachedScrews.splice(index, 1)
    screw.detachBoard(this)
    
    if (this.constraints[index]) {
      physicsWorld.removeConstraint(this.constraints[index])
      this.constraints.splice(index, 1)
      
      console.log('木板从螺丝脱离:', this.id, '->', screw.id)
    }
    
    if (this.attachedScrews.length === 0) {
      this.startDropping()
    }
  }
  
  startDropping() {
    if (this.isDropping) return
    
    this.isDropping = true
    console.log('木板开始自由下落:', this.id)
    
    if (this.physicsBody) {
      this.physicsBody.isStatic = false
      this.physicsBody.isSleeping = false
      this.physicsBody.velocityY = 50
      this.physicsBody.angularVelocity = (Math.random() - 0.5) * 3
    }
  }

  checkDropped() {
    if (this.hasDropped) return true
    if (!this.physicsBody) return false
    
    if (this.physicsBody.isOffScreen) {
      this.shatter()
      return true
    }
    
    if (this.physicsBody.isSleeping && this.physicsBody.y > 300) {
      this.shatter()
      return true
    }
    
    return false
  }
  
  shatter() {
    if (this.isShattered) return
    
    this.hasDropped = true
    this.isShattered = true
    
    const particles = GlassShardParticle.createShatterEffect(
      this.x, this.y, this.width, this.height, this.color
    )
    
    particles.forEach(p => this.dataBus.particles.push(p))
    
    console.log('玻璃碎裂:', this.id, '生成', particles.length, '个碎片')
    
    this.dataBus.emit('board_dropped', this)
  }
  
  /**
   * 检测点是否在玻璃内（支持旋转 + 可选扩展边距）
   * @param {number} x - 世界X坐标
   * @param {number} y - 世界Y坐标
   * @param {number} padding - 扩展边距（用于遮挡检测时把白色描边考虑进去）
   */
  containsPoint(x, y, padding) {
    const pad = padding || 0
    let dx = x - this.x
    let dy = y - this.y
    
    // 反向旋转测试点到板子本地坐标系
    if (this.angle !== 0) {
      const cos = Math.cos(-this.angle)
      const sin = Math.sin(-this.angle)
      const rx = dx * cos - dy * sin
      const ry = dx * sin + dy * cos
      dx = rx
      dy = ry
    }
    
    switch (this.shape) {
      case 'circle':
        const radius = this.width / 2 + pad
        return Math.sqrt(dx * dx + dy * dy) <= radius
        
      case 'triangle':
        const halfW = this.width / 2 + pad
        const halfH = this.height / 2 + pad
        const tx = 0, ty = -halfH
        const lx = -halfW, ly = halfH
        const rx2 = halfW, ry2 = halfH
        
        const det = (ly - ry2) * (tx - rx2) + (rx2 - lx) * (ty - ry2)
        const a = ((ly - ry2) * (dx - rx2) + (rx2 - lx) * (dy - ry2)) / det
        const b = ((ry2 - ty) * (dx - rx2) + (tx - rx2) * (dy - ry2)) / det
        const c = 1 - a - b
        
        return a >= 0 && b >= 0 && c >= 0
        
      case 'rectangle':
      default:
        return Math.abs(dx) <= this.width / 2 + pad && 
               Math.abs(dy) <= this.height / 2 + pad
    }
  }

  getAttachedScrews() {
    return this.attachedScrews
  }

  update(deltaTime) {
    if (this.isShattered) return
    
    if (this.physicsBody) {
      this.x = this.physicsBody.x
      this.y = this.physicsBody.y
      this.angle = this.physicsBody.angle || 0
    }
    
    if (this.isDropping && !this.hasDropped) {
      this.checkDropped()
    }
  }

  /**
   * 渲染木板（支持旋转）
   */
  render(ctx) {
    if (this.isShattered) return
    
    ctx.save()
    
    ctx.translate(this.x, this.y)
    ctx.rotate(this.angle)
    
    // 阴影效果
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)'
    ctx.shadowBlur = 15
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 5
    
    switch (this.shape) {
      case 'circle':
        this.renderCircle(ctx)
        break
      case 'triangle':
        this.renderTriangle(ctx)
        break
      case 'rectangle':
      default:
        this.renderRectangle(ctx)
        break
    }
    
    ctx.restore()
  }
  
  renderRectangle(ctx) {
    const baseColor = this.hexToRgb(this.color)
    const borderPad = 6  // 白色描边扩展量
    const cornerR = Math.min(this.height / 2, 25)  // 大圆角（胶囊感）
    
    // ===== 白色粗描边（贴纸效果）=====
    ctx.fillStyle = '#FFFFFF'
    this.roundRect(ctx, -this.width / 2 - borderPad, -this.height / 2 - borderPad, 
      this.width + borderPad * 2, this.height + borderPad * 2, cornerR + borderPad)
    ctx.fill()
    
    // 重置阴影（描边画完后关闭阴影，避免内部重复投影）
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    
    // ===== 玻璃主体 =====
    const gradient = ctx.createLinearGradient(0, -this.height / 2, 0, this.height / 2)
    gradient.addColorStop(0, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.85)`)
    gradient.addColorStop(0.5, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.7)`)
    gradient.addColorStop(1, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.8)`)
    
    ctx.fillStyle = gradient
    this.roundRect(ctx, -this.width / 2, -this.height / 2, this.width, this.height, cornerR)
    ctx.fill()
    
    // 高光
    const highlightGradient = ctx.createLinearGradient(0, -this.height / 2, 0, -this.height / 4)
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)')
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    
    ctx.fillStyle = highlightGradient
    this.roundRect(ctx, -this.width / 2 + 3, -this.height / 2 + 3, this.width - 6, this.height / 3, cornerR - 2)
    ctx.fill()
    
    this.drawScrewHoles(ctx)
  }
  
  renderCircle(ctx) {
    const baseColor = this.hexToRgb(this.color)
    const radius = this.width / 2
    const borderPad = 6
    
    // ===== 白色粗描边（贴纸效果）=====
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(0, 0, radius + borderPad, 0, Math.PI * 2)
    ctx.fill()
    
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    
    // ===== 玻璃主体 =====
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
    gradient.addColorStop(0, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.85)`)
    gradient.addColorStop(0.7, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.7)`)
    gradient.addColorStop(1, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.8)`)
    
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, Math.PI * 2)
    ctx.fill()
    
    // 高光
    const highlightGradient = ctx.createRadialGradient(-radius * 0.3, -radius * 0.3, 0, 0, 0, radius * 0.6)
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.5)')
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    
    ctx.fillStyle = highlightGradient
    ctx.beginPath()
    ctx.arc(0, 0, radius * 0.6, 0, Math.PI * 2)
    ctx.fill()
    
    this.drawScrewHoles(ctx)
  }
  
  renderTriangle(ctx) {
    const baseColor = this.hexToRgb(this.color)
    const halfWidth = this.width / 2
    const halfHeight = this.height / 2
    const borderPad = 6
    
    // ===== 白色粗描边（贴纸效果）=====
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.moveTo(0, -halfHeight - borderPad * 1.5)
    ctx.lineTo(-halfWidth - borderPad, halfHeight + borderPad)
    ctx.lineTo(halfWidth + borderPad, halfHeight + borderPad)
    ctx.closePath()
    ctx.fill()
    
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    
    // ===== 玻璃主体 =====
    ctx.beginPath()
    ctx.moveTo(0, -halfHeight)
    ctx.lineTo(-halfWidth, halfHeight)
    ctx.lineTo(halfWidth, halfHeight)
    ctx.closePath()
    
    const gradient = ctx.createLinearGradient(0, -halfHeight, 0, halfHeight)
    gradient.addColorStop(0, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.85)`)
    gradient.addColorStop(0.5, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.7)`)
    gradient.addColorStop(1, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.8)`)
    
    ctx.fillStyle = gradient
    ctx.fill()
    
    // 高光
    ctx.beginPath()
    ctx.moveTo(0, -halfHeight + 5)
    ctx.lineTo(-halfWidth * 0.6, 0)
    ctx.lineTo(halfWidth * 0.6, 0)
    ctx.closePath()
    
    const highlightGradient = ctx.createLinearGradient(0, -halfHeight, 0, 0)
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)')
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    
    ctx.fillStyle = highlightGradient
    ctx.fill()
    
    this.drawScrewHoles(ctx)
  }
  
  drawScrewHoles(ctx) {
    this.screwHoles.forEach(hole => {
      const holeRadius = 15
      
      const gradient = ctx.createRadialGradient(
        hole.localX, hole.localY, 0,
        hole.localX, hole.localY, holeRadius
      )
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0.6)')
      gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.3)')
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)')
      
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(hole.localX, hole.localY, holeRadius, 0, Math.PI * 2)
      ctx.fill()
      
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(hole.localX, hole.localY, holeRadius - 1, 0, Math.PI * 2)
      ctx.stroke()
      
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)'
      ctx.beginPath()
      ctx.arc(hole.localX, hole.localY, holeRadius - 3, 0, Math.PI * 2)
      ctx.fill()
    })
  }
  
  roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.arcTo(x + width, y, x + width, y + radius, radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius)
    ctx.lineTo(x + radius, y + height)
    ctx.arcTo(x, y + height, x, y + height - radius, radius)
    ctx.lineTo(x, y + radius)
    ctx.arcTo(x, y, x + radius, y, radius)
    ctx.closePath()
  }
  
  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 }
  }

  darkenColor(color, amount) {
    const num = parseInt(color.replace('#', ''), 16)
    const r = Math.max(0, (num >> 16) - amount * 255)
    const g = Math.max(0, ((num >> 8) & 0x00FF) - amount * 255)
    const b = Math.max(0, (num & 0x0000FF) - amount * 255)
    return `rgb(${r}, ${g}, ${b})`
  }
}

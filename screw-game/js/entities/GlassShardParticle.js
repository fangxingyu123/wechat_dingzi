/**
 * GlassShardParticle.js - 玻璃碎片粒子
 * 职责：玻璃板碎裂时的碎片飞散效果，营造解压感
 */

export default class GlassShardParticle {
  /**
   * 构造函数
   * @param {number} x - 初始X坐标
   * @param {number} y - 初始Y坐标
   * @param {string} color - 颜色（hex）
   * @param {string} type - 碎片类型: 'shard'(玻璃碎片), 'spark'(火花), 'dust'(粉尘)
   */
  constructor(x, y, color, type = 'shard') {
    this.x = x
    this.y = y
    this.color = color
    this.type = type
    
    const rgb = this.hexToRgb(color)
    this.r = rgb.r
    this.g = rgb.g
    this.b = rgb.b
    
    // 根据类型设置不同参数
    if (type === 'shard') {
      // 玻璃碎片 - 大块，飞得远
      this.size = 4 + Math.random() * 12
      this.velocityX = (Math.random() - 0.5) * 400
      this.velocityY = -150 - Math.random() * 300
      this.angle = Math.random() * Math.PI * 2
      this.angularVelocity = (Math.random() - 0.5) * 15
      this.life = 0.8 + Math.random() * 0.6
      this.gravity = 600
      // 碎片的多边形顶点（随机不规则形状）
      this.vertices = this.generateShardVertices()
    } else if (type === 'spark') {
      // 闪光粒子 - 小，快速消失
      this.size = 2 + Math.random() * 4
      this.velocityX = (Math.random() - 0.5) * 300
      this.velocityY = -100 - Math.random() * 250
      this.angle = 0
      this.angularVelocity = 0
      this.life = 0.3 + Math.random() * 0.4
      this.gravity = 200
      this.vertices = null
    } else {
      // 粉尘 - 很小，缓慢飘散
      this.size = 1 + Math.random() * 3
      this.velocityX = (Math.random() - 0.5) * 120
      this.velocityY = -50 - Math.random() * 100
      this.angle = 0
      this.angularVelocity = 0
      this.life = 0.5 + Math.random() * 0.8
      this.gravity = 80
      this.vertices = null
    }
    
    this.maxLife = this.life
    this.alpha = 1
    this.isDead = false
    
    // 弹跳标记
    this.hasBounced = false
  }
  
  /**
   * 生成不规则碎片顶点
   */
  generateShardVertices() {
    const numVertices = 3 + Math.floor(Math.random() * 3) // 3-5个顶点
    const vertices = []
    for (let i = 0; i < numVertices; i++) {
      const angle = (i / numVertices) * Math.PI * 2 + (Math.random() - 0.5) * 0.8
      const dist = 0.5 + Math.random() * 0.5 // 随机距离
      vertices.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist
      })
    }
    return vertices
  }
  
  /**
   * 更新粒子状态
   * @param {number} deltaTime - 时间步长（秒）
   */
  update(deltaTime) {
    if (this.isDead) return
    
    // 重力
    this.velocityY += this.gravity * deltaTime
    
    // 更新位置
    this.x += this.velocityX * deltaTime
    this.y += this.velocityY * deltaTime
    
    // 旋转
    this.angle += this.angularVelocity * deltaTime
    
    // 空气阻力
    this.velocityX *= (1 - 0.5 * deltaTime)
    
    // 减少生命
    this.life -= deltaTime
    
    // 透明度渐变
    this.alpha = Math.max(0, this.life / this.maxLife)
    
    // 碎片类型的额外效果：缩小
    if (this.type === 'shard') {
      // 后半段开始缩小
      if (this.life < this.maxLife * 0.3) {
        this.size *= (1 - 2 * deltaTime)
      }
    }
    
    // 死亡判定
    if (this.life <= 0 || this.size < 0.5) {
      this.isDead = true
    }
  }
  
  /**
   * 渲染粒子
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    if (this.isDead || this.alpha <= 0) return
    
    ctx.save()
    ctx.globalAlpha = this.alpha
    
    if (this.type === 'shard' && this.vertices) {
      // 渲染玻璃碎片（不规则多边形 + 半透明玻璃质感）
      ctx.translate(this.x, this.y)
      ctx.rotate(this.angle)
      
      // 碎片主体
      ctx.beginPath()
      this.vertices.forEach((v, i) => {
        const px = v.x * this.size
        const py = v.y * this.size
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      })
      ctx.closePath()
      
      // 半透明填充（玻璃感）
      ctx.fillStyle = `rgba(${this.r}, ${this.g}, ${this.b}, 0.6)`
      ctx.fill()
      
      // 高光边缘
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.7 * this.alpha})`
      ctx.lineWidth = 1
      ctx.stroke()
      
      // 反光点
      if (this.size > 5) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * this.alpha})`
        ctx.beginPath()
        ctx.arc(0, -this.size * 0.15, this.size * 0.15, 0, Math.PI * 2)
        ctx.fill()
      }
      
    } else if (this.type === 'spark') {
      // 闪光粒子（圆形发光）
      const gradient = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.size
      )
      gradient.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`)
      gradient.addColorStop(0.4, `rgba(${this.r}, ${this.g}, ${this.b}, ${this.alpha * 0.8})`)
      gradient.addColorStop(1, `rgba(${this.r}, ${this.g}, ${this.b}, 0)`)
      
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
      ctx.fill()
      
    } else {
      // 粉尘（小圆点）
      ctx.fillStyle = `rgba(${this.r}, ${this.g}, ${this.b}, ${this.alpha * 0.5})`
      ctx.beginPath()
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
      ctx.fill()
    }
    
    ctx.restore()
  }
  
  /**
   * 十六进制颜色转RGB
   */
  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 200, g: 200, b: 200 }
  }
  
  /**
   * 在指定位置生成玻璃碎裂效果的所有粒子
   * @param {number} x - 碎裂中心X
   * @param {number} y - 碎裂中心Y
   * @param {number} width - 玻璃宽度
   * @param {number} height - 玻璃高度
   * @param {string} color - 玻璃颜色
   * @returns {Array<GlassShardParticle>} 粒子数组
   */
  static createShatterEffect(x, y, width, height, color) {
    const particles = []
    
    // 大碎片 (8-15块)
    const shardCount = 8 + Math.floor(Math.random() * 8)
    for (let i = 0; i < shardCount; i++) {
      // 在玻璃范围内随机生成碎片起点
      const px = x + (Math.random() - 0.5) * width * 0.8
      const py = y + (Math.random() - 0.5) * height * 0.6
      particles.push(new GlassShardParticle(px, py, color, 'shard'))
    }
    
    // 闪光粒子 (10-15个)
    const sparkCount = 10 + Math.floor(Math.random() * 6)
    for (let i = 0; i < sparkCount; i++) {
      const px = x + (Math.random() - 0.5) * width
      const py = y + (Math.random() - 0.5) * height * 0.4
      particles.push(new GlassShardParticle(px, py, color, 'spark'))
    }
    
    // 粉尘 (8-12个)
    const dustCount = 8 + Math.floor(Math.random() * 5)
    for (let i = 0; i < dustCount; i++) {
      const px = x + (Math.random() - 0.5) * width * 1.2
      const py = y + (Math.random() - 0.5) * height * 0.3
      particles.push(new GlassShardParticle(px, py, '#FFFFFF', 'dust'))
    }
    
    return particles
  }
}

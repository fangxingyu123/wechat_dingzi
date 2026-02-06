/**
 * Hole.js - 孔位实体
 * 职责：提供临时螺丝存放位置（额外孔位道具使用）
 */

export default class Hole {
  /**
   * 构造函数
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} radius - 半径
   * @param {number} id - 唯一标识
   */
  constructor(x, y, radius = 15, id = null) {
    this.id = id || `hole_${Date.now()}_${Math.random()}`
    this.x = x
    this.y = y
    this.radius = radius
    
    // 状态
    this.isEmpty = true // 是否为空
    this.screw = null   // 存放的螺丝
    this.isTemporary = false // 是否为临时孔位（道具创建的）
    
    console.log('Hole 创建:', this.id, { x, y })
  }

  /**
   * 检测是否可以放置螺丝
   * @returns {boolean}
   */
  canPlaceScrew() {
    return this.isEmpty
  }

  /**
   * 放置螺丝
   * @param {Screw} screw - 螺丝对象
   * @returns {boolean}
   */
  placeScrew(screw) {
    if (!this.canPlaceScrew()) {
      return false
    }
    
    this.screw = screw
    this.isEmpty = false
    
    // 更新螺丝位置
    screw.x = this.x
    screw.y = this.y
    
    console.log('螺丝放入孔位:', screw.id, '->', this.id)
    return true
  }

  /**
   * 移除螺丝
   * @returns {Screw|null}
   */
  removeScrew() {
    const screw = this.screw
    this.screw = null
    this.isEmpty = true
    
    console.log('螺丝从孔位移除:', screw ? screw.id : 'null')
    return screw
  }

  /**
   * 渲染孔位
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    ctx.save()
    
    // 移动到孔位位置
    ctx.translate(this.x, this.y)
    
    // 绘制孔位背景（深色圆形）
    ctx.beginPath()
    ctx.arc(0, 0, this.radius + 5, 0, Math.PI * 2)
    ctx.fillStyle = '#666666'
    ctx.fill()
    
    // 绘制孔位内圈
    ctx.beginPath()
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = '#333333'
    ctx.fill()
    
    // 绘制边缘阴影
    ctx.strokeStyle = '#222222'
    ctx.lineWidth = 2
    ctx.stroke()
    
    // 如果是临时孔位，添加虚线边框
    if (this.isTemporary) {
      ctx.setLineDash([5, 5])
      ctx.strokeStyle = '#FFD700'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0, 0, this.radius + 8, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
    }
    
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
    return distance <= this.radius + 5
  }
}

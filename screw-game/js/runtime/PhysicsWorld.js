/**
 * PhysicsWorld.js - 物理世界管理
 * 职责：封装Matter.js物理引擎，管理物理世界
 * 
 * 注意：由于微信小游戏环境需要引入Matter.js，本模块提供接口封装
 * 实际项目中需要先下载 matter.min.js 到 js/libs/ 目录
 */

import DataBus from '../databus/DataBus'

export default class PhysicsWorld {
  constructor() {
    this.engine = null
    this.world = null
    this.dataBus = DataBus.getInstance()
    
    // Matter.js 模块（需要在实际项目中引入）
    this.Matter = null
    
    console.log('PhysicsWorld 构造完成')
  }

  /**
   * 创建物理世界
   * @param {number} width - 世界宽度
   * @param {number} height - 世界高度
   */
  createWorld(width, height) {
    try {
      // 尝试获取Matter.js（需要提前引入）
      // 在实际项目中，需要在game.js之前加载 matter.min.js
      // 这里使用简化的物理模拟，或者提供接口让开发者集成Matter.js
      
      console.log('创建物理世界:', width, height)
      
      // 简化版物理引擎初始化（不依赖Matter.js）
      this.width = width
      this.height = height
      this.gravity = { x: 0, y: 1 } // 重力加速度
      
      // 物理对象集合
      this.bodies = []
      this.constraints = []
      
      // 游戏区域边界（防止物体掉到功能按钮区）
      // 布局：顶部50 + 积攒区100 + 游戏区(动态) + 掉落空间50 + 道具栏130
      this.gameAreaTop = 160
      this.gameAreaBottom = height - 180  // 增加50px掉落空间
      this.floorY = this.gameAreaBottom  // 地板位置
      
      console.log('物理世界创建完成（简化版），游戏区域:', this.gameAreaTop, '-', this.gameAreaBottom)
      
    } catch (error) {
      console.error('物理引擎初始化失败:', error)
    }
  }

  /**
   * 添加刚体到物理世界
   * @param {Object} body - 刚体对象
   */
  addBody(body) {
    if (!this.bodies.includes(body)) {
      this.bodies.push(body)
    }
  }

  /**
   * 移除刚体
   * @param {Object} body - 要移除的刚体
   */
  removeBody(body) {
    const index = this.bodies.indexOf(body)
    if (index > -1) {
      this.bodies.splice(index, 1)
    }
  }

  /**
   * 创建约束（螺丝固定木板）
   * @param {Object} bodyA - 木板刚体
   * @param {Object} bodyB - 螺丝刚体
   * @param {Object} options - 约束选项
   * @returns {Object} 约束对象
   */
  createConstraint(bodyA, bodyB, options = {}) {
    const constraint = {
      bodyA: bodyA,
      bodyB: bodyB,
      stiffness: options.stiffness || 1,
      length: options.length || 0,
      damping: options.damping || 0,
      pointA: options.pointA || { x: 0, y: 0 },
      pointB: options.pointB || { x: 0, y: 0 }
    }
    
    this.constraints.push(constraint)
    return constraint
  }

  /**
   * 移除约束（拧开螺丝）
   * @param {Object} constraint - 约束对象
   */
  removeConstraint(constraint) {
    const index = this.constraints.indexOf(constraint)
    if (index > -1) {
      this.constraints.splice(index, 1)
      
      // 标记相关木板为自由状态
      if (constraint.bodyA) {
        constraint.bodyA.isFree = true
      }
    }
  }

  /**
   * 更新物理模拟（改进版重力系统）
   * @param {number} deltaTime - 时间步长（秒）
   */
  step(deltaTime) {
    // 限制时间步长防止穿透
    const dt = Math.min(deltaTime, 0.033)
    const gravityStrength = 980  // 接近真实重力加速度 px/s²
    
    this.bodies.forEach(body => {
      if (body.isStatic || body.isOffScreen) return

      // 获取约束此物体的所有约束点
      const constraints = this.getBodyConstraints(body)
      
      if (constraints.length === 0) {
        // ===== 完全自由：重力加速下落 =====
        
        // 重力加速度
        body.velocityY = (body.velocityY || 0) + gravityStrength * dt
        body.velocityX = (body.velocityX || 0)
        
        // 更新位置
        body.x += body.velocityX * dt
        body.y += body.velocityY * dt
        
        // 旋转
        body.angle = (body.angle || 0) + (body.angularVelocity || 0) * dt
        
        // 空气阻力
        body.velocityX *= 0.995
        body.angularVelocity = (body.angularVelocity || 0) * 0.99
        
        // 地面碰撞
        const halfH = body.height ? body.height / 2 : (body.radius || 15)
        const bodyBottom = body.y + halfH
        
        if (bodyBottom >= this.floorY) {
          body.y = this.floorY - halfH
          
          // 碰到地面立即标记为睡眠（触发碎裂效果）
          body.velocityY = 0
          body.velocityX = 0
          body.angularVelocity = 0
          body.isSleeping = true
        }
        
        // 离屏检测（掉出屏幕底部太远）
        if (body.y > this.height + 200) {
          body.isOffScreen = true
        }
        
        // 左右边界
        const halfW = body.width ? body.width / 2 : (body.radius || 15)
        if (body.x - halfW < 0) {
          body.x = halfW
          body.velocityX = Math.abs(body.velocityX) * 0.3
        } else if (body.x + halfW > this.width) {
          body.x = this.width - halfW
          body.velocityX = -Math.abs(body.velocityX) * 0.3
        }
        
      } else if (constraints.length === 1) {
        // ===== 单点固定：钟摆运动 =====
        const constraint = constraints[0]
        // bodyA是木板，bodyB是螺丝
        const pivot = (constraint.bodyA === body) ? constraint.bodyB : constraint.bodyA
        
        if (pivot) {
          const dx = body.x - pivot.x
          const dy = body.y - pivot.y
          const distance = Math.sqrt(dx * dx + dy * dy)
          
          if (distance > 0.5) {
            const currentAngle = Math.atan2(dy, dx)
            
            // 重力对摆运动的切向分量
            // F_tangential = m*g*sin(θ)，其中θ是与竖直方向的夹角
            // 角加速度 = g * sin(θ) / L
            const angleFromVertical = currentAngle - Math.PI / 2
            const angularAcceleration = (gravityStrength / distance) * Math.sin(angleFromVertical) * (-1)
            
            // 更新角速度
            body.angularVelocity = (body.angularVelocity || 0) + angularAcceleration * dt
            body.angularVelocity *= 0.97  // 阻尼
            
            const angleChange = body.angularVelocity * dt
            
            // 绕固定点旋转
            const newAngle = currentAngle + angleChange
            body.x = pivot.x + Math.cos(newAngle) * distance
            body.y = pivot.y + Math.sin(newAngle) * distance
            
            // 更新自身旋转角
            body.angle = (body.angle || 0) + angleChange
          }
        }
      } else {
        // ===== 多点固定：完全静止 =====
        body.velocityX = 0
        body.velocityY = 0
        body.angularVelocity = 0
      }
    })
  }
  
  /**
   * 获取物体的所有约束
   * @param {Object} body - 刚体对象
   * @returns {Array}
   */
  getBodyConstraints(body) {
    return this.constraints.filter(constraint => {
      return constraint.bodyA === body || constraint.bodyB === body
    })
  }

  /**
   * 检查刚体是否被约束
   * @param {Object} body - 刚体对象
   * @returns {boolean}
   */
  isBodyConstrained(body) {
    return this.constraints.some(constraint => {
      return constraint.bodyA === body || constraint.bodyB === body
    })
  }

  /**
   * 检测物体是否静止
   * @param {Object} body - 刚体对象
   * @returns {boolean}
   */
  isBodySleeping(body) {
    return body.isSleeping || false
  }

  /**
   * 创建矩形刚体
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} width - 宽度
   * @param {number} height - 高度
   * @param {Object} options - 选项
   * @returns {Object} 刚体对象
   */
  createRectangleBody(x, y, width, height, options = {}) {
    return {
      type: 'rectangle',
      x: x,
      y: y,
      width: width,
      height: height,
      angle: 0,
      velocityX: 0,
      velocityY: 0,
      angularVelocity: 0,
      isStatic: options.isStatic || false,
      isSleeping: false,
      isOffScreen: false,
      density: options.density || 0.001,
      friction: options.friction || 0.3,
      restitution: options.restitution || 0.2,
      frictionAir: options.frictionAir || 0.01
    }
  }

  /**
   * 创建圆形刚体
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} radius - 半径
   * @param {Object} options - 选项
   * @returns {Object} 刚体对象
   */
  createCircleBody(x, y, radius, options = {}) {
    return {
      type: 'circle',
      x: x,
      y: y,
      radius: radius,
      angle: 0,
      velocityX: 0,
      velocityY: 0,
      angularVelocity: 0,
      isStatic: options.isStatic || false,
      isSleeping: false,
      density: options.density || 0.001,
      friction: options.friction || 0.3,
      restitution: options.restitution || 0.2
    }
  }

  /**
   * 获取所有物理对象
   * @returns {Array}
   */
  getBodies() {
    return this.bodies
  }

  /**
   * 获取所有约束
   * @returns {Array}
   */
  getConstraints() {
    return this.constraints
  }

  /**
   * 清空物理世界
   */
  clear() {
    this.bodies = []
    this.constraints = []
    console.log('物理世界已清空')
  }

  /**
   * 销毁物理世界
   */
  destroy() {
    this.clear()
    this.engine = null
    this.world = null
    console.log('物理世界已销毁')
  }
}

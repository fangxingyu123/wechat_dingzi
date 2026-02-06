/**
 * LevelManager.js - 关卡管理器
 * 职责：关卡数据加载、关卡生成、进度管理
 * 
 * 核心概念：
 * - "层" 是Z轴概念（渲染顺序），NOT Y轴位置
 * - 所有层共享同一个游戏区域 (x:40~340, y:220~520)
 * - 后面的层盖住前面的层 → 玩家先拆上层螺丝 → 板子掉落 → 露出下层
 * - 每个板子有独立旋转角度（参考图风格）
 */

import DataBus from '../databus/DataBus'
import Screw from '../entities/Screw'
import WoodBoard from '../entities/WoodBoard'
import Hole from '../entities/Hole'

export default class LevelManager {
  constructor(physicsWorld, screenWidth) {
    this.physicsWorld = physicsWorld
    this.dataBus = DataBus.getInstance()
    this.levelsData = null
    this.screenWidth = screenWidth || 375
    this.offsetX = (this.screenWidth - 375) / 2
    
    console.log('LevelManager 构造完成, screenWidth:', this.screenWidth, 'offsetX:', this.offsetX)
  }

  init() {
    console.log('LevelManager 初始化...')
    this.loadLevels()
  }

  loadLevels() {
    try {
      this.levelsData = this.generateAllLevels()
      console.log('关卡数据加载完成，共', this.levelsData.length, '关')
    } catch (error) {
      console.error('加载关卡数据失败:', error)
      this.levelsData = this.generateAllLevels()
    }
  }
  
  generateAllLevels() {
    return this.generateDefaultLevels()
  }

  generateDefaultLevels() {
    const levels = []
    
    const level1 = this._buildLevel(this._level1Defs(), '初入地狱', 'hard')
    level1.id = 1
    levels.push(level1)
    
    const level2 = this._buildLevel(this._level2Defs(), '地狱深渊', 'hell')
    level2.id = 2
    levels.push(level2)
    
    const level3 = this._buildLevel(this._level3Defs(), '终极地狱', 'hell')
    level3.id = 3
    levels.push(level3)
    
    return levels
  }

  // =============================================
  // 角度说明: rot 单位为度，正值=顺时针旋转
  // 参考图风格：板子各种角度交错叠放
  // =============================================

  // 第1关：5层重叠，18块玻璃
  // 矩形h≤65只能单行→最多4颗  圆形≤5颗  三角形≤5颗
  _level1Defs() {
    return [
      // ---- 层1 (最底): 4块 ----
      { boards: [
        { x: 95,  y: 260, shape: 'rectangle', w: 175, h: 62,  screws: 4, rot: -25 },
        { x: 275, y: 285, shape: 'circle',    w: 135, h: 135, screws: 5, rot: 15 },
        { x: 115, y: 420, shape: 'triangle',  w: 140, h: 115, screws: 4, rot: 35 },
        { x: 285, y: 445, shape: 'rectangle', w: 165, h: 60,  screws: 3, rot: -40 }
      ]},
      // ---- 层2: 3块 ----
      { boards: [
        { x: 165, y: 255, shape: 'circle',    w: 145, h: 145, screws: 5, rot: -20 },
        { x: 80,  y: 365, shape: 'rectangle', w: 185, h: 62,  screws: 4, rot: 30 },
        { x: 280, y: 385, shape: 'triangle',  w: 140, h: 115, screws: 5, rot: -15 }
      ]},
      // ---- 层3: 4块 ----
      { boards: [
        { x: 75,  y: 295, shape: 'triangle',  w: 130, h: 108, screws: 4, rot: 40 },
        { x: 245, y: 315, shape: 'rectangle', w: 170, h: 60,  screws: 4, rot: -30 },
        { x: 140, y: 440, shape: 'circle',    w: 135, h: 135, screws: 5, rot: 10 },
        { x: 310, y: 285, shape: 'circle',    w: 130, h: 130, screws: 4, rot: -35 }
      ]},
      // ---- 层4: 4块 ----
      { boards: [
        { x: 110, y: 275, shape: 'rectangle', w: 180, h: 62,  screws: 4, rot: 20 },
        { x: 285, y: 355, shape: 'circle',    w: 140, h: 140, screws: 5, rot: -25 },
        { x: 185, y: 455, shape: 'triangle',  w: 135, h: 110, screws: 4, rot: 45 },
        { x: 65,  y: 455, shape: 'rectangle', w: 160, h: 58,  screws: 3, rot: -15 }
      ]},
      // ---- 层5 (最顶): 3块 ----
      { boards: [
        { x: 75,  y: 325, shape: 'circle',    w: 140, h: 140, screws: 5, rot: 30 },
        { x: 210, y: 265, shape: 'triangle',  w: 140, h: 115, screws: 5, rot: -40 },
        { x: 300, y: 415, shape: 'rectangle', w: 175, h: 60,  screws: 4, rot: 25 }
      ]}
    ]
  }

  // 第2关：6层重叠，24块玻璃
  _level2Defs() {
    return [
      // ---- 层1 (底): 4块 ----
      { boards: [
        { x: 85,  y: 255, shape: 'rectangle', w: 175, h: 62,  screws: 4, rot: -30 },
        { x: 275, y: 275, shape: 'circle',    w: 135, h: 135, screws: 5, rot: 20 },
        { x: 110, y: 410, shape: 'triangle',  w: 140, h: 115, screws: 5, rot: 40 },
        { x: 290, y: 440, shape: 'rectangle', w: 170, h: 60,  screws: 4, rot: -45 }
      ]},
      // ---- 层2: 4块 ----
      { boards: [
        { x: 170, y: 245, shape: 'circle',    w: 140, h: 140, screws: 5, rot: -15 },
        { x: 70,  y: 345, shape: 'rectangle', w: 175, h: 60,  screws: 4, rot: 35 },
        { x: 265, y: 365, shape: 'triangle',  w: 135, h: 112, screws: 4, rot: -25 },
        { x: 180, y: 470, shape: 'circle',    w: 130, h: 130, screws: 4, rot: 10 }
      ]},
      // ---- 层3: 4块 ----
      { boards: [
        { x: 85,  y: 285, shape: 'triangle',  w: 135, h: 110, screws: 5, rot: 45 },
        { x: 245, y: 305, shape: 'rectangle', w: 175, h: 62,  screws: 4, rot: -35 },
        { x: 150, y: 430, shape: 'rectangle', w: 165, h: 60,  screws: 4, rot: 20 },
        { x: 310, y: 305, shape: 'circle',    w: 130, h: 130, screws: 4, rot: -40 }
      ]},
      // ---- 层4: 4块 ----
      { boards: [
        { x: 130, y: 265, shape: 'circle',    w: 140, h: 140, screws: 5, rot: 25 },
        { x: 300, y: 285, shape: 'triangle',  w: 130, h: 108, screws: 4, rot: -20 },
        { x: 75,  y: 395, shape: 'rectangle', w: 180, h: 62,  screws: 4, rot: -10 },
        { x: 270, y: 445, shape: 'circle',    w: 135, h: 135, screws: 5, rot: 30 }
      ]},
      // ---- 层5: 4块 ----
      { boards: [
        { x: 70,  y: 305, shape: 'circle',    w: 135, h: 135, screws: 5, rot: -30 },
        { x: 215, y: 265, shape: 'rectangle', w: 175, h: 60,  screws: 4, rot: 15 },
        { x: 160, y: 395, shape: 'triangle',  w: 138, h: 112, screws: 5, rot: 40 },
        { x: 305, y: 375, shape: 'rectangle', w: 165, h: 58,  screws: 3, rot: -45 }
      ]},
      // ---- 层6 (顶): 4块 ----
      { boards: [
        { x: 110, y: 295, shape: 'triangle',  w: 135, h: 110, screws: 4, rot: 35 },
        { x: 260, y: 325, shape: 'circle',    w: 140, h: 140, screws: 5, rot: -25 },
        { x: 90,  y: 445, shape: 'circle',    w: 130, h: 130, screws: 4, rot: 20 },
        { x: 235, y: 455, shape: 'rectangle', w: 170, h: 58,  screws: 4, rot: -15 }
      ]}
    ]
  }

  // 第3关：7层重叠，28块玻璃
  _level3Defs() {
    return [
      // ---- 层1 (底): 4块 ----
      { boards: [
        { x: 90,  y: 255, shape: 'rectangle', w: 180, h: 62,  screws: 4, rot: -35 },
        { x: 278, y: 280, shape: 'circle',    w: 138, h: 138, screws: 5, rot: 20 },
        { x: 115, y: 410, shape: 'triangle',  w: 142, h: 118, screws: 5, rot: 45 },
        { x: 285, y: 440, shape: 'rectangle', w: 172, h: 60,  screws: 4, rot: -25 }
      ]},
      // ---- 层2: 4块 ----
      { boards: [
        { x: 170, y: 250, shape: 'circle',    w: 140, h: 140, screws: 5, rot: 15 },
        { x: 68,  y: 345, shape: 'rectangle', w: 178, h: 62,  screws: 4, rot: 30 },
        { x: 268, y: 365, shape: 'triangle',  w: 142, h: 118, screws: 5, rot: -40 },
        { x: 175, y: 465, shape: 'circle',    w: 132, h: 132, screws: 4, rot: -10 }
      ]},
      // ---- 层3: 4块 ----
      { boards: [
        { x: 80,  y: 285, shape: 'triangle',  w: 138, h: 112, screws: 5, rot: 40 },
        { x: 250, y: 310, shape: 'rectangle', w: 175, h: 60,  screws: 4, rot: -20 },
        { x: 145, y: 435, shape: 'rectangle', w: 170, h: 58,  screws: 4, rot: 25 },
        { x: 315, y: 300, shape: 'circle',    w: 135, h: 135, screws: 5, rot: -30 }
      ]},
      // ---- 层4: 4块 ----
      { boards: [
        { x: 125, y: 265, shape: 'circle',    w: 138, h: 138, screws: 5, rot: 35 },
        { x: 300, y: 290, shape: 'rectangle', w: 175, h: 60,  screws: 4, rot: -45 },
        { x: 72,  y: 400, shape: 'triangle',  w: 135, h: 110, screws: 4, rot: -15 },
        { x: 275, y: 450, shape: 'circle',    w: 132, h: 132, screws: 4, rot: 10 }
      ]},
      // ---- 层5: 4块 ----
      { boards: [
        { x: 68,  y: 310, shape: 'rectangle', w: 180, h: 62,  screws: 4, rot: 20 },
        { x: 225, y: 270, shape: 'triangle',  w: 140, h: 115, screws: 5, rot: -35 },
        { x: 160, y: 405, shape: 'circle',    w: 136, h: 136, screws: 5, rot: 30 },
        { x: 305, y: 385, shape: 'rectangle', w: 170, h: 60,  screws: 4, rot: -25 }
      ]},
      // ---- 层6: 4块 ----
      { boards: [
        { x: 110, y: 295, shape: 'circle',    w: 135, h: 135, screws: 5, rot: -20 },
        { x: 272, y: 325, shape: 'triangle',  w: 138, h: 112, screws: 5, rot: 45 },
        { x: 85,  y: 445, shape: 'rectangle', w: 175, h: 60,  screws: 4, rot: 15 },
        { x: 242, y: 460, shape: 'circle',    w: 130, h: 130, screws: 4, rot: -35 }
      ]},
      // ---- 层7 (顶): 4块 ----
      { boards: [
        { x: 140, y: 275, shape: 'rectangle', w: 175, h: 60,  screws: 4, rot: 40 },
        { x: 68,  y: 365, shape: 'circle',    w: 135, h: 135, screws: 5, rot: -30 },
        { x: 262, y: 345, shape: 'rectangle', w: 168, h: 58,  screws: 4, rot: -10 },
        { x: 200, y: 450, shape: 'triangle',  w: 138, h: 112, screws: 4, rot: 25 }
      ]}
    ]
  }

  // ========== 通用关卡构建器 ==========

  _buildLevel(layerDefs, name, difficulty) {
    // 柔和不透明色系（参考图风格：奶油、浅蓝、薰衣草紫、浅绿、浅粉）
    const boardColors = ['#F5DEB3', '#A8D8EA', '#C5A3CF', '#A8D5A2', '#F4B8C1']
    const boards = []
    const screws = []
    
    let boardIdx = 0
    let globalScrewIdx = 0
    
    layerDefs.forEach((layer, layerIdx) => {
      layer.boards.forEach(bCfg => {
        const boardY = bCfg.y
        const rotation = (bCfg.rot || 0) * Math.PI / 180  // 度转弧度
        const screwHoles = this.generateScrewHoles(bCfg.shape, bCfg.w, bCfg.h, bCfg.screws)
        const actualScrewCount = screwHoles.length  // 实际生成数量（可能因空间不足被截断）
        
        boards.push({
          x: bCfg.x,
          y: boardY,
          width: bCfg.w,
          height: bCfg.h,
          color: boardColors[boardIdx % boardColors.length],
          shape: bCfg.shape,
          screwHoles: screwHoles,
          rotation: rotation
        })
        
        // 螺丝孔位置要根据板子旋转进行旋转变换
        const cos = Math.cos(rotation)
        const sin = Math.sin(rotation)
        screwHoles.forEach((hole, hIdx) => {
          const rotX = hole.localX * cos - hole.localY * sin
          const rotY = hole.localX * sin + hole.localY * cos
          screws.push({
            x: bCfg.x + rotX,
            y: boardY + rotY,
            color: boardColors[(globalScrewIdx + hIdx) % boardColors.length]
          })
        })
        
        globalScrewIdx += actualScrewCount  // 使用实际数量
        boardIdx++
      })
    })
    
    // 颜色平衡
    this.balanceScrewColors(screws)
    
    console.log(`关卡[${name}]生成: ${boards.length}块玻璃, ${screws.length}颗螺丝, ${layerDefs.length}层重叠`)
    
    return {
      id: 0,
      name: name,
      difficulty: difficulty,
      optimalSteps: screws.length,
      boards: boards,
      screws: screws,
      holes: []
    }
  }

  // ========== 螺丝孔生成（基于数学保证最小间距） ==========
  // SCREW_R=15  MIN_DIST=36  EDGE_PAD=19(15+4)
  // 若板子尺寸不够，自动减少螺丝数量，不硬塞

  generateScrewHoles(shape, width, height, count) {
    const holes = []
    const SCREW_R = 15
    const MIN_DIST = 36   // 最小圆心间距 = 2*15 + 6间隙
    const EDGE_PAD = 19   // 圆心到板子边缘最小距离

    if (shape === 'circle') {
      const boardR = width / 2
      const safeR = boardR - EDGE_PAD  // 螺丝圆心最远能到的半径

      if (count <= 1 || safeR < 10) {
        holes.push({ localX: 0, localY: 0 })
      } else if (count === 2) {
        const d = Math.min(safeR, MIN_DIST * 0.6)
        holes.push({ localX: -d, localY: 0 }, { localX: d, localY: 0 })
      } else if (count === 3) {
        const r = Math.min(safeR, MIN_DIST / Math.sqrt(3) * 1.1)
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 - Math.PI / 2
          holes.push({ localX: Math.cos(a) * r, localY: Math.sin(a) * r })
        }
      } else if (count === 4) {
        const r = Math.min(safeR, MIN_DIST / Math.sqrt(2) * 1.05)
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 - Math.PI / 4
          holes.push({ localX: Math.cos(a) * r, localY: Math.sin(a) * r })
        }
      } else if (count === 5) {
        // 中心 + 4环
        holes.push({ localX: 0, localY: 0 })
        const ringR = Math.min(safeR, Math.max(MIN_DIST, safeR * 0.82))
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 - Math.PI / 4
          holes.push({ localX: Math.cos(a) * ringR, localY: Math.sin(a) * ringR })
        }
      } else {
        // 6/7：环形 (7=中心+6环)
        let ringN = count
        if (count >= 7) {
          holes.push({ localX: 0, localY: 0 })
          ringN = count - 1
        }
        const minR = MIN_DIST / (2 * Math.sin(Math.PI / ringN))
        const ringR = Math.min(Math.max(minR, safeR * 0.78), safeR)
        for (let i = 0; i < ringN; i++) {
          const a = (i / ringN) * Math.PI * 2 - Math.PI / 2
          holes.push({ localX: Math.cos(a) * ringR, localY: Math.sin(a) * ringR })
        }
      }

    } else if (shape === 'triangle') {
      const hw = width / 2 - EDGE_PAD
      const hh = height / 2 - EDGE_PAD

      if (count === 3) {
        holes.push({ localX: 0, localY: -hh * 0.7 })
        holes.push({ localX: -hw * 0.65, localY: hh * 0.55 })
        holes.push({ localX: hw * 0.65, localY: hh * 0.55 })
      } else if (count === 4) {
        // 1 顶 + 1 中 + 2 底
        holes.push({ localX: 0, localY: -hh * 0.75 })
        holes.push({ localX: -hw * 0.4, localY: hh * 0.0 })
        holes.push({ localX: hw * 0.4, localY: hh * 0.0 })
        holes.push({ localX: 0, localY: hh * 0.65 })
      } else if (count === 5) {
        // 1 顶 + 2 中 + 2 底
        holes.push({ localX: 0, localY: -hh * 0.75 })
        holes.push({ localX: -hw * 0.42, localY: -hh * 0.05 })
        holes.push({ localX: hw * 0.42, localY: -hh * 0.05 })
        holes.push({ localX: -hw * 0.78, localY: hh * 0.62 })
        holes.push({ localX: hw * 0.78, localY: hh * 0.62 })
      } else {
        // 6/7: 1 + 2 + 3 (+ center)
        holes.push({ localX: 0, localY: -hh * 0.78 })
        holes.push({ localX: -hw * 0.42, localY: -hh * 0.05 })
        holes.push({ localX: hw * 0.42, localY: -hh * 0.05 })
        holes.push({ localX: -hw * 0.82, localY: hh * 0.6 })
        holes.push({ localX: 0, localY: hh * 0.6 })
        holes.push({ localX: hw * 0.82, localY: hh * 0.6 })
        if (count >= 7) {
          holes.push({ localX: 0, localY: hh * 0.25 })
        }
      }

    } else {
      // ===== 矩形/胶囊形 =====
      const maxHx = width / 2 - EDGE_PAD
      const maxHy = height / 2 - EDGE_PAD
      // 高度不够36px时只能排单行
      const canTwoRows = (maxHy * 2) >= MIN_DIST

      if (!canTwoRows) {
        // 单行布局：根据宽度自动限制最大数量
        const maxInRow = Math.max(1, Math.floor(maxHx * 2 / MIN_DIST) + 1)
        const n = Math.min(count, maxInRow)
        for (let i = 0; i < n; i++) {
          const x = n === 1 ? 0 : -maxHx + i * (maxHx * 2) / (n - 1)
          holes.push({ localX: x, localY: 0 })
        }
      } else {
        // 双行布局
        const hy = Math.min(maxHy, MIN_DIST * 0.55)
        const topN = Math.ceil(count / 2)
        const botN = count - topN
        for (let i = 0; i < topN; i++) {
          const x = topN === 1 ? 0 : -maxHx + i * (maxHx * 2) / (topN - 1)
          holes.push({ localX: x, localY: -hy })
        }
        for (let i = 0; i < botN; i++) {
          const x = botN === 1 ? 0 : -maxHx + i * (maxHx * 2) / (botN - 1)
          holes.push({ localX: x, localY: hy })
        }
      }
    }

    return holes.slice(0, count)
  }

  // ========== 颜色平衡 ==========

  balanceScrewColors(screws) {
    // 鲜亮螺丝色：珊瑚红、天蓝、金黄、亮紫、翠绿
    const colors = ['#FF6B6B', '#4FC3F7', '#FFD54F', '#BA68C8', '#81C784']
    const total = screws.length
    
    const basePerColor = Math.floor(total / colors.length)
    let remainder = total - basePerColor * colors.length
    
    const targets = []
    for (let i = 0; i < colors.length; i++) {
      let target = basePerColor
      if (remainder > 0) {
        target++
        remainder--
      }
      targets.push(target)
    }
    
    const adjustedTargets = targets.map(t => Math.floor(t / 3) * 3)
    
    let extraScrews = total - adjustedTargets.reduce((a, b) => a + b, 0)
    let ci = 0
    while (extraScrews >= 3) {
      adjustedTargets[ci % colors.length] += 3
      extraScrews -= 3
      ci++
    }
    if (extraScrews > 0) {
      adjustedTargets[0] += extraScrews
    }
    
    let screwIdx = 0
    for (let c = 0; c < colors.length; c++) {
      for (let n = 0; n < adjustedTargets[c] && screwIdx < total; n++) {
        screws[screwIdx].color = colors[c]
        screwIdx++
      }
    }
    
    // Fisher-Yates shuffle
    const colorList = screws.map(s => s.color)
    for (let i = colorList.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = colorList[i]
      colorList[i] = colorList[j]
      colorList[j] = tmp
    }
    screws.forEach((s, i) => s.color = colorList[i])
    
    const verify = {}
    screws.forEach(s => verify[s.color] = (verify[s.color] || 0) + 1)
    console.log('颜色平衡结果:', verify, '总数:', total)
  }

  // ========== 关卡场景生成 ==========

  getLevelData(levelId) {
    if (!this.levelsData) return null
    return this.levelsData.find(level => level.id === levelId)
  }

  generateLevel(levelId) {
    console.log('生成关卡:', levelId)
    
    const levelData = this.getLevelData(levelId)
    if (!levelData) {
      console.error('关卡数据不存在:', levelId)
      return
    }
    
    this.physicsWorld.clear()
    
    const ox = this.offsetX
    
    levelData.holes.forEach((holeData, index) => {
      const hole = new Hole(holeData.x + ox, holeData.y, 15, `hole_${levelId}_${index}`)
      this.dataBus.holes.push(hole)
    })
    
    // 创建板子和螺丝
    let screwIndex = 0
    
    levelData.boards.forEach((boardData, boardIdx) => {
      const board = new WoodBoard(
        boardData.x + ox,
        boardData.y,
        boardData.width,
        boardData.height,
        boardData.color,
        boardData.screwHoles,
        `board_${levelId}_${boardIdx}`,
        boardData.shape || 'rectangle'
      )
      
      // 设置初始旋转角度
      board.angle = boardData.rotation || 0
      
      board.createPhysicsBody(this.physicsWorld)
      
      // 同步初始角度到物理体
      if (board.physicsBody) {
        board.physicsBody.angle = board.angle
      }
      
      this.dataBus.boards.push(board)
      
      // 螺丝孔位置需要根据板子旋转进行变换
      const rotation = boardData.rotation || 0
      const cos = Math.cos(rotation)
      const sin = Math.sin(rotation)
      
      boardData.screwHoles.forEach((holePos, holeIdx) => {
        // 旋转螺丝孔的本地坐标
        const rotX = holePos.localX * cos - holePos.localY * sin
        const rotY = holePos.localX * sin + holePos.localY * cos
        
        const screwX = boardData.x + ox + rotX
        const screwY = boardData.y + rotY
        
        const screwData = levelData.screws[screwIndex]
        const color = screwData ? screwData.color : '#999999'
        
        const screw = new Screw(
          screwX,
          screwY,
          15,
          `screw_${levelId}_${screwIndex}`,
          color
        )
        screw.createPhysicsBody(this.physicsWorld)
        this.dataBus.screws.push(screw)
        
        board.attachScrew(screw, this.physicsWorld)
        
        screwIndex++
      })
    })
    
    console.log('关卡生成完成:', {
      boards: this.dataBus.boards.length,
      screws: this.dataBus.screws.length,
      holes: this.dataBus.holes.length
    })
  }

  // ========== 关卡状态管理 ==========

  checkLevelComplete() {
    return this.dataBus.boards.every(board => board.hasDropped)
  }

  getCurrentLevel() {
    return this.dataBus.currentLevel
  }

  unlockNextLevel() {
    const nextLevel = this.dataBus.currentLevel + 1
    if (nextLevel > this.dataBus.maxLevel) {
      this.dataBus.maxLevel = nextLevel
      console.log('解锁关卡:', nextLevel)
    }
  }

  getMaxUnlockedLevel() {
    return this.dataBus.maxLevel
  }

  getTotalLevels() {
    return this.levelsData ? this.levelsData.length : 0
  }
}

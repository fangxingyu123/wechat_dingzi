/**
 * ScoreManager.js - 分数管理器
 * 职责：计分系统、星级评定
 */

import DataBus from '../databus/DataBus'

export default class ScoreManager {
  constructor() {
    this.dataBus = DataBus.getInstance()
    console.log('ScoreManager 构造完成')
  }

  /**
   * 计算关卡得分
   * @param {number} steps - 使用步数
   * @param {number} time - 用时（秒）
   * @returns {number} 得分
   */
  calculateScore(steps, time = 0) {
    // 基础分
    let score = 1000
    
    // 步数加分（每少用一步+50分）
    // 这里需要知道最优步数，暂时简化处理
    const stepBonus = Math.max(0, (10 - steps) * 50)
    score += stepBonus
    
    // 时间加分（每节省1秒+10分）
    const timeBonus = Math.max(0, (60 - time) * 10)
    score += timeBonus
    
    // 确保分数不为负
    score = Math.max(100, score)
    
    return Math.round(score)
  }

  /**
   * 计算星级
   * @param {number} steps - 使用步数
   * @param {number} optimalSteps - 最优步数
   * @returns {number} 星级 (1-3)
   */
  calculateStars(steps, optimalSteps) {
    if (steps <= optimalSteps) {
      // 完美通关，3星
      return 3
    } else if (steps <= optimalSteps * 1.3) {
      // 良好通关，2星
      return 2
    } else {
      // 普通通关，1星
      return 1
    }
  }

  /**
   * 保存关卡成绩
   * @param {number} levelId - 关卡ID
   * @param {number} score - 得分
   * @param {number} stars - 星级
   */
  saveLevelScore(levelId, score, stars) {
    // 更新全局数据
    this.dataBus.updateLevelData(levelId, score, stars)
    
    console.log('保存关卡成绩:', {
      levelId,
      score,
      stars
    })
  }

  /**
   * 获取关卡成绩
   * @param {number} levelId - 关卡ID
   * @returns {Object} { score, stars }
   */
  getLevelScore(levelId) {
    return {
      score: this.dataBus.levelScores[levelId] || 0,
      stars: this.dataBus.levelStars[levelId] || 0
    }
  }

  /**
   * 获取总分
   * @returns {number}
   */
  getTotalScore() {
    return this.dataBus.totalScore
  }

  /**
   * 获取总星数
   * @returns {number}
   */
  getTotalStars() {
    return this.dataBus.totalStars
  }

  /**
   * 获取完美通关关卡数（3星）
   * @returns {number}
   */
  getPerfectLevelCount() {
    let count = 0
    Object.values(this.dataBus.levelStars).forEach(stars => {
      if (stars === 3) count++
    })
    return count
  }

  /**
   * 获取平均星级
   * @returns {number}
   */
  getAverageStars() {
    const totalStars = this.getTotalStars()
    const levelCount = Object.keys(this.dataBus.levelStars).length
    
    if (levelCount === 0) return 0
    
    return (totalStars / levelCount).toFixed(2)
  }
}

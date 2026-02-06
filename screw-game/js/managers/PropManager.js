/**
 * PropManager.js - 道具管理器
 * 职责：道具系统管理、道具使用、道具获取
 */

import DataBus from '../databus/DataBus'
import Hole from '../entities/Hole'

export default class PropManager {
  /**
   * 构造函数
   * @param {GameEngine} gameEngine - 游戏引擎
   */
  constructor(gameEngine) {
    this.gameEngine = gameEngine
    this.dataBus = DataBus.getInstance()
    
    console.log('PropManager 构造完成')
  }

  /**
   * 初始化道具系统
   */
  init() {
    console.log('PropManager 初始化...')
    
    // 注册道具相关事件
    this.registerEvents()
    
    console.log('道具系统初始化完成')
  }

  /**
   * 注册事件
   */
  registerEvents() {
    // 可以监听其他事件
  }

  /**
   * 获取道具数量
   * @param {string} propType - 道具类型
   * @returns {number}
   */
  getPropCount(propType) {
    return this.dataBus.getPropCount(propType)
  }

  /**
   * 使用道具
   * @param {string} propType - 道具类型
   * @returns {boolean} 是否使用成功
   */
  useProp(propType) {
    // 检查道具数量（-1为无限次，不做限制）
    const count = this.getPropCount(propType)
    if (count !== -1 && count <= 0) {
      console.warn('道具数量不足:', propType)
      wx.showToast({
        title: '道具不足',
        icon: 'none'
      })
      return false
    }
    
    // 检查游戏状态
    if (this.dataBus.gameState !== 'PLAYING') {
      console.warn('只能在游戏中使用道具')
      return false
    }
    
    // 扣除道具
    const success = this.dataBus.useProp(propType)
    if (!success) {
      return false
    }
    
    // 执行道具效果
    switch (propType) {
      case 'reset':
        this.executeResetProp()
        break
      case 'shuffle':
        this.executeShuffleProp()
        break
      case 'clear':
        this.executeClearProp()
        break
      // 兼容旧名称
      case 'extra_hole':
        this.executeShuffleProp()
        break
      default:
        console.warn('未知道具类型:', propType)
        return false
    }
    
    // 触发事件
    this.dataBus.emit('prop_used', propType)
    
    console.log('使用道具:', propType, '剩余:', this.getPropCount(propType))
    return true
  }

  /**
   * 执行重置道具效果
   */
  executeResetProp() {
    console.log('执行重置道具效果')
    
    // 显示提示
    wx.showToast({
      title: '重新开始关卡',
      icon: 'success',
      duration: 1500
    })
    
    // 重置当前关卡
    setTimeout(() => {
      this.gameEngine.restart()
    }, 500)
  }

  /**
   * 执行打散道具效果（打散场景中的螺丝位置，不影响暂存区）
   */
  executeShuffleProp() {
    console.log('执行打散道具效果 - 场景螺丝')
    
    // 获取场景中还存在的螺丝（不是暂存区的）
    const gameScrews = this.dataBus.screws
    
    if (gameScrews.length === 0) {
      wx.showToast({
        title: '场景中没有螺丝',
        icon: 'none',
        duration: 1500
      })
      return
    }
    
    // 收集所有场景螺丝的颜色
    const screwColors = gameScrews.map(s => s.color)
    
    // Fisher-Yates 洗牌算法打乱颜色
    for (let i = screwColors.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const temp = screwColors[i]
      screwColors[i] = screwColors[j]
      screwColors[j] = temp
    }
    
    // 重新分配颜色给场景螺丝
    gameScrews.forEach((screw, index) => {
      screw.color = screwColors[index]
    })
    
    // 显示提示
    wx.showToast({
      title: '螺丝已打散',
      icon: 'success',
      duration: 1500
    })
    
    console.log('打散完成，重新分配了', gameScrews.length, '个场景螺丝颜色')
  }
  
  /**
   * 执行清空道具效果（清空暂存区）
   */
  executeClearProp() {
    console.log('执行清空道具效果')
    
    // 清空暂存区
    this.dataBus.clearStorage()
    
    // 显示提示
    wx.showToast({
      title: '暂存区已清空',
      icon: 'success',
      duration: 1500
    })
  }

  /**
   * 添加道具
   * @param {string} propType - 道具类型
   * @param {number} count - 数量
   */
  addProp(propType, count = 1) {
    this.dataBus.addProp(propType, count)
    
    console.log('添加道具:', propType, 'x', count)
    
    // 显示提示
    wx.showToast({
      title: `获得${this.getPropName(propType)} x${count}`,
      icon: 'success'
    })
  }

  /**
   * 获取道具名称
   * @param {string} propType - 道具类型
   * @returns {string}
   */
  getPropName(propType) {
    const names = {
      reset: '重置道具',
      shuffle: '打散螺丝',
      clear: '清空暂存',
      extra_hole: '打散螺丝'  // 兼容旧名称
    }
    return names[propType] || propType
  }

  /**
   * 每日签到奖励
   */
  dailyReward() {
    // 检查今天是否已签到
    const today = new Date().toDateString()
    const lastSign = wx.getStorageSync('last_daily_sign')
    
    if (lastSign === today) {
      console.log('今天已签到')
      wx.showToast({
        title: '今天已签到',
        icon: 'none'
      })
      return
    }
    
    // 发放奖励
    this.addProp('reset', 1)
    this.addProp('extra_hole', 1)
    
    // 记录签到
    wx.setStorageSync('last_daily_sign', today)
    
    console.log('每日签到完成')
  }

  /**
   * 通过观看广告获得道具（预留接口）
   * @param {string} propType - 道具类型
   */
  getPropByAd(propType) {
    console.log('观看广告获得道具:', propType)
    
    // 这里应该调用微信广告API
    // wx.createRewardedVideoAd() 等
    
    // 暂时直接发放道具（演示用）
    wx.showModal({
      title: '提示',
      content: '广告功能暂未开放，直接发放道具',
      success: (res) => {
        if (res.confirm) {
          this.addProp(propType, 1)
        }
      }
    })
  }
}

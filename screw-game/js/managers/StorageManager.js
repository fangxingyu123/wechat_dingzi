/**
 * StorageManager.js - 存储管理器
 * 职责：本地数据持久化和云端同步
 */

import DataBus from '../databus/DataBus'

export default class StorageManager {
  constructor() {
    this.dataBus = DataBus.getInstance()
    
    // 存储键名
    this.STORAGE_KEY = 'screw_game_data'
    this.SETTINGS_KEY = 'screw_game_settings'
    
    console.log('StorageManager 构造完成')
  }

  /**
   * 初始化存储管理器
   */
  init() {
    console.log('StorageManager 初始化...')
    
    // 加载用户设置
    this.loadSettings()
    
    console.log('存储管理器初始化完成')
  }

  /**
   * 保存游戏进度
   * @param {Object} data - 游戏数据（可选，默认使用dataBus数据）
   */
  saveGameProgress(data = null) {
    try {
      const saveData = data || {
        currentLevel: this.dataBus.currentLevel,
        maxLevel: this.dataBus.maxLevel,
        totalScore: this.dataBus.totalScore,
        totalStars: this.dataBus.totalStars,
        levelScores: this.dataBus.levelScores,
        levelStars: this.dataBus.levelStars,
        props: this.dataBus.props,
        lastSaveTime: Date.now()
      }
      
      wx.setStorageSync(this.STORAGE_KEY, JSON.stringify(saveData))
      console.log('游戏进度已保存')
      
    } catch (error) {
      console.error('保存游戏进度失败:', error)
    }
  }

  /**
   * 加载游戏进度
   * @returns {Object|null}
   */
  loadGameProgress() {
    try {
      const dataStr = wx.getStorageSync(this.STORAGE_KEY)
      
      if (dataStr) {
        const data = JSON.parse(dataStr)
        console.log('加载游戏进度:', data)
        return data
      } else {
        console.log('没有存档数据')
        return null
      }
      
    } catch (error) {
      console.error('加载游戏进度失败:', error)
      return null
    }
  }

  /**
   * 保存用户设置
   * @param {Object} settings - 设置对象（可选）
   */
  saveSettings(settings = null) {
    try {
      const saveSettings = settings || this.dataBus.settings
      
      wx.setStorageSync(this.SETTINGS_KEY, JSON.stringify(saveSettings))
      console.log('用户设置已保存:', saveSettings)
      
    } catch (error) {
      console.error('保存用户设置失败:', error)
    }
  }

  /**
   * 加载用户设置
   * @returns {Object|null}
   */
  loadSettings() {
    try {
      const settingsStr = wx.getStorageSync(this.SETTINGS_KEY)
      
      if (settingsStr) {
        const settings = JSON.parse(settingsStr)
        
        // 应用到dataBus
        Object.assign(this.dataBus.settings, settings)
        
        console.log('加载用户设置:', settings)
        return settings
      } else {
        console.log('使用默认设置')
        return null
      }
      
    } catch (error) {
      console.error('加载用户设置失败:', error)
      return null
    }
  }

  /**
   * 同步数据到云端（使用微信云开发）
   */
  syncToCloud() {
    console.log('同步数据到云端...')
    
    try {
      // 检查是否支持云开发
      if (!wx.cloud) {
        console.warn('云开发未初始化')
        return
      }
      
      const db = wx.cloud.database()
      const gameData = {
        currentLevel: this.dataBus.currentLevel,
        maxLevel: this.dataBus.maxLevel,
        totalScore: this.dataBus.totalScore,
        totalStars: this.dataBus.totalStars,
        levelScores: this.dataBus.levelScores,
        levelStars: this.dataBus.levelStars,
        props: this.dataBus.props,
        updateTime: db.serverDate()
      }
      
      // 更新或添加数据
      db.collection('game_progress').doc('user_data').set({
        data: gameData
      }).then(() => {
        console.log('云端同步成功')
        wx.showToast({
          title: '同步成功',
          icon: 'success'
        })
      }).catch(error => {
        console.error('云端同步失败:', error)
      })
      
    } catch (error) {
      console.error('云端同步异常:', error)
    }
  }

  /**
   * 从云端拉取数据
   */
  syncFromCloud() {
    console.log('从云端拉取数据...')
    
    try {
      // 检查是否支持云开发
      if (!wx.cloud) {
        console.warn('云开发未初始化')
        return
      }
      
      const db = wx.cloud.database()
      
      db.collection('game_progress').doc('user_data').get().then(res => {
        if (res.data) {
          const cloudData = res.data
          
          // 与本地数据合并（取最优）
          this.mergeGameData(cloudData)
          
          console.log('云端数据拉取成功')
          wx.showToast({
            title: '同步完成',
            icon: 'success'
          })
        }
      }).catch(error => {
        console.error('云端数据拉取失败:', error)
      })
      
    } catch (error) {
      console.error('云端拉取异常:', error)
    }
  }

  /**
   * 合并云端和本地数据（取最优）
   * @param {Object} cloudData - 云端数据
   */
  mergeGameData(cloudData) {
    // 取最高关卡
    if (cloudData.maxLevel > this.dataBus.maxLevel) {
      this.dataBus.maxLevel = cloudData.maxLevel
    }
    
    // 合并关卡得分（取最高分）
    if (cloudData.levelScores) {
      Object.keys(cloudData.levelScores).forEach(levelId => {
        const cloudScore = cloudData.levelScores[levelId]
        const localScore = this.dataBus.levelScores[levelId] || 0
        
        if (cloudScore > localScore) {
          this.dataBus.levelScores[levelId] = cloudScore
        }
      })
    }
    
    // 合并关卡星级（取最高星级）
    if (cloudData.levelStars) {
      Object.keys(cloudData.levelStars).forEach(levelId => {
        const cloudStars = cloudData.levelStars[levelId]
        const localStars = this.dataBus.levelStars[levelId] || 0
        
        if (cloudStars > localStars) {
          this.dataBus.levelStars[levelId] = cloudStars
        }
      })
    }
    
    // 合并道具数量（取最多）
    if (cloudData.props) {
      Object.keys(cloudData.props).forEach(propType => {
        const cloudCount = cloudData.props[propType]
        const localCount = this.dataBus.props[propType] || 0
        
        if (cloudCount > localCount) {
          this.dataBus.props[propType] = cloudCount
        }
      })
    }
    
    // 重新计算总分和总星数
    this.recalculateTotals()
    
    // 保存合并后的数据
    this.saveGameProgress()
    
    console.log('数据合并完成')
  }

  /**
   * 重新计算总分和总星数
   */
  recalculateTotals() {
    this.dataBus.totalScore = 0
    this.dataBus.totalStars = 0
    
    Object.values(this.dataBus.levelScores).forEach(score => {
      this.dataBus.totalScore += score
    })
    
    Object.values(this.dataBus.levelStars).forEach(stars => {
      this.dataBus.totalStars += stars
    })
  }

  /**
   * 清空本地数据
   */
  clearLocalData() {
    wx.showModal({
      title: '确认清空数据？',
      content: '此操作不可恢复',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.removeStorageSync(this.STORAGE_KEY)
            wx.removeStorageSync(this.SETTINGS_KEY)
            
            // 重置dataBus
            this.dataBus.reset()
            
            console.log('本地数据已清空')
            wx.showToast({
              title: '数据已清空',
              icon: 'success'
            })
            
          } catch (error) {
            console.error('清空数据失败:', error)
          }
        }
      }
    })
  }

  /**
   * 导出游戏数据（用于备份）
   * @returns {string} JSON字符串
   */
  exportData() {
    const exportData = {
      version: '1.0',
      exportTime: new Date().toISOString(),
      gameData: {
        currentLevel: this.dataBus.currentLevel,
        maxLevel: this.dataBus.maxLevel,
        totalScore: this.dataBus.totalScore,
        totalStars: this.dataBus.totalStars,
        levelScores: this.dataBus.levelScores,
        levelStars: this.dataBus.levelStars,
        props: this.dataBus.props
      }
    }
    
    return JSON.stringify(exportData, null, 2)
  }

  /**
   * 导入游戏数据（用于恢复）
   * @param {string} dataStr - JSON字符串
   */
  importData(dataStr) {
    try {
      const importData = JSON.parse(dataStr)
      
      if (importData.version && importData.gameData) {
        // 验证数据格式
        Object.assign(this.dataBus, importData.gameData)
        
        // 保存到本地
        this.saveGameProgress()
        
        console.log('数据导入成功')
        wx.showToast({
          title: '导入成功',
          icon: 'success'
        })
      } else {
        throw new Error('数据格式错误')
      }
      
    } catch (error) {
      console.error('导入数据失败:', error)
      wx.showToast({
        title: '导入失败',
        icon: 'none'
      })
    }
  }
}

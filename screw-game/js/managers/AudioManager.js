/**
 * AudioManager.js - 音频管理器
 * 职责：管理游戏音效和背景音乐
 */

import DataBus from '../databus/DataBus'

export default class AudioManager {
  constructor() {
    this.dataBus = DataBus.getInstance()
    
    // 音频实例
    this.bgm = null
    this.sounds = {}
    
    // 音频资源路径
    this.audioResources = {
      bgm: 'audio/bgm.mp3',
      screw_turn: 'audio/screw_turn.mp3',
      board_fall: 'audio/board_fall.mp3',
      success: 'audio/success.mp3',
      fail: 'audio/fail.mp3',
      button_click: 'audio/button_click.mp3'
    }
    
    // 音频状态
    this.isBGMPlaying = false
    this.isMuted = false
    
    console.log('AudioManager 构造完成')
  }

  /**
   * 初始化音频系统
   */
  init() {
    console.log('AudioManager 初始化...')
    
    try {
      // 创建背景音乐实例
      this.bgm = wx.createInnerAudioContext()
      this.bgm.src = this.audioResources.bgm
      this.bgm.loop = true
      this.bgm.volume = 0.5
      
      // 预加载所有音效
      Object.keys(this.audioResources).forEach(key => {
        if (key !== 'bgm') {
          this.loadSound(key)
        }
      })
      
      console.log('音频系统初始化完成')
    } catch (error) {
      console.error('音频初始化失败:', error)
    }
  }

  /**
   * 加载音效
   * @param {string} soundId - 音效ID
   */
  loadSound(soundId) {
    try {
      const audio = wx.createInnerAudioContext()
      audio.src = this.audioResources[soundId]
      audio.volume = 0.7
      
      this.sounds[soundId] = audio
      console.log('音效加载:', soundId)
    } catch (error) {
      console.error('音效加载失败:', soundId, error)
    }
  }

  /**
   * 播放背景音乐
   * @param {string} musicId - 音乐ID
   */
  playBGM(musicId = 'bgm') {
    if (!this.dataBus.settings.musicEnabled) {
      console.log('背景音乐已关闭')
      return
    }
    
    if (this.isMuted) {
      console.log('音频已静音')
      return
    }
    
    try {
      if (this.bgm && !this.isBGMPlaying) {
        this.bgm.play()
        this.isBGMPlaying = true
        console.log('播放背景音乐')
      }
    } catch (error) {
      console.error('播放背景音乐失败:', error)
    }
  }

  /**
   * 停止背景音乐
   */
  stopBGM() {
    try {
      if (this.bgm && this.isBGMPlaying) {
        this.bgm.stop()
        this.isBGMPlaying = false
        console.log('停止背景音乐')
      }
    } catch (error) {
      console.error('停止背景音乐失败:', error)
    }
  }

  /**
   * 暂停背景音乐
   */
  pauseBGM() {
    try {
      if (this.bgm && this.isBGMPlaying) {
        this.bgm.pause()
        console.log('暂停背景音乐')
      }
    } catch (error) {
      console.error('暂停背景音乐失败:', error)
    }
  }

  /**
   * 恢复背景音乐
   */
  resumeBGM() {
    try {
      if (this.bgm && this.dataBus.settings.musicEnabled && !this.isMuted) {
        this.bgm.play()
        console.log('恢复背景音乐')
      }
    } catch (error) {
      console.error('恢复背景音乐失败:', error)
    }
  }

  /**
   * 播放音效
   * @param {string} soundId - 音效ID
   */
  playSound(soundId) {
    if (!this.dataBus.settings.soundEnabled) {
      return
    }
    
    if (this.isMuted) {
      return
    }
    
    try {
      const sound = this.sounds[soundId]
      if (sound) {
        // 重置播放位置
        sound.seek(0)
        sound.play()
        // console.log('播放音效:', soundId)
      } else {
        console.warn('音效不存在:', soundId)
      }
    } catch (error) {
      console.error('播放音效失败:', soundId, error)
    }
  }

  /**
   * 设置音量
   * @param {number} volume - 音量值 (0-1)
   */
  setVolume(volume) {
    volume = Math.max(0, Math.min(1, volume))
    
    // 设置BGM音量
    if (this.bgm) {
      this.bgm.volume = volume * 0.5
    }
    
    // 设置音效音量
    Object.values(this.sounds).forEach(sound => {
      sound.volume = volume * 0.7
    })
    
    console.log('设置音量:', volume)
  }

  /**
   * 静音/取消静音
   * @param {boolean} mute - 是否静音
   */
  toggleMute(mute) {
    this.isMuted = mute
    
    if (mute) {
      this.pauseBGM()
    } else {
      if (this.dataBus.gameState === 'PLAYING') {
        this.resumeBGM()
      }
    }
    
    console.log('静音:', mute)
  }

  /**
   * 销毁音频管理器
   */
  destroy() {
    // 销毁背景音乐
    if (this.bgm) {
      this.bgm.destroy()
      this.bgm = null
    }
    
    // 销毁所有音效
    Object.values(this.sounds).forEach(sound => {
      sound.destroy()
    })
    this.sounds = {}
    
    console.log('AudioManager 已销毁')
  }
}

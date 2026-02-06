/**
 * I18n.js - 国际化模块（预留）
 * 职责：多语言文本管理
 */

export default class I18n {
  constructor() {
    this.currentLanguage = 'zh-CN'
    this.languagePacks = {}
    
    // 加载中文语言包
    this.languagePacks['zh-CN'] = {
      game_title: '打个螺丝',
      start_game: '开始游戏',
      level: '第 {n} 关',
      steps: '步数',
      score: '得分',
      restart: '重新开始',
      next_level: '下一关',
      complete: '完成',
      failed: '失败',
      pause: '暂停',
      resume: '继续',
      settings: '设置',
      sound: '音效',
      music: '音乐',
      vibration: '震动',
      level_complete: '关卡完成!',
      perfect: '完美!',
      good: '不错!',
      props: '道具',
      reset_prop: '重置',
      extra_hole_prop: '额外孔位',
      prop_count: 'x{n}',
      daily_reward: '每日签到',
      share: '分享',
      ranking: '排行榜'
    }
    
    // 英文语言包（预留）
    this.languagePacks['en-US'] = {
      game_title: 'Screw Pin Puzzle',
      start_game: 'Start Game',
      level: 'Level {n}',
      steps: 'Steps',
      score: 'Score',
      restart: 'Restart',
      next_level: 'Next',
      complete: 'Complete',
      failed: 'Failed',
      pause: 'Pause',
      resume: 'Resume',
      settings: 'Settings',
      sound: 'Sound',
      music: 'Music',
      vibration: 'Vibration',
      level_complete: 'Level Complete!',
      perfect: 'Perfect!',
      good: 'Good!',
      props: 'Props',
      reset_prop: 'Reset',
      extra_hole_prop: 'Extra Hole',
      prop_count: 'x{n}',
      daily_reward: 'Daily Reward',
      share: 'Share',
      ranking: 'Ranking'
    }
    
    console.log('I18n 构造完成')
  }

  /**
   * 初始化国际化系统
   * @param {string} language - 语言代码
   */
  init(language = 'zh-CN') {
    this.currentLanguage = language
    console.log('I18n 初始化:', language)
  }

  /**
   * 获取翻译文本
   * @param {string} key - 文本键名
   * @param {Object} params - 参数对象（用于替换占位符）
   * @returns {string}
   */
  t(key, params = {}) {
    const languagePack = this.languagePacks[this.currentLanguage]
    
    if (!languagePack) {
      console.warn('语言包不存在:', this.currentLanguage)
      return key
    }
    
    let text = languagePack[key]
    
    if (!text) {
      console.warn('翻译文本不存在:', key)
      return key
    }
    
    // 替换参数占位符
    Object.keys(params).forEach(paramKey => {
      text = text.replace(`{${paramKey}}`, params[paramKey])
    })
    
    return text
  }

  /**
   * 切换语言
   * @param {string} language - 语言代码
   */
  setLanguage(language) {
    if (this.languagePacks[language]) {
      this.currentLanguage = language
      console.log('切换语言:', language)
    } else {
      console.warn('不支持的语言:', language)
    }
  }

  /**
   * 获取当前语言
   * @returns {string}
   */
  getCurrentLanguage() {
    return this.currentLanguage
  }

  /**
   * 加载语言包（扩展用）
   * @param {string} language - 语言代码
   * @param {Object} languagePack - 语言包对象
   */
  loadLanguagePack(language, languagePack) {
    this.languagePacks[language] = languagePack
    console.log('加载语言包:', language)
  }
}

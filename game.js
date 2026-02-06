/**
 * 游戏主入口文件
 */

import GameEngine from './screw-game/js/runtime/GameEngine.js'

console.log('=== 打个螺丝小游戏启动 ===')

// 创建Canvas
const canvas = wx.createCanvas()
const context = canvas.getContext('2d')

// 获取屏幕信息
const { windowWidth, windowHeight, pixelRatio } = wx.getSystemInfoSync()

console.log('屏幕信息:', {
  width: windowWidth,
  height: windowHeight,
  pixelRatio: pixelRatio
})

// 设置Canvas尺寸
canvas.width = windowWidth * pixelRatio
canvas.height = windowHeight * pixelRatio

// 缩放上下文以适配设备像素比
context.scale(pixelRatio, pixelRatio)

// 创建并启动游戏引擎
try {
  const gameEngine = new GameEngine(canvas, context, windowWidth, windowHeight)
  gameEngine.init()
  gameEngine.start()
  
  // 全局导出游戏引擎实例（供调试使用）
  window.gameEngine = gameEngine
  
  console.log('游戏引擎启动成功！')
} catch (error) {
  console.error('游戏引擎启动失败:', error)
  
  // 显示错误信息
  context.fillStyle = '#FF0000'
  context.font = '20px Arial'
  context.fillText('游戏启动失败', windowWidth / 2 - 60, windowHeight / 2)
  context.font = '14px Arial'
  context.fillText(error.message, windowWidth / 2 - 100, windowHeight / 2 + 30)
}

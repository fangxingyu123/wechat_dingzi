/**
 * 第3关生成器 - 地狱开始（20片玻璃，居中，大尺寸，5种颜色）
 */
export function generateLevel3() {
  const centerX = 187.5  // 屏幕中心 (375/2)
  const colors = ['#FF4444', '#333333', '#999999', '#9C27B0', '#4CAF50']  // 红黑灰紫绿
  const screwColors = ['#FF4444', '#333333', '#999999', '#9C27B0', '#4CAF50']
  
  return {
    id: 3,
    name: '地狱开始',
    difficulty: 'hell',
    optimalSteps: 40,
    boards: [
      // 第1层 (y=260) - 3片，增大尺寸，居中
      {x: 95, y: 260, width: 110, height: 60, color: colors[0], shape: 'circle', screwHoles: [{localX: 0, localY: 0}]},
      {x: 187.5, y: 260, width: 140, height: 70, color: colors[1], shape: 'rectangle', screwHoles: [{localX: -50, localY: 0}, {localX: 50, localY: 0}]},
      {x: 280, y: 260, width: 110, height: 110, color: colors[2], shape: 'triangle', screwHoles: [{localX: 0, localY: 20}]},
      
      // 第2层 (y=340) - 4片，重叠前一层
      {x: 75, y: 340, width: 105, height: 58, color: colors[3], shape: 'circle', screwHoles: [{localX: 0, localY: 0}]},
      {x: 155, y: 340, width: 120, height: 60, color: colors[4], shape: 'rectangle', screwHoles: [{localX: -42, localY: 0}, {localX: 42, localY: 0}]},
      {x: 240, y: 340, width: 115, height: 115, color: colors[0], shape: 'triangle', screwHoles: [{localX: 0, localY: 20}]},
      {x: 305, y: 340, width: 100, height: 100, color: colors[1], shape: 'circle', screwHoles: [{localX: 0, localY: 0}]},
      
      // 第3层 (y=420) - 4片，增大重叠
      {x: 105, y: 420, width: 145, height: 68, color: colors[2], shape: 'rectangle', screwHoles: [{localX: -52, localY: 0}, {localX: 52, localY: 0}]},
      {x: 220, y: 420, width: 125, height: 125, color: colors[3], shape: 'triangle', screwHoles: [{localX: 0, localY: 22}]},
      {x: 295, y: 420, width: 108, height: 58, color: colors[4], shape: 'circle', screwHoles: [{localX: 0, localY: 0}]},
      {x: 55, y: 420, width: 90, height: 48, color: colors[0], shape: 'rectangle', screwHoles: [{localX: 0, localY: 0}]},
      
      // 第4层 (y=500) - 4片
      {x: 80, y: 500, width: 120, height: 62, color: colors[1], shape: 'rectangle', screwHoles: [{localX: -42, localY: 0}, {localX: 42, localY: 0}]},
      {x: 175, y: 500, width: 115, height: 115, color: colors[2], shape: 'circle', screwHoles: [{localX: 0, localY: 0}]},
      {x: 265, y: 500, width: 130, height: 130, color: colors[3], shape: 'triangle', screwHoles: [{localX: 0, localY: 28}]},
      {x: 325, y: 500, width: 95, height: 52, color: colors[4], shape: 'rectangle', screwHoles: [{localX: 0, localY: 0}]},
      
      // 第5层 (y=575) - 5片
      {x: 65, y: 575, width: 100, height: 58, color: colors[0], shape: 'circle', screwHoles: [{localX: 0, localY: 0}]},
      {x: 145, y: 575, width: 135, height: 66, color: colors[1], shape: 'rectangle', screwHoles: [{localX: -48, localY: 0}, {localX: 48, localY: 0}]},
      {x: 235, y: 575, width: 120, height: 120, color: colors[2], shape: 'triangle', screwHoles: [{localX: 0, localY: 21}]},
      {x: 305, y: 575, width: 100, height: 58, color: colors[3], shape: 'circle', screwHoles: [{localX: 0, localY: 0}]},
      {x: 187.5, y: 640, width: 150, height: 62, color: colors[4], shape: 'rectangle', screwHoles: [{localX: -55, localY: 0}, {localX: 55, localY: 0}]}
    ],
    screws: [
      // 第1层螺丝
      {x: 95, y: 260, color: screwColors[0]},
      {x: 137.5, y: 260, color: screwColors[1]},
      {x: 237.5, y: 260, color: screwColors[1]},
      {x: 280, y: 280, color: screwColors[2]},
      
      // 第2层螺丝
      {x: 75, y: 340, color: screwColors[3]},
      {x: 113, y: 340, color: screwColors[4]},
      {x: 197, y: 340, color: screwColors[4]},
      {x: 240, y: 360, color: screwColors[0]},
      {x: 305, y: 340, color: screwColors[1]},
      
      // 第3层螺丝
      {x: 53, y: 420, color: screwColors[2]},
      {x: 157, y: 420, color: screwColors[2]},
      {x: 220, y: 442, color: screwColors[3]},
      {x: 295, y: 420, color: screwColors[4]},
      {x: 55, y: 420, color: screwColors[0]},
      
      // 第4层螺丝
      {x: 38, y: 500, color: screwColors[1]},
      {x: 122, y: 500, color: screwColors[1]},
      {x: 175, y: 500, color: screwColors[2]},
      {x: 265, y: 528, color: screwColors[3]},
      {x: 325, y: 500, color: screwColors[4]},
      
      // 第5层螺丝
      {x: 65, y: 575, color: screwColors[0]},
      {x: 97, y: 575, color: screwColors[1]},
      {x: 193, y: 575, color: screwColors[1]},
      {x: 235, y: 596, color: screwColors[2]},
      {x: 305, y: 575, color: screwColors[3]},
      {x: 132.5, y: 640, color: screwColors[4]},
      {x: 242.5, y: 640, color: screwColors[4]}
    ],
    holes: []
  }
}

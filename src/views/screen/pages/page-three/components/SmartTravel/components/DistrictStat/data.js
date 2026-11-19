export const districts = ['海曙', '鄞州', '江北', '北仑', '镇海', '奉化', '余姚', '慈溪', '宁海', '象山']

// 设计稿「全部类型」下的区县市统计值
export const allTypeValues = [450, 290, 235, 95, 375, 200, 95, 200, 165, 305]

const typeFactors = {
    parking: 0.6,
    bus: 0.8,
    rail: 0.3,
    bike: 0.45
}

export function getValuesByType(type) {
    const factor = typeFactors[type] || 1
    return allTypeValues.map(value => Math.round(value * factor))
}

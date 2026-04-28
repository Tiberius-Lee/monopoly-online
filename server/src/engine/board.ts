import type { Cell } from '../../../shared/types.js'

export const BOARD_SIZE = 40
export const BOARD_SIZE_52 = 52

export function createBoard(): Cell[] {
  return [
    { index: 0, name: '起点', type: 'functional', funcType: 'go' },
    { index: 1, name: '曼谷', type: 'property', group: '东南亚', price: 600, upgradeCost: 500, baseRent: 20, level: 0, ownerId: null, mortgaged: false },
    { index: 2, name: '命运', type: 'event' },
    { index: 3, name: '雅加达', type: 'property', group: '东南亚', price: 600, upgradeCost: 500, baseRent: 20, level: 0, ownerId: null, mortgaged: false },
    { index: 4, name: '所得税', type: 'tax', taxType: 'income', amount: 0 },
    { index: 5, name: '希思罗机场', type: 'airport', price: 2000, ownerId: null, mortgaged: false },
    { index: 6, name: '开罗', type: 'property', group: '非洲组', price: 1000, upgradeCost: 500, baseRent: 60, level: 0, ownerId: null, mortgaged: false },
    { index: 7, name: '机会', type: 'item' },
    { index: 8, name: '里约热内卢', type: 'property', group: '南美组', price: 1000, upgradeCost: 500, baseRent: 60, level: 0, ownerId: null, mortgaged: false },
    { index: 9, name: '约翰内斯堡', type: 'property', group: '非洲组', price: 1200, upgradeCost: 600, baseRent: 80, level: 0, ownerId: null, mortgaged: false },
    { index: 10, name: '监狱', type: 'functional', funcType: 'jail' },
    { index: 11, name: '华沙', type: 'property', group: '东欧组', price: 1400, upgradeCost: 1000, baseRent: 100, level: 0, ownerId: null, mortgaged: false },
    { index: 12, name: '全球互联网', type: 'utility', price: 1500, ownerId: null, mortgaged: false },
    { index: 13, name: '布拉格', type: 'property', group: '东欧组', price: 1400, upgradeCost: 1000, baseRent: 100, level: 0, ownerId: null, mortgaged: false },
    { index: 14, name: '布达佩斯', type: 'property', group: '东欧组', price: 1600, upgradeCost: 1000, baseRent: 120, level: 0, ownerId: null, mortgaged: false },
    { index: 15, name: '成田机场', type: 'airport', price: 2000, ownerId: null, mortgaged: false },
    { index: 16, name: '马德里', type: 'property', group: '南欧组', price: 1800, upgradeCost: 1000, baseRent: 140, level: 0, ownerId: null, mortgaged: false },
    { index: 17, name: '命运', type: 'event' },
    { index: 18, name: '罗马', type: 'property', group: '南欧组', price: 1800, upgradeCost: 1000, baseRent: 140, level: 0, ownerId: null, mortgaged: false },
    { index: 19, name: '雅典', type: 'property', group: '南欧组', price: 2000, upgradeCost: 1100, baseRent: 160, level: 0, ownerId: null, mortgaged: false },
    { index: 20, name: '免费停车场', type: 'functional', funcType: 'parking' },
    { index: 21, name: '东京', type: 'property', group: '东亚组', price: 2200, upgradeCost: 1500, baseRent: 180, level: 0, ownerId: null, mortgaged: false },
    { index: 22, name: '机会', type: 'item' },
    { index: 23, name: '首尔', type: 'property', group: '东亚组', price: 2200, upgradeCost: 1500, baseRent: 180, level: 0, ownerId: null, mortgaged: false },
    { index: 24, name: '北京', type: 'property', group: '东亚组', price: 2400, upgradeCost: 1500, baseRent: 200, level: 0, ownerId: null, mortgaged: false },
    { index: 25, name: '肯尼迪机场', type: 'airport', price: 2000, ownerId: null, mortgaged: false },
    { index: 26, name: '巴黎', type: 'property', group: '西欧组', price: 2600, upgradeCost: 1500, baseRent: 220, level: 0, ownerId: null, mortgaged: false },
    { index: 27, name: '柏林', type: 'property', group: '西欧组', price: 2600, upgradeCost: 1500, baseRent: 220, level: 0, ownerId: null, mortgaged: false },
    { index: 28, name: '清洁水源', type: 'utility', price: 1500, ownerId: null, mortgaged: false },
    { index: 29, name: '伦敦', type: 'property', group: '西欧组', price: 2800, upgradeCost: 1800, baseRent: 240, level: 0, ownerId: null, mortgaged: false },
    { index: 30, name: '入狱', type: 'functional', funcType: 'go_to_jail' },
    { index: 31, name: '芝加哥', type: 'property', group: '北美组', price: 3000, upgradeCost: 2000, baseRent: 260, level: 0, ownerId: null, mortgaged: false },
    { index: 32, name: '多伦多', type: 'property', group: '北美组', price: 3000, upgradeCost: 2000, baseRent: 260, level: 0, ownerId: null, mortgaged: false },
    { index: 33, name: '命运', type: 'event' },
    { index: 34, name: '洛杉矶', type: 'property', group: '北美组', price: 3200, upgradeCost: 2000, baseRent: 280, level: 0, ownerId: null, mortgaged: false },
    { index: 35, name: '戴高乐机场', type: 'airport', price: 2000, ownerId: null, mortgaged: false },
    { index: 36, name: '机会', type: 'item' },
    { index: 37, name: '苏黎世', type: 'property', group: '顶级组', price: 3500, upgradeCost: 2000, baseRent: 350, level: 0, ownerId: null, mortgaged: false },
    { index: 38, name: '奢侈税', type: 'tax', taxType: 'luxury', amount: 1500 },
    { index: 39, name: '纽约', type: 'property', group: '顶级组', price: 4000, upgradeCost: 2000, baseRent: 500, level: 0, ownerId: null, mortgaged: false },
  ]
}

export const GO_BONUS = 2000
export const INITIAL_CASH = 15000
export const JAIL_FINE = 500
export const JAIL_MAX_TURNS = 2

// 抵押: 获得原价 50%; 赎回: 支付原价 60%
export const MORTGAGE_RATIO = 0.5
export const REDEEM_RATIO = 0.6

export const RENT_MULTIPLIERS = [1, 2, 5, 10, 25] as const
export const AIRPORT_RENTS = [250, 500, 1000, 2000, 4000] as const

export const PLAYER_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#ec4899']

// ====== 52格扩展 (5-6人) ======
export function createBoard52(): Cell[] {
  return [
    // 上边 (14格, row=13): indices 0-13
    { index: 0, name: '起点', type: 'functional', funcType: 'go' },
    { index: 1, name: '曼谷', type: 'property', group: '东南亚', price: 600, upgradeCost: 500, baseRent: 20, level: 0, ownerId: null, mortgaged: false },
    { index: 2, name: '命运', type: 'event' },
    { index: 3, name: '雅加达', type: 'property', group: '东南亚', price: 600, upgradeCost: 500, baseRent: 20, level: 0, ownerId: null, mortgaged: false },
    { index: 4, name: '所得税', type: 'tax', taxType: 'income', amount: 0 },
    { index: 5, name: '悉尼', type: 'property', group: '大洋洲组', price: 1000, upgradeCost: 500, baseRent: 60, level: 0, ownerId: null, mortgaged: false },
    { index: 6, name: '希思罗机场', type: 'airport', price: 2000, ownerId: null, mortgaged: false },
    { index: 7, name: '开罗', type: 'property', group: '非洲组', price: 1000, upgradeCost: 500, baseRent: 60, level: 0, ownerId: null, mortgaged: false },
    { index: 8, name: '机会', type: 'item' },
    { index: 9, name: '里约热内卢', type: 'property', group: '南美组', price: 1000, upgradeCost: 500, baseRent: 60, level: 0, ownerId: null, mortgaged: false },
    { index: 10, name: '墨尔本', type: 'property', group: '大洋洲组', price: 1200, upgradeCost: 600, baseRent: 80, level: 0, ownerId: null, mortgaged: false },
    { index: 11, name: '约翰内斯堡', type: 'property', group: '非洲组', price: 1200, upgradeCost: 600, baseRent: 80, level: 0, ownerId: null, mortgaged: false },
    { index: 12, name: '太阳能电网', type: 'utility', price: 1500, ownerId: null, mortgaged: false },
    { index: 13, name: '监狱', type: 'functional', funcType: 'jail' },

    // 右边 (13格, col=13): indices 14-26
    { index: 14, name: '华沙', type: 'property', group: '东欧组', price: 1400, upgradeCost: 1000, baseRent: 100, level: 0, ownerId: null, mortgaged: false },
    { index: 15, name: '命运', type: 'event' },
    { index: 16, name: '全球互联网', type: 'utility', price: 1500, ownerId: null, mortgaged: false },
    { index: 17, name: '布拉格', type: 'property', group: '东欧组', price: 1400, upgradeCost: 1000, baseRent: 100, level: 0, ownerId: null, mortgaged: false },
    { index: 18, name: '布达佩斯', type: 'property', group: '东欧组', price: 1600, upgradeCost: 1000, baseRent: 120, level: 0, ownerId: null, mortgaged: false },
    { index: 19, name: '成田机场', type: 'airport', price: 2000, ownerId: null, mortgaged: false },
    { index: 20, name: '马德里', type: 'property', group: '南欧组', price: 1800, upgradeCost: 1000, baseRent: 140, level: 0, ownerId: null, mortgaged: false },
    { index: 21, name: '机会', type: 'item' },
    { index: 22, name: '罗马', type: 'property', group: '南欧组', price: 1800, upgradeCost: 1000, baseRent: 140, level: 0, ownerId: null, mortgaged: false },
    { index: 23, name: '雅典', type: 'property', group: '南欧组', price: 2000, upgradeCost: 1100, baseRent: 160, level: 0, ownerId: null, mortgaged: false },
    { index: 24, name: '奥克兰', type: 'property', group: '大洋洲组', price: 1400, upgradeCost: 1000, baseRent: 100, level: 0, ownerId: null, mortgaged: false },
    { index: 25, name: '消费税', type: 'tax', taxType: 'luxury', amount: 1000 },
    { index: 26, name: '免费停车场', type: 'functional', funcType: 'parking' },

    // 下边 (13格, row=0, 反向): indices 27-39
    { index: 27, name: '东京', type: 'property', group: '东亚组', price: 2200, upgradeCost: 1500, baseRent: 180, level: 0, ownerId: null, mortgaged: false },
    { index: 28, name: '机会', type: 'item' },
    { index: 29, name: '首尔', type: 'property', group: '东亚组', price: 2200, upgradeCost: 1500, baseRent: 180, level: 0, ownerId: null, mortgaged: false },
    { index: 30, name: '迪拜', type: 'property', group: '中东组', price: 2600, upgradeCost: 1500, baseRent: 220, level: 0, ownerId: null, mortgaged: false },
    { index: 31, name: '北京', type: 'property', group: '东亚组', price: 2400, upgradeCost: 1500, baseRent: 200, level: 0, ownerId: null, mortgaged: false },
    { index: 32, name: '肯尼迪机场', type: 'airport', price: 2000, ownerId: null, mortgaged: false },
    { index: 33, name: '巴黎', type: 'property', group: '西欧组', price: 2600, upgradeCost: 1500, baseRent: 220, level: 0, ownerId: null, mortgaged: false },
    { index: 34, name: '命运', type: 'event' },
    { index: 35, name: '柏林', type: 'property', group: '西欧组', price: 2600, upgradeCost: 1500, baseRent: 220, level: 0, ownerId: null, mortgaged: false },
    { index: 36, name: '伊斯坦布尔', type: 'property', group: '中东组', price: 2400, upgradeCost: 1500, baseRent: 200, level: 0, ownerId: null, mortgaged: false },
    { index: 37, name: '清洁水源', type: 'utility', price: 1500, ownerId: null, mortgaged: false },
    { index: 38, name: '伦敦', type: 'property', group: '西欧组', price: 2800, upgradeCost: 1800, baseRent: 240, level: 0, ownerId: null, mortgaged: false },
    { index: 39, name: '入狱', type: 'functional', funcType: 'go_to_jail' },

    // 左边 (12格, col=0, 反向向上): indices 40-51
    { index: 40, name: '芝加哥', type: 'property', group: '北美组', price: 3000, upgradeCost: 2000, baseRent: 260, level: 0, ownerId: null, mortgaged: false },
    { index: 41, name: '多伦多', type: 'property', group: '北美组', price: 3000, upgradeCost: 2000, baseRent: 260, level: 0, ownerId: null, mortgaged: false },
    { index: 42, name: '命运', type: 'event' },
    { index: 43, name: '洛杉矶', type: 'property', group: '北美组', price: 3200, upgradeCost: 2000, baseRent: 280, level: 0, ownerId: null, mortgaged: false },
    { index: 44, name: '阿布扎比', type: 'property', group: '中东组', price: 3200, upgradeCost: 2000, baseRent: 280, level: 0, ownerId: null, mortgaged: false },
    { index: 45, name: '戴高乐机场', type: 'airport', price: 2000, ownerId: null, mortgaged: false },
    { index: 46, name: '机会', type: 'item' },
    { index: 47, name: '苏黎世', type: 'property', group: '顶级组', price: 3500, upgradeCost: 2000, baseRent: 350, level: 0, ownerId: null, mortgaged: false },
    { index: 48, name: '浦东机场', type: 'airport', price: 2000, ownerId: null, mortgaged: false },
    { index: 49, name: '奢侈税', type: 'tax', taxType: 'luxury', amount: 1500 },
    { index: 50, name: '纽约', type: 'property', group: '顶级组', price: 4000, upgradeCost: 2000, baseRent: 500, level: 0, ownerId: null, mortgaged: false },
    { index: 51, name: '命运', type: 'event' },
  ]
}

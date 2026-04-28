import type { CardDef, GameState } from '../../../shared/types.js'
import { shuffle } from '../utils/shuffle.js'
import { GO_BONUS, INITIAL_CASH, JAIL_FINE, BOARD_SIZE } from './board.js'
import { payCash, receiveCash, goToJail } from './player.js'

// ====== 卡片定义 ======
export const CARD_DEFS: CardDef[] = [
  // 机会库 (chance)
  { id: 'c01', kind: 'chance', name: '路障卡', description: '在前后8格内放置一个路障' },
  { id: 'c02', kind: 'chance', name: '转向卡', description: '行进方向立即180°掉头' },
  { id: 'c03', kind: 'chance', name: '均富卡', description: '全场现金汇总后平分' },
  { id: 'c04', kind: 'chance', name: '改建卡', description: '脚下地产若是本人资产，免费升1级' },
  { id: 'c05', kind: 'chance', name: '推土机', description: '随机一栋建筑降1级' },
  { id: 'c06', kind: 'chance', name: '磁力骰子', description: '下回合骰子点数必为1' },
  { id: 'c07', kind: 'chance', name: '出狱卡', description: '可保留，随时用于免除出狱罚金' },

  // 命运库 (destiny)
  { id: 'd01', kind: 'destiny', name: '大地震', description: '全图建筑各有30%概率降1级' },
  { id: 'd02', kind: 'destiny', name: '查税', description: '房产价值最高者缴15%现金' },
  { id: 'd03', kind: 'destiny', name: '交通事故', description: '立即被送往监狱' },
  { id: 'd04', kind: 'destiny', name: '天降横财', description: '随机一名玩家获$1,000' },
  { id: 'd05', kind: 'destiny', name: '出狱卡', description: '可保留，随时用于免除出狱罚金' },
]

export function createCardDecks(): { chance: string[]; destiny: string[] } {
  const chanceIds = CARD_DEFS.filter(c => c.kind === 'chance').map(c => c.id)
  const destinyIds = CARD_DEFS.filter(c => c.kind === 'destiny').map(c => c.id)
  return {
    chance: shuffle(chanceIds),
    destiny: shuffle(destinyIds),
  }
}

// ====== 卡片执行 ======
export function executeCard(cardId: string, state: GameState, playerId: string): string[] {
  const effects: string[] = []
  const player = state.players.find(p => p.id === playerId)
  if (!player) return effects

  switch (cardId) {

    case 'c01': { // 路障卡 — 客户端选位置
      state.phase = 'roadblock_place'
      effects.push(`${player.name} 抽到了路障卡，请在前后8格内选择放置位置`)
      break
    }

    case 'c02': { // 转向卡
      player.direction = (player.direction === 1 ? -1 : 1) as 1 | -1
      effects.push(`${player.name} 使用了转向卡，行进方向180°掉头！`)
      break
    }

    case 'c03': { // 均富卡
      const alivePlayers = state.players.filter(p => !p.bankrupt)
      const totalCash = alivePlayers.reduce((sum, p) => sum + p.cash, 0)
      const avgCash = Math.floor(totalCash / alivePlayers.length)
      alivePlayers.forEach(p => {
        p.cash = avgCash
      })
      effects.push(`${player.name} 使用了均富卡！全场现金均分为 $${avgCash}`)
      break
    }

    case 'c04': { // 改建卡
      const cellIndex = player.position
      const cell = state.board[cellIndex]
      if (cell.type === 'property' && cell.ownerId === player.id && cell.level < 4) {
        cell.level++
        const levelNames = ['', '木屋', '砖房', '洋楼', '摩天大楼']
        effects.push(`${player.name} 使用改建卡，${cell.name} 免费升级为${levelNames[cell.level]}！`)
      } else {
        effects.push(`${player.name} 使用改建卡，但脚下没有可升级的地产。`)
      }
      break
    }

    case 'c05': { // 推土机
      const buildings: { idx: number; level: number }[] = []
      state.board.forEach((cell, idx) => {
        if (cell.type === 'property' && cell.level > 0) {
          buildings.push({ idx, level: cell.level })
        }
      })
      if (buildings.length > 0) {
        const target = buildings[Math.floor(Math.random() * buildings.length)]
        const cell = state.board[target.idx]
        if (cell.type === 'property') {
          cell.level--
          effects.push(`推土机随机拆除了 ${cell.name} 的1级建筑！`)
        }
      } else {
        effects.push('推土机轰隆隆开过，但地图上没有建筑可拆。')
      }
      break
    }

    case 'c06': { // 磁力骰子
      player.nextRollOverride = 1
      effects.push(`${player.name} 使用了磁力骰子，下回合必掷出 1！`)
      break
    }

    case 'd01': { // 大地震
      let hitCount = 0
      state.board.forEach(cell => {
        if (cell.type === 'property' && cell.level > 0 && Math.random() < 0.3) {
          cell.level--
          hitCount++
        }
      })
      effects.push(`大地震！${hitCount} 栋建筑倒塌了1级。`)
      break
    }

    case 'd02': { // 查税
      let maxValue = 0
      let targetPlayer = player
      state.players.forEach(p => {
        if (p.bankrupt) return
        let value = 0
        p.properties.forEach(idx => {
          const c = state.board[idx]
          if (c.type === 'property') value += c.price + c.level * c.upgradeCost
          else if (c.type === 'airport' || c.type === 'utility') value += c.price
        })
        if (value > maxValue) {
          maxValue = value
          targetPlayer = p
        }
      })
      const tax = Math.floor(targetPlayer.cash * 0.15)
      payCash(targetPlayer, tax)
      effects.push(`查税！${targetPlayer.name} 房产最多，缴纳 15% 现金 $${tax}`)
      break
    }

    case 'd03': { // 交通事故
      const jailCell = state.board.find(c => c.type === 'functional' && c.funcType === 'jail')
      const jailIdx = jailCell ? jailCell.index : 10
      goToJail(player, jailIdx)
      effects.push(`${player.name} 遭遇交通事故，被送入监狱！`)
      break
    }

    case 'd04': { // 天降横财
      const alive = state.players.filter(p => !p.bankrupt)
      const lucky = alive[Math.floor(Math.random() * alive.length)]
      receiveCash(lucky, 1000)
      effects.push(`天降横财！${lucky.name} 获得 $1,000！`)
      break
    }

    case 'c07': // 出狱卡 (机会库)
    case 'd05': { // 出狱卡 (命运库)
      player.hasJailCard = true
      effects.push(`${player.name} 获得了出狱卡！可随时使用免罚出狱。`)
      break
    }

    default:
      effects.push(`未知卡片: ${cardId}`)
  }

  return effects
}

export function placeRoadblock(state: GameState, targetIndex: number): string {
  // 验证距离
  const player = state.players[state.currentPlayerIndex]
  const dist = Math.abs(targetIndex - player.position)
  const wrappedDist = Math.min(dist, state.board.length - dist)
  if (wrappedDist > 8) return '路障只能在前后8格内放置'

  if (state.roadblockIndex !== null) {
    // 清除旧路障（如果路障还在同一位置可能被覆盖）
  }
  state.roadblockIndex = targetIndex
  return ''
}

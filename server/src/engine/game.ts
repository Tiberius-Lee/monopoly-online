import type { GameState, Player, Cell, CardDef, GameMode } from '../../../shared/types.js'
import { createBoard, createBoard52, GO_BONUS, INITIAL_CASH, JAIL_FINE, JAIL_MAX_TURNS, BOARD_SIZE, BOARD_SIZE_52, MORTGAGE_RATIO, REDEEM_RATIO } from './board.js'
import { movePlayer, payCash, receiveCash, addProperty, goToJail } from './player.js'
import { calcAirportRent, calcUtilityRent, calcPropertyRent, getPropertyCountByType } from './rent.js'
import { createCardDecks, executeCard, CARD_DEFS } from './cards.js'

export class GameRoom {
  state: GameState
  boardSize: number
  private timerInterval: ReturnType<typeof setInterval> | null = null

  constructor(
    roomCode: string,
    mode: GameMode,
    timeLimit: number | null,
    players: Player[],
    boardSize: number = 40
  ) {
    // 分配颜色 & 初始资金
    players.forEach(p => {
      p.cash = INITIAL_CASH
      p.position = 0
    })

    this.boardSize = boardSize
    const decks = createCardDecks()
    const board = boardSize === 52 ? createBoard52() : createBoard()

    this.state = {
      roomCode,
      mode,
      timeLimit,
      remainingTime: timeLimit,
      phase: 'rolling',
      players: [...players],
      currentPlayerIndex: 0,
      turnNumber: 1,
      board: createBoard(),
      lastDice: null,
      chanceDeck: decks.chance,
      destinyDeck: decks.destiny,
      roadblockIndex: null,
      tickerMessages: [],
      winner: null,
      pendingCard: null,
      pendingCellIndex: null,
    }

    if (mode === 'timed' && timeLimit) {
      this.startTimer(timeLimit)
    }
  }

  private startTimer(seconds: number) {
    this.state.remainingTime = seconds
    this.timerInterval = setInterval(() => {
      if (this.state.remainingTime === null) return
      this.state.remainingTime--
      if (this.state.remainingTime <= 0) {
        this.endGame('time')
      }
    }, 1000)
  }

  private stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval)
      this.timerInterval = null
    }
  }

  get currentPlayer(): Player {
    return this.state.players[this.state.currentPlayerIndex]
  }

  get alivePlayers(): Player[] {
    return this.state.players.filter(p => !p.bankrupt)
  }

  // ====== 掷骰子 ======
  rollDice(): { dice: [number, number]; path: number[]; passedGo: boolean; rolledPlayerId: string } {
    const player = this.currentPlayer

    // 磁力骰子效果
    let d1: number, d2: number
    if (player.nextRollOverride) {
      d1 = player.nextRollOverride
      d2 = 0
      player.nextRollOverride = null
    } else {
      d1 = Math.ceil(Math.random() * 6)
      d2 = Math.ceil(Math.random() * 6)
    }

    const dice: [number, number] = [d1, d2]
    this.state.lastDice = dice

    // 监狱逻辑：掷出双数可出狱(即使已满2轮也自动处理)
    if (player.inJail) {
      if (d1 === d2) {
        player.inJail = false
        player.jailTurns = 0
        this.addTicker(`${player.name} 掷出双数，出狱！`)
      } else {
        player.jailTurns++
        if (player.jailTurns >= JAIL_MAX_TURNS) {
          player.inJail = false
          player.jailTurns = 0
          this.addTicker(`${player.name} 服刑期满，出狱。`)
        } else {
          const rolledPlayerId = player.id
          this.addTicker(`${player.name} 在监狱中，等待出狱...`)
          this.state.phase = 'rolling'
          this.nextTurn()
          return { dice, path: [], passedGo: false, rolledPlayerId }
        }
      }
    }

    const steps = d1 + d2
    const { path, passedGo } = movePlayer(player, steps, this.boardSize)

    if (passedGo) {
      receiveCash(player, GO_BONUS)
      this.addTicker(`${player.name} 经过起点，获得 $${GO_BONUS}`)
    }

    this.state.phase = 'moving'
    return { dice, path, passedGo, rolledPlayerId: player.id }
  }

  // ====== 处理落脚格子 ======
  handleLanding(): {
    cell: Cell
    options: string[]
    rentAmount: number
    rentTarget: string | null
  } {
    const player = this.currentPlayer
    const cellIndex = player.position
    const cell = this.state.board[cellIndex]
    this.state.pendingCellIndex = cellIndex

    const options: string[] = []
    let rentAmount = 0
    let rentTarget: string | null = null

    switch (cell.type) {
      case 'property': {
        if (cell.ownerId === null) {
          options.push('buy', 'skip')
        } else if (cell.ownerId === player.id) {
          if (!cell.mortgaged) options.push('upgrade', 'skip')
        } else if (!cell.mortgaged) {
          // 付租金
          rentAmount = calcPropertyRent(cell.baseRent, cell.level)
          rentTarget = cell.ownerId
          this.payRent(player.id, cell.ownerId, rentAmount)
        }
        break
      }

      case 'airport': {
        if (cell.ownerId === null) {
          options.push('buy', 'skip')
        } else if (cell.ownerId !== player.id && !cell.mortgaged) {
          const owner = this.state.players.find(p => p.id === cell.ownerId)!
          const count = getPropertyCountByType(owner.properties, this.state.board, 'airport')
          rentAmount = calcAirportRent(count)
          rentTarget = cell.ownerId
          this.payRent(player.id, cell.ownerId, rentAmount)
        }
        break
      }

      case 'utility': {
        if (cell.ownerId === null) {
          options.push('buy', 'skip')
        } else if (cell.ownerId !== player.id) {
          const owner = this.state.players.find(p => p.id === cell.ownerId)!
          const count = getPropertyCountByType(owner.properties, this.state.board, 'utility')
          const diceSum = this.state.lastDice ? this.state.lastDice[0] + this.state.lastDice[1] : 0
          rentAmount = calcUtilityRent(count, diceSum)
          rentTarget = cell.ownerId
          this.payRent(player.id, cell.ownerId, rentAmount)
        }
        break
      }

      case 'event':
      case 'item': {
        this.drawCard(cell.type === 'item' ? 'chance' : 'destiny')
        options.push('flip_card')
        break
      }

      case 'tax': {
        const taxAmount = cell.taxType === 'income'
          ? Math.floor(player.cash * 0.1)
          : cell.amount
        payCash(player, taxAmount)
        this.addTicker(`${player.name} 缴纳 ${cell.name} $${taxAmount}`)
        this.checkBankrupt()
        break
      }

      case 'functional': {
        if (cell.funcType === 'go_to_jail') {
          const jailIdx = this.boardSize === 52 ? 13 : 10
          goToJail(player, jailIdx)
          this.addTicker(`${player.name} 被送入监狱！`)
        } else if (cell.funcType === 'parking') {
          this.addTicker(`${player.name} 在免费停车场休息。`)
        }
        break
      }
    }

    if (options.length === 0) {
      this.state.phase = 'rolling'
      this.nextTurn()
    } else if (!options.includes('flip_card')) {
      this.state.phase = options.includes('upgrade') ? 'upgrading' : 'buying'
    } else {
      this.state.phase = 'card_flip'
    }

    return { cell, options, rentAmount, rentTarget }
  }

  // ====== 购买地产 ======
  buyProperty(): boolean {
    const player = this.currentPlayer
    const cellIndex = player.position
    const cell = this.state.board[cellIndex]

    if (cell.type !== 'property' && cell.type !== 'airport' && cell.type !== 'utility') return false
    if (cell.ownerId !== null) return false
    if (player.cash < cell.price) return false

    payCash(player, cell.price)
    cell.ownerId = player.id
    addProperty(player, cellIndex)
    this.addTicker(`${player.name} 购买了 ${cell.name}，花费 $${cell.price}`)

    this.state.phase = 'rolling'
    this.nextTurn()
    return true
  }

  // ====== 跳过购买 ======
  skipBuy(): void {
    this.state.phase = 'rolling'
    this.nextTurn()
  }

  // ====== 升级地产 ======
  upgradeProperty(): boolean {
    const player = this.currentPlayer
    const cellIndex = player.position
    const cell = this.state.board[cellIndex]

    if (cell.type !== 'property') return false
    if (cell.ownerId !== player.id) return false
    if (cell.level >= 4) return false
    if (player.cash < cell.upgradeCost) return false

    payCash(player, cell.upgradeCost)
    cell.level++
    const levelNames = ['', '木屋', '砖房', '洋楼', '摩天大楼']
    this.addTicker(`${player.name} 在 ${cell.name} 盖起了${levelNames[cell.level]}！`)

    this.state.phase = 'rolling'
    this.nextTurn()
    return true
  }

  // ====== 抵押地产 ======
  mortgageProperty(cellIndex: number): boolean {
    const player = this.currentPlayer
    const cell = this.state.board[cellIndex]
    if (!cell || cell.type !== 'property' && cell.type !== 'airport' && cell.type !== 'utility') return false
    if (cell.ownerId !== player.id) return false
    if (cell.mortgaged) return false
    if (cell.type === 'property' && cell.level > 0) return false // 有建筑不能抵押

    cell.mortgaged = true
    const loan = Math.floor(cell.price * MORTGAGE_RATIO)
    receiveCash(player, loan)
    this.addTicker(`${player.name} 抵押了 ${cell.name}，获得 $${loan}`)
    return true
  }

  // ====== 赎回地产 ======
  redeemProperty(cellIndex: number): boolean {
    const player = this.currentPlayer
    const cell = this.state.board[cellIndex]
    if (!cell || cell.type !== 'property' && cell.type !== 'airport' && cell.type !== 'utility') return false
    if (cell.ownerId !== player.id) return false
    if (!cell.mortgaged) return false

    const cost = Math.floor(cell.price * REDEEM_RATIO)
    if (player.cash < cost) return false

    payCash(player, cost)
    cell.mortgaged = false
    this.addTicker(`${player.name} 赎回了 ${cell.name}，花费 $${cost}`)
    return true
  }

  // ====== 支付罚金出狱 ======
  payJail(): boolean {
    const player = this.currentPlayer
    if (!player.inJail) return false
    if (player.cash < JAIL_FINE) return false

    payCash(player, JAIL_FINE)
    player.inJail = false
    player.jailTurns = 0
    this.addTicker(`${player.name} 支付 $${JAIL_FINE} 罚金出狱。`)
    this.state.phase = 'rolling'
    return true
  }

  // ====== 使用出狱卡 ======
  useJailCard(): boolean {
    const player = this.currentPlayer
    if (!player.inJail) return false
    if (!player.hasJailCard) return false

    player.hasJailCard = false
    player.inJail = false
    player.jailTurns = 0
    this.addTicker(`${player.name} 使用出狱卡，免罚出狱！`)
    this.state.phase = 'rolling'
    return true
  }

  // ====== 抽卡 ======
  private drawCard(kind: 'chance' | 'destiny') {
    let deck = kind === 'chance' ? this.state.chanceDeck : this.state.destinyDeck
    if (deck.length === 0) {
      // 重新洗牌
      const fresh = createCardDecks()
      if (kind === 'chance') {
        this.state.chanceDeck = fresh.chance
      } else {
        this.state.destinyDeck = fresh.destiny
      }
      deck = kind === 'chance' ? this.state.chanceDeck : this.state.destinyDeck
    }

    const cardId = deck.shift()!
    const cardDef = CARD_DEFS.find(c => c.id === cardId)
    if (cardDef) {
      this.state.pendingCard = cardDef
    }
  }

  // ====== 执行卡片效果 ======
  executeCard(): { card: CardDef; effects: string[] } {
    const card = this.state.pendingCard
    if (!card) return { card: { id: '', kind: 'chance', name: '', description: '' }, effects: [] }

    const player = this.currentPlayer
    const effects = executeCard(card.id, this.state, player.id)
    this.state.pendingCard = null

    effects.forEach(e => this.addTicker(e))
    this.checkBankrupt()

    // 特殊卡片可能需要客户端交互（如路障卡），不自动推进回合
    if (this.state.phase !== 'roadblock_place') {
      this.state.phase = 'rolling'
      this.nextTurn()
    }

    return { card, effects }
  }

  // ====== 付租金 ======
  private payRent(fromId: string, toId: string, amount: number): void {
    const from = this.state.players.find(p => p.id === fromId)
    const to = this.state.players.find(p => p.id === toId)
    if (!from || !to) return

    payCash(from, amount)
    receiveCash(to, amount)
    this.addTicker(`${from.name} 向 ${to.name} 支付租金 $${amount}`)
    this.checkBankrupt()
  }

  // ====== 破产检查 ======
  checkBankrupt(): void {
    for (const player of this.state.players) {
      if (player.bankrupt) continue
      if (player.cash < 0) {
        // 简单破产：现金为负 → 破产
        // TODO Phase 12: 抵押逻辑
        player.bankrupt = true
        // 释放地产
        for (const idx of player.properties) {
          const cell = this.state.board[idx]
          if (cell.type === 'property' || cell.type === 'airport' || cell.type === 'utility') {
            cell.ownerId = null
            if (cell.type === 'property') cell.level = 0
          }
        }
        player.properties = []
        this.addTicker(`${player.name} 破产了！`)

        if (this.state.mode === 'survival') {
          const alive = this.alivePlayers
          if (alive.length === 1) {
            this.state.winner = alive[0].id
            this.endGame('bankruptcy')
          }
        }
      }
    }
  }

  // ====== 下一回合 ======
  nextTurn(): void {
    const alive = this.alivePlayers
    const currentId = this.state.players[this.state.currentPlayerIndex]?.id

    // 找到下一个存活玩家
    let nextIdx = this.state.currentPlayerIndex
    for (let i = 0; i < this.state.players.length; i++) {
      nextIdx = (nextIdx + 1) % this.state.players.length
      const p = this.state.players[nextIdx]
      if (!p.bankrupt) {
        this.state.currentPlayerIndex = nextIdx
        if (nextIdx < this.state.currentPlayerIndex || this.state.players[this.state.currentPlayerIndex].id !== currentId) {
          this.state.turnNumber++
        }
        this.state.phase = 'rolling'
        return
      }
    }

    // 没有人存活了
    this.endGame('bankruptcy')
  }

  // ====== 游戏结束 ======
  endGame(reason: 'time' | 'bankruptcy'): void {
    this.stopTimer()
    this.state.phase = 'game_over'

    if (reason === 'time') {
      // 资产最高的获胜
      const results = this.alivePlayers.map(p => ({
        playerId: p.id,
        name: p.name,
        assets: this.calcAssets(p),
        rank: 0,
      }))
      results.sort((a, b) => b.assets - a.assets)
      results.forEach((r, i) => (r.rank = i + 1))
      this.state.winner = results[0]?.playerId ?? null
    }
  }

  calcAssets(player: Player): number {
    let assets = player.cash
    for (const idx of player.properties) {
      const cell = this.state.board[idx]
      if (cell.type === 'property') {
        assets += cell.price + cell.level * cell.upgradeCost
      } else if (cell.type === 'airport' || cell.type === 'utility') {
        assets += cell.price
      }
    }
    return assets
  }

  getResults(): { playerId: string; name: string; assets: number; rank: number }[] {
    const results = this.state.players
      .filter(p => !p.bankrupt)
      .map(p => ({
        playerId: p.id,
        name: p.name,
        assets: this.calcAssets(p),
        rank: 0,
      }))
    results.sort((a, b) => b.assets - a.assets)
    results.forEach((r, i) => (r.rank = i + 1))

    // 破产的排最后
    const bankrupts = this.state.players
      .filter(p => p.bankrupt)
      .map(p => ({
        playerId: p.id,
        name: p.name,
        assets: 0,
        rank: results.length + 1,
      }))

    return [...results, ...bankrupts]
  }

  // ====== 跑马灯 ======
  addTicker(msg: string): void {
    this.state.tickerMessages.push(msg)
    if (this.state.tickerMessages.length > 50) {
      this.state.tickerMessages = this.state.tickerMessages.slice(-50)
    }
  }
}

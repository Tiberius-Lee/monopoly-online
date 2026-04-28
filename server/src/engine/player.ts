import type { Player } from '../../../shared/types.js'

export function createPlayer(id: string, name: string, color: string): Player {
  return {
    id, name, color,
    cash: 0,
    position: 0,
    properties: [],
    inJail: false,
    jailTurns: 0,
    direction: 1,
    bankrupt: false,
    hasJailCard: false,
    nextRollOverride: null,
  }
}

export function movePlayer(
  player: Player,
  steps: number,
  boardSize: number
): { path: number[]; passedGo: boolean } {
  const path: number[] = []
  let pos = player.position
  let passedGo = false

  for (let i = 0; i < steps; i++) {
    pos += player.direction
    if (pos >= boardSize) {
      pos = 0
      passedGo = true
    } else if (pos < 0) {
      pos = boardSize - 1
    }
    path.push(pos)
  }

  player.position = pos
  return { path, passedGo }
}

export function payCash(player: Player, amount: number): void {
  player.cash -= amount
}

export function receiveCash(player: Player, amount: number): void {
  player.cash += amount
}

export function addProperty(player: Player, cellIndex: number): void {
  if (!player.properties.includes(cellIndex)) {
    player.properties.push(cellIndex)
  }
}

export function removeProperty(player: Player, cellIndex: number): void {
  player.properties = player.properties.filter(i => i !== cellIndex)
}

export function goToJail(player: Player, jailIndex: number): void {
  player.position = jailIndex
  player.inJail = true
  player.jailTurns = 0
}

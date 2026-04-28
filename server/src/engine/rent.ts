import { RENT_MULTIPLIERS, AIRPORT_RENTS } from './board.js'
import type { Cell } from '../../../shared/types.js'

export function calcAirportRent(airportCount: number): number {
  if (airportCount < 1 || airportCount > AIRPORT_RENTS.length) return 0
  return AIRPORT_RENTS[airportCount - 1]
}

export function calcUtilityRent(utilityCount: number, diceSum: number): number {
  if (utilityCount === 0) return 0
  return diceSum * (utilityCount === 1 ? 40 : 100)
}

export function calcPropertyRent(baseRent: number, level: number): number {
  return baseRent * RENT_MULTIPLIERS[level]
}

export function getPropertyCountByType(
  properties: number[],
  board: Cell[],
  type: 'airport' | 'utility'
): number {
  return properties.filter(i => board[i]?.type === type).length
}

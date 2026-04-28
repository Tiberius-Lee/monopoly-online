// ====== 棋盘格子 ======
export type CellType = 'property' | 'event' | 'item' | 'airport' | 'utility' | 'tax' | 'functional';
export type FunctionalType = 'go' | 'jail' | 'parking' | 'go_to_jail';
export type PropertyGroup =
  | '东南亚' | '非洲组' | '南美组' | '东欧组' | '南欧组'
  | '东亚组' | '西欧组' | '北美组' | '顶级组'
  | '大洋洲组' | '中东组';

export interface BaseCell {
  index: number;
  name: string;
  type: CellType;
}

export interface PropertyCell extends BaseCell {
  type: 'property';
  group: PropertyGroup;
  price: number;
  upgradeCost: number;
  baseRent: number;
  level: number;
  ownerId: string | null;
  mortgaged: boolean;
}

export interface AirportCell extends BaseCell {
  type: 'airport';
  price: number;
  ownerId: string | null;
  mortgaged: boolean;
}

export interface UtilityCell extends BaseCell {
  type: 'utility';
  price: number;
  ownerId: string | null;
  mortgaged: boolean;
}

export interface EventCell extends BaseCell { type: 'event'; }
export interface ItemCell extends BaseCell { type: 'item'; }

export interface TaxCell extends BaseCell {
  type: 'tax';
  taxType: 'income' | 'luxury';
  amount: number;
}

export interface FunctionalCell extends BaseCell {
  type: 'functional';
  funcType: FunctionalType;
}

export type Cell = PropertyCell | AirportCell | UtilityCell | EventCell | ItemCell | TaxCell | FunctionalCell;

// ====== 玩家 ======
export interface Player {
  id: string;
  name: string;
  color: string;
  cash: number;
  position: number;
  properties: number[];
  inJail: boolean;
  jailTurns: number;
  direction: 1 | -1;
  bankrupt: boolean;
  hasJailCard: boolean;
  nextRollOverride: number | null;
}

// ====== 卡片 ======
export type CardKind = 'chance' | 'destiny';

export interface CardDef {
  id: string;
  kind: CardKind;
  name: string;
  description: string;
}

// ====== 游戏状态 ======
export type GamePhase =
  | 'waiting'
  | 'rolling'
  | 'moving'
  | 'landed'
  | 'buying'
  | 'upgrading'
  | 'card_flip'
  | 'card_effect'
  | 'roadblock_place'
  | 'game_over';

export type GameMode = 'timed' | 'survival';

export interface GameState {
  roomCode: string;
  mode: GameMode;
  timeLimit: number | null;
  remainingTime: number | null;
  phase: GamePhase;
  players: Player[];
  currentPlayerIndex: number;
  turnNumber: number;
  board: Cell[];
  lastDice: [number, number] | null;
  chanceDeck: string[];
  destinyDeck: string[];
  roadblockIndex: number | null;
  tickerMessages: string[];
  winner: string | null;
  pendingCard: CardDef | null;
  pendingCellIndex: number | null;
}

// ====== Socket 事件 ======
export interface ClientToServerEvents {
  'room:create': (data: { playerName: string; mode: GameMode; timeLimit?: number }) => void;
  'room:join': (data: { roomCode: string; playerName: string }) => void;
  'room:rejoin': (data: { roomCode: string; playerId: string }) => void;
  'game:start': (data: { roomCode: string }) => void;
  'turn:roll': (data: { roomCode: string }) => void;
  'turn:buy': (data: { roomCode: string }) => void;
  'turn:skip': (data: { roomCode: string }) => void;
  'turn:upgrade': (data: { roomCode: string }) => void;
  'turn:pay_jail': (data: { roomCode: string }) => void;
  'turn:use_jail_card': (data: { roomCode: string }) => void;
  'turn:mortgage': (data: { roomCode: string; cellIndex: number }) => void;
  'turn:redeem': (data: { roomCode: string; cellIndex: number }) => void;
  'card:flip': (data: { roomCode: string }) => void;
  'card:place_roadblock': (data: { roomCode: string; targetIndex: number }) => void;
}

export interface ServerToClientEvents {
  'room:created': (data: { roomCode: string; playerId: string }) => void;
  'room:joined': (data: { players: Player[]; playerId?: string }) => void;
  'room:error': (data: { message: string }) => void;
  'game:started': (data: {}) => void;
  'state:full': (data: { state: GameState }) => void;
  'turn:changed': (data: { playerId: string; turnNumber: number }) => void;
  'dice:rolled': (data: { dice: [number, number]; playerId: string }) => void;
  'player:moved': (data: { playerId: string; path: number[] }) => void;
  'cell:landed': (data: { playerId: string; cellIndex: number; cell: Cell; options: string[] }) => void;
  'rent:charged': (data: { fromId: string; toId: string; amount: number }) => void;
  'card:drawn': (data: { playerId: string; card: CardDef }) => void;
  'card:revealed': (data: { card: CardDef }) => void;
  'building:upgraded': (data: { playerId: string; cellIndex: number; level: number }) => void;
  'building:demolished': (data: { cellIndex: number; oldLevel: number; newLevel: number }) => void;
  'player:bankrupt': (data: { playerId: string }) => void;
  'game:over': (data: { results: { playerId: string; name: string; assets: number; rank: number }[] }) => void;
  'ticker:message': (data: { message: string }) => void;
  'timer:update': (data: { remaining: number }) => void;
}

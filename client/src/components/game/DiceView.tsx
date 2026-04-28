import { motion } from 'framer-motion'

interface Props {
  dice: [number, number] | null
  rolling: boolean
  onRoll: () => void
  canRoll: boolean
}

const DICE_FACES: Record<number, string> = {
  1: '⚀', 2: '⚁', 3: '⚂', 4: '⚃', 5: '⚄', 6: '⚅',
}

export default function DiceView({ dice, rolling, onRoll, canRoll }: Props) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex gap-2">
        {([0, 1] as const).map((i) => (
          <motion.div
            key={i}
            className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-xl flex items-center justify-center shadow-lg"
            animate={rolling ? {
              rotate: [0, 180, 360],
              scale: [1, 1.1, 1],
            } : {}}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          >
            <span className="text-3xl sm:text-4xl">
              {dice ? DICE_FACES[dice[i]] : '🎲'}
            </span>
          </motion.div>
        ))}
      </div>

      {canRoll && (
        <motion.button
          className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-5 py-3 rounded-xl text-sm shadow-lg"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRoll}
        >
          掷骰子
        </motion.button>
      )}
    </div>
  )
}

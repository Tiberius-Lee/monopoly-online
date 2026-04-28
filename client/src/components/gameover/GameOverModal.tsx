import { motion } from 'framer-motion'

interface Props {
  results: { playerId: string; name: string; assets: number; rank: number }[]
  onClose: () => void
}

const MEDALS = ['🥇', '🥈', '🥉']

export default function GameOverModal({ results, onClose }: Props) {
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        className="bg-slate-800 rounded-2xl p-6 max-w-sm w-full border border-white/20"
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        <h2 className="text-2xl font-black text-yellow-400 text-center mb-6">
          游戏结束
        </h2>

        <div className="space-y-2 mb-6">
          {results.map((r, i) => (
            <div
              key={r.playerId}
              className={`
                flex items-center gap-3 rounded-xl px-4 py-3
                ${i === 0 ? 'bg-yellow-400/10 border border-yellow-400/30' : 'bg-white/5'}
              `}
            >
              <span className="text-2xl">
                {i < 3 ? MEDALS[i] : `#${r.rank}`}
              </span>
              <div className="flex-1">
                <span className="text-white font-bold">{r.name}</span>
              </div>
              <span className="text-yellow-400 font-mono font-bold">
                ${r.assets.toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        <button
          className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 rounded-xl transition"
          onClick={onClose}
        >
          返回大厅
        </button>
      </motion.div>
    </motion.div>
  )
}

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const LEVEL_EMOJIS = ['🏠', '🏘️', '🏰', '🏙️']

export default function BuildingUpgrade() {
  const [level, setLevel] = useState(0)

  useEffect(() => {
    setLevel(prev => Math.min(prev + 1, 4))
  }, [])

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none">
        <div className="relative">
          {/* 地基弹跳 */}
          <motion.div
            className="text-6xl"
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            🧱
          </motion.div>

          {/* 楼层坠落 */}
          <motion.div
            className="text-6xl absolute top-0 left-0"
            initial={{ y: -300, opacity: 0, scale: 0.5 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 10,
              delay: 0.3,
            }}
          >
            {LEVEL_EMOJIS[Math.min(level, 3)]}
          </motion.div>

          {/* 扬尘 */}
          <motion.div
            className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-2xl"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.5, 2] }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            💨
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  )
}

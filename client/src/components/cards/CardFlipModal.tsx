import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { CardDef } from 'shared/types'
import GoldenParticles from '../effects/GoldenParticles'

interface Props {
  card: CardDef | null
  onFlip: () => void
}

export default function CardFlipModal({ card, onFlip }: Props) {
  const [flipped, setFlipped] = useState(false)
  const [showParticles, setShowParticles] = useState(false)
  const prevCard = useRef<string | null>(null)

  // 当新卡片到来时重置
  if (card && card.id !== prevCard.current) {
    prevCard.current = card.id
    if (flipped) {
      setFlipped(false)
      setShowParticles(false)
    }
  }

  const handleFlip = useCallback(() => {
    if (flipped || !card) return
    setFlipped(true)
    setTimeout(() => setShowParticles(true), 400)
    onFlip()
  }, [flipped, card, onFlip])

  const isChance = card?.kind === 'chance'

  return (
    <AnimatePresence>
      {card && (
        <motion.div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleFlip}
        >
          <div className="card-scene" style={{ width: 260, height: 360 }}>
            <motion.div
              className="card-inner relative w-full h-full cursor-pointer"
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* 卡背 */}
              <div
                className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center overflow-hidden"
                style={{
                  backfaceVisibility: 'hidden',
                  background: isChance
                    ? 'linear-gradient(135deg, #f59e0b, #d97706, #f59e0b)'
                    : 'linear-gradient(135deg, #7c3aed, #5b21b6, #7c3aed)',
                  boxShadow: '0 0 30px rgba(255,215,0,0.3)',
                }}
              >
                {/* 神秘纹理 */}
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage: `
                      repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(255,215,0,0.3) 5px, rgba(255,215,0,0.3) 10px),
                      repeating-linear-gradient(-45deg, transparent, transparent 5px, rgba(255,215,0,0.3) 5px, rgba(255,215,0,0.3) 10px)
                    `,
                  }}
                />
                <span className="text-6xl relative z-10">?</span>
                <span className="text-white font-bold text-lg mt-4 relative z-10">
                  {isChance ? '机会' : '命运'}
                </span>
                <span className="text-white/60 text-xs mt-2 relative z-10">
                  点击翻开
                </span>
              </div>

              {/* 卡面 */}
              <div
                className="absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-6 text-center"
                style={{
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  background: isChance
                    ? 'linear-gradient(135deg, #fef3c7, #fcd34d)'
                    : 'linear-gradient(135deg, #ede9fe, #a78bfa)',
                  boxShadow: flipped ? '0 0 40px rgba(255,215,0,0.6)' : 'none',
                }}
              >
                <span className="text-4xl mb-3">{isChance ? '🎁' : '❓'}</span>
                <h3 className="text-black font-black text-xl mb-2">{card.name}</h3>
                <p className="text-gray-700 text-sm">{card.description}</p>
              </div>
            </motion.div>
          </div>

          {/* 金色粒子 */}
          {showParticles && <GoldenParticles />}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

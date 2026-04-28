interface Props {
  options: string[]
  onBuy: () => void
  onSkip: () => void
  onUpgrade: () => void
  onPayJail: () => void
}

export default function ActionBar({ options, onBuy, onSkip, onUpgrade, onPayJail }: Props) {
  if (options.length === 0) return null

  return (
    <div className="flex gap-3 animate-in slide-in-from-bottom-4">
      {options.includes('buy') && (
        <button
          className="bg-green-500 hover:bg-green-400 text-white font-bold px-6 py-3 rounded-xl shadow-lg transition"
          onClick={onBuy}
        >
          购买
        </button>
      )}
      {options.includes('skip') && (
        <button
          className="bg-gray-500 hover:bg-gray-400 text-white font-bold px-6 py-3 rounded-xl transition"
          onClick={onSkip}
        >
          跳过
        </button>
      )}
      {options.includes('upgrade') && (
        <button
          className="bg-amber-500 hover:bg-amber-400 text-white font-bold px-6 py-3 rounded-xl shadow-lg transition"
          onClick={onUpgrade}
        >
          升级
        </button>
      )}
      {options.includes('pay_jail') && (
        <button
          className="bg-red-500 hover:bg-red-400 text-white font-bold px-6 py-3 rounded-xl transition"
          onClick={onPayJail}
        >
          支付罚金 $500
        </button>
      )}
      {options.includes('flip_card') && (
        <span className="text-yellow-400 text-sm animate-pulse">点击卡片翻开...</span>
      )}
    </div>
  )
}

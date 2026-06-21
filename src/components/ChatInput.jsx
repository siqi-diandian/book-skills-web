import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function ChatInput({ selectedSkill, onSend, isLoading }) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef(null)

  // 选中技能时自动填充 placeholder
  const placeholder = selectedSkill
    ? `用《${selectedSkill.name}》的框架，描述你的问题或困惑...`
    : '👈 先从左侧选一本书，然后在这里描述你的问题'

  // 自动调整文本框高度
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px'
    }
  }, [message])

  const handleSend = () => {
    if (!message.trim() || !selectedSkill || isLoading) return
    onSend(message)
    setMessage('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* 选中的技能提示 */}
      <AnimatePresence>
        {selectedSkill && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mb-3 px-1"
          >
            <span className="text-lg">{selectedSkill.icon}</span>
            <span className="text-sm font-medium text-slate-600">
              当前技能：{selectedSkill.name}
            </span>
            <span className="text-xs text-slate-400">— {selectedSkill.author}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 输入区 */}
      <div className="flex-1 flex flex-col">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={!selectedSkill}
          rows={3}
          className="flex-1 w-full resize-none rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 placeholder-slate-400
                     focus:outline-none focus:ring-2 focus:ring-deep/20 focus:border-deep/30
                     disabled:bg-slate-50 disabled:cursor-not-allowed
                     transition-all duration-200"
        />

        {/* 发送按钮 */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSend}
          disabled={!selectedSkill || !message.trim() || isLoading}
          className="ripple-btn mt-3 w-full py-3 rounded-xl font-medium text-white text-sm
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all duration-300"
          style={{
            background: selectedSkill?.color
              ? `linear-gradient(135deg, ${selectedSkill.color}, ${selectedSkill.color}DD)`
              : '#94A3B8',
          }}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-pulse-soft">✨</span>
              思考中...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span>发送</span>
              <span className="text-xs">↵</span>
            </span>
          )}
        </motion.button>

        <p className="text-[10px] text-slate-400 mt-2 text-center">
          Enter 发送 · Shift+Enter 换行
        </p>
      </div>
    </div>
  )
}

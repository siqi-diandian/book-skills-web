import { motion, AnimatePresence } from 'framer-motion'

export default function ResultPanel({ result, selectedSkill, isLoading }) {
  return (
    <div className="h-full flex flex-col">
      {/* 标题 */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">📖</span>
        <h3 className="text-sm font-semibold text-slate-700">AI 分析与建议</h3>
        {selectedSkill && (
          <span
            className="text-[10px] px-2 py-0.5 rounded-full font-medium"
            style={{
              background: `${selectedSkill.color}15`,
              color: selectedSkill.color,
            }}
          >
            {selectedSkill.name}
          </span>
        )}
      </div>

      {/* 加载动画 */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center gap-4"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="text-4xl"
            >
              📚
            </motion.div>
            <p className="text-sm text-slate-400 typing-cursor">
              正在用「{selectedSkill?.name}」的框架分析...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 结果展示 */}
      <AnimatePresence>
        {result && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 overflow-y-auto"
          >
            {/* 金句引用块 */}
            <div className="quote-block rounded-r-xl p-4 mb-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
              {result}
            </div>

            {/* 灵感来源 */}
            {selectedSkill && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs"
                style={{ background: `${selectedSkill.color}08` }}
              >
                <span>✨ 灵感来源：</span>
                <span style={{ color: selectedSkill.color }} className="font-medium">
                  《{selectedSkill.name}》
                </span>
                <span className="text-slate-400">— {selectedSkill.author}</span>
              </motion.div>
            )}

            {/* 继续提问提示 */}
            <p className="text-[10px] text-slate-400 mt-4 text-center">
              可以继续追问，AI 会用同一个框架深入回答
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 空状态 */}
      {!result && !isLoading && (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <span className="text-4xl opacity-40">✨</span>
          <p className="text-sm text-slate-400">
            {selectedSkill
              ? `已选择《${selectedSkill.name}》，输入你的问题开始分析`
              : '选择一本书，描述你的困惑，AI 将用该书的框架为你分析'}
          </p>
        </div>
      )}
    </div>
  )
}

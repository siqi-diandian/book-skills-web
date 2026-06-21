import { motion } from 'framer-motion'

export default function SkillCard({ skill, isSelected, onClick }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`
        relative cursor-pointer rounded-2xl p-4 transition-all duration-300
        book-texture
        ${isSelected
          ? 'ring-2 shadow-lg scale-[1.03]'
          : 'shadow-sm hover:shadow-md'
        }
      `}
      style={{
        borderColor: isSelected ? skill.color : 'rgba(30,58,138,0.08)',
        ...(isSelected && {
          boxShadow: `0 8px 32px ${skill.color}20, 0 2px 8px ${skill.color}15`,
        }),
      }}
    >
      {/* 选中标记 */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs text-white"
          style={{ background: skill.color }}
        >
          ✓
        </motion.div>
      )}

      {/* 图标 + 书名 + 作者 */}
      <div className="flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">{skill.icon}</span>
        <div className="min-w-0">
          <h3
            className="text-sm font-semibold truncate"
            style={{
              color: isSelected ? skill.color : '#1E293B',
              fontFamily: isSelected ? "'Ma Shan Zheng', cursive" : 'Inter, sans-serif',
            }}
          >
            {skill.name}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 truncate">{skill.author}</p>
        </div>
      </div>

      {/* 分类标签 */}
      <span
        className="inline-block mt-2 px-2 py-0.5 text-[10px] rounded-full font-medium"
        style={{
          background: `${skill.color}12`,
          color: skill.color,
        }}
      >
        {skill.category}
      </span>
    </motion.div>
  )
}

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SkillCard from './components/SkillCard'
import ChatInput from './components/ChatInput'
import ResultPanel from './components/ResultPanel'
import skills, { categories } from './data/skills'

export default function App() {
  const [selectedSkill, setSelectedSkill] = useState(null)
  const [result, setResult] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [mobileShowSkills, setMobileShowSkills] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // 响应式检测
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const handleSend = useCallback(async (message) => {
    if (!selectedSkill) return
    setIsLoading(true)
    setResult('')

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skill: selectedSkill.id,
          prompt: selectedSkill.prompt,
          message,
        }),
      })

      if (!response.ok) throw new Error(`API error: ${response.status}`)

      const data = await response.json()
      setResult(data.content || data.reply || '未获取到回复')
    } catch (err) {
      setResult(`❌ 出错了：${err.message}\n\n请检查 API 配置或稍后重试。`)
    } finally {
      setIsLoading(false)
    }
  }, [selectedSkill])

  return (
    <div className="min-h-screen bg-page">
      {/* ======== 顶部导航 ======== */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <h1 className="text-lg font-bold text-deep tracking-tight">
              书籍 AI 技能中心
            </h1>
            <span className="hidden sm:inline text-xs text-slate-400 ml-2">
              16 本好书 × AI 技能
            </span>
          </div>

          {/* 移动端：技能列表切换按钮 */}
          <button
            onClick={() => setMobileShowSkills(!mobileShowSkills)}
            className="sm:hidden flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full bg-deep text-white"
          >
            {mobileShowSkills ? '✕ 关闭' : `📖 选书 (${skills.length})`}
          </button>
        </div>
      </header>

      {/* ======== 主体：三栏布局 ======== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col sm:flex-row gap-6 h-[calc(100vh-120px)]">

          {/* ---------- 左栏：技能列表 ---------- */}
          {/* 移动端：条件显示 */}
          <AnimatePresence>
            {(!isMobile || mobileShowSkills) && (
              <motion.aside
                initial={isMobile ? { height: 0, opacity: 0 } : false}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="sm:w-72 flex-shrink-0 sm:block"
              >
                <div className="h-full flex flex-col">
                  <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-1">
                    选择一本书籍技能
                  </h2>

                  {/* 分类 */}
                  <div className="flex flex-wrap gap-1.5 mb-4 px-1">
                    <button
                      onClick={() => setSelectedSkill(null)}
                      className={`px-2.5 py-1 text-[10px] rounded-full font-medium transition-all
                        ${!selectedSkill
                          ? 'bg-deep text-white'
                          : 'bg-white text-slate-500 hover:bg-slate-100'
                        }`}
                    >
                      全部
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        className="px-2.5 py-1 text-[10px] rounded-full font-medium bg-white text-slate-500 hover:bg-slate-100 transition-all"
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* 卡片列表 */}
                  <div className="flex-1 overflow-y-auto space-y-2 pr-1 pb-4">
                    {skills.map((skill) => (
                      <SkillCard
                        key={skill.id}
                        skill={skill}
                        isSelected={selectedSkill?.id === skill.id}
                        onClick={() => {
                          setSelectedSkill(skill)
                          setResult('')
                          if (isMobile) setMobileShowSkills(false)
                        }}
                      />
                    ))}
                  </div>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* ---------- 中栏：输入区 ---------- */}
          <motion.section
            layout
            className="flex-1 min-w-0 bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-col"
          >
            <ChatInput
              selectedSkill={selectedSkill}
              onSend={handleSend}
              isLoading={isLoading}
            />
          </motion.section>

          {/* ---------- 右栏：结果区 ---------- */}
          <motion.section
            layout
            className="sm:w-80 lg:w-96 flex-shrink-0 bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex flex-col"
          >
            <ResultPanel
              result={result}
              selectedSkill={selectedSkill}
              isLoading={isLoading}
            />
          </motion.section>
        </div>
      </main>

      {/* ======== 底部 ======== */}
      <footer className="border-t border-slate-100 bg-white/50 mt-8">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-400">
            📖 用知识赋能成长 — 16 本好书提炼的 AI 技能
          </p>
          <p className="text-[10px] text-slate-300">
            Powered by DeepSeek · Built with React + Tailwind
          </p>
        </div>
      </footer>
    </div>
  )
}

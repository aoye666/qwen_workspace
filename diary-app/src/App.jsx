import { useState, useEffect } from 'react'

function App() {
  const [diaries, setDiaries] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDiary, setEditingDiary] = useState(null)
  const [formData, setFormData] = useState({ title: '', content: '' })
  
  // 从 localStorage 加载日记
  useEffect(() => {
    const savedDiaries = localStorage.getItem('diaries')
    if (savedDiaries) {
      setDiaries(JSON.parse(savedDiaries))
    }
  }, [])
  
  // 保存日记到 localStorage
  useEffect(() => {
    localStorage.setItem('diaries', JSON.stringify(diaries))
  }, [diaries])
  
  // 获取星期几的色带颜色
  const getDayColor = (dateString) => {
    const date = new Date(dateString)
    const day = date.getDay()
    const colors = {
      0: 'var(--day-0)',
      1: 'var(--day-1)',
      2: 'var(--day-2)',
      3: 'var(--day-3)',
      4: 'var(--day-4)',
      5: 'var(--day-5)',
      6: 'var(--day-6)'
    }
    return colors[day]
  }
  
  // 打开新增日记模态框
  const handleAddDiary = () => {
    setEditingDiary(null)
    setFormData({ title: '', content: '' })
    setIsModalOpen(true)
  }
  
  // 打开编辑日记模态框
  const handleEditDiary = (diary) => {
    setEditingDiary(diary)
    setFormData({ title: diary.title, content: diary.content })
    setIsModalOpen(true)
  }
  
  // 删除日记
  const handleDeleteDiary = (id) => {
    if (window.confirm('确定要删除这篇日记吗？')) {
      setDiaries(diaries.filter(d => d.id !== id))
    }
  }
  
  // 保存日记（新增或编辑）
  const handleSaveDiary = () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      alert('请填写标题和内容')
      return
    }

    if (editingDiary) {
      // 编辑模式
      setDiaries(diaries.map(d => 
        d.id === editingDiary.id 
          ? { ...d, title: formData.title, content: formData.content, updatedAt: new Date().toISOString() }
          : d
      ))
    } else {
      // 新增模式
      const newDiary = {
        id: Date.now(),
        title: formData.title,
        content: formData.content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      setDiaries([newDiary, ...diaries])
    }

    setIsModalOpen(false)
    setFormData({ title: '', content: '' })
    setEditingDiary(null)
  }
  
  // 取消操作
  const handleCancel = () => {
    setIsModalOpen(false)
    setFormData({ title: '', content: '' })
    setEditingDiary(null)
  }
  
  // 格式化日期 - 使用等宽字体友好的格式
  const formatTimestamp = (dateString) => {
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}  ${hours}:${minutes}`
  }
  
  // 星期名称
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  
  const getWeekDay = (dateString) => {
    const date = new Date(dateString)
    return weekDays[date.getDay()]
  }

  return (
    <>
      {/* 顶部导航 */}
      <header className="app-header">
        <h1 className="app-title">Daily<span>.</span></h1>
        <button className="btn-primary" onClick={handleAddDiary}>
          写日记
        </button>
      </header>

      {/* 日记列表 */}
      <div className="diary-list">
        {diaries.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📖</div>
            <h2 className="empty-state-title">还没有日记</h2>
            <p className="empty-state-text">点击右上角"写日记"开始记录生活</p>
          </div>
        ) : (
          diaries.map(diary => (
            <article 
              key={diary.id} 
              className="diary-card"
              style={{ '--day-color': getDayColor(diary.createdAt) }}
            >
              <div className="diary-card-inner">
                <div className="diary-timestamp">
                  {formatTimestamp(diary.createdAt)} · {getWeekDay(diary.createdAt)}
                </div>
                <h2 className="diary-card-title">{diary.title}</h2>
                <p className="diary-card-content">{diary.content}</p>
                <div className="diary-actions">
                  <button 
                    className="btn-text btn-edit" 
                    onClick={() => handleEditDiary(diary)}
                  >
                    编辑
                  </button>
                  <button 
                    className="btn-text btn-delete" 
                    onClick={() => handleDeleteDiary(diary.id)}
                  >
                    删除
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* 编辑/新增模态框 */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCancel}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-content">
              <h2 className="modal-title">
                {editingDiary ? '编辑日记' : '写日记'}
              </h2>
              
              <div className="form-group">
                <label className="form-label">标题</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="给今天的日记起个标题"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">内容</label>
                <textarea
                  className="form-textarea"
                  placeholder="今天发生了什么..."
                  value={formData.content}
                  onChange={e => setFormData({ ...formData, content: e.target.value })}
                />
              </div>

              <div className="modal-actions">
                <button className="btn-secondary" onClick={handleCancel}>
                  取消
                </button>
                <button className="btn-save" onClick={handleSaveDiary}>
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default App

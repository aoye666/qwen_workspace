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

  // 格式化日期
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="app-container">
      {/* 顶部应用栏 */}
      <div className="app-bar">
        <h1>📔 我的日记本</h1>
        <button className="add-btn" onClick={handleAddDiary}>
          ✨ 写日记
        </button>
      </div>

      {/* 日记列表 */}
      <div className="diary-list">
        {diaries.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <p>还没有日记，点击"写日记"开始记录生活吧！</p>
          </div>
        ) : (
          diaries.map(diary => (
            <div key={diary.id} className="diary-card">
              <div className="diary-card-header">
                <span className="diary-date">{formatDate(diary.createdAt)}</span>
              </div>
              <h3 className="diary-title">{diary.title}</h3>
              <p className="diary-content">{diary.content}</p>
              <div className="card-actions">
                <button 
                  className="edit-btn" 
                  onClick={() => handleEditDiary(diary)}
                >
                  ✏️ 编辑
                </button>
                <button 
                  className="delete-btn" 
                  onClick={() => handleDeleteDiary(diary.id)}
                >
                  🗑️ 删除
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 编辑/新增模态框 */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCancel}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{editingDiary ? '✏️ 编辑日记' : '✨ 写日记'}</h2>
            
            <div className="form-group">
              <label>标题</label>
              <input
                type="text"
                placeholder="给今天的日记起个标题..."
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>内容</label>
              <textarea
                placeholder="今天发生了什么有趣的事情呢？..."
                value={formData.content}
                onChange={e => setFormData({ ...formData, content: e.target.value })}
              />
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={handleCancel}>
                取消
              </button>
              <button className="save-btn" onClick={handleSaveDiary}>
                💾 保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

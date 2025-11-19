import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import EditorWrapper from '../components/EditorWrapper';
import { booksApi, aiApi } from '../services/api';
import { clearToken } from '../services/auth';
import { FiSave, FiList, FiLogOut, FiZap, FiLoader } from 'react-icons/fi';

export default function EditorPage() {
  const editorInstanceRef = useRef(null);
  const editorRef = useRef(null);
  const [title, setTitle] = useState('Sách mới');
  const [aiResult, setAiResult] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentBookId, setCurrentBookId] = useState(null);
  const [bookData, setBookData] = useState(null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [useFullContext, setUseFullContext] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const bookId = searchParams.get('bookId');
    if (bookId) {
      loadBook(bookId);
    }
  }, [searchParams]);

  async function loadBook(id) {
    try {
      const resp = await booksApi.get(id);
      setTitle(resp.data.title);
      setCurrentBookId(resp.data._id);
      setBookData(resp.data.content);
    } catch (err) {
      console.error(err);
      alert('Không thể tải sách');
    }
  }

  async function saveBook() {
    setSaving(true);
    try {
      const data = await editorRef.current.save();
      if (!data || !data.blocks || data.blocks.length === 0) {
        alert('Vui lòng nhập nội dung sách');
        setSaving(false);
        return;
      }
      
      if (currentBookId) {
        await booksApi.update(currentBookId, { title, content: data });
        alert('Đã cập nhật sách');
      } else {
        const resp = await booksApi.create({ title, content: data });
        setCurrentBookId(resp.data._id);
        alert('Đã lưu sách mới');
      }
    } catch (err) {
      console.error(err);
      alert('Lưu thất bại: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  }

  async function useAi(endpoint) {
    let text = aiPrompt.trim();
    
    // Nếu chọn "Sử dụng nội dung đang viết", lấy toàn bộ text từ editor
    if (useFullContext && editorRef.current) {
      try {
        const editorData = await editorRef.current.save();
        const fullText = editorData.blocks
          .filter(block => block.type === 'paragraph' || block.type === 'header')
          .map(block => block.data.text || '')
          .join('\n\n');
        
        if (fullText.trim()) {
          text = aiPrompt ? `${fullText}\n\n---\n\n${aiPrompt}` : fullText;
        }
      } catch (err) {
        console.error('Cannot read editor content:', err);
      }
    }

    if (!text) {
      alert('Vui lòng nhập nội dung hoặc bật "Sử dụng nội dung đang viết"');
      return;
    }

    setAiLoading(true);
    setAiResult('Đang xử lý...');
    
    try {
      const resp = await aiApi[endpoint]({ text });
      setAiResult(resp.data.result || resp.data);
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.detail || err.response?.data?.message || 'Không thể gọi AI';
      setAiResult(`❌ Lỗi: ${errorMsg}\n\nKiểm tra:\n- OPENROUTER_API_KEY trong backend/.env\n- Backend đang chạy\n- Tài khoản OpenRouter có credit`);
    } finally {
      setAiLoading(false);
    }
  }

  function logout() {
    clearToken();
    navigate('/login');
  }

  async function insertBlock(type, data = {}) {
    if (!editorInstanceRef.current) {
      alert('Editor chưa sẵn sàng');
      return;
    }

    try {
      const currentBlockIndex = editorInstanceRef.current.blocks.getCurrentBlockIndex();
      const insertIndex = currentBlockIndex >= 0 ? currentBlockIndex + 1 : editorInstanceRef.current.blocks.getBlocksCount();
      
      await editorInstanceRef.current.blocks.insert(type, data, {}, insertIndex, true);
      
      // Focus vào block mới
      setTimeout(() => {
        editorInstanceRef.current.caret.setToBlock(insertIndex);
      }, 100);
    } catch (err) {
      console.error('Insert block error:', err);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-1">
              <h1 className="text-xl font-bold text-indigo-600">AIbook</h1>
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="flex-1 max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                placeholder="Tiêu đề sách..."
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={saveBook}
                disabled={saving}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition disabled:opacity-50"
              >
                <FiSave />
                {saving ? 'Đang lưu...' : 'Lưu sách'}
              </button>
              <button
                onClick={() => navigate('/books')}
                className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition"
              >
                <FiList />
                Lịch sử
              </button>
              <button
                onClick={logout}
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition"
              >
                <FiLogOut />
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Custom Toolbar bên trái */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border p-4 sticky top-24">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">📝 Công cụ soạn thảo</h3>
              <div className="space-y-2">
                <button
                  onClick={() => insertBlock('paragraph')}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span>📄</span> Đoạn văn
                </button>
                <button
                  onClick={() => insertBlock('header', { level: 2 })}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span className="font-bold">H</span> Tiêu đề
                </button>
                <button
                  onClick={() => insertBlock('list', { style: 'unordered' })}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span>•</span> Danh sách
                </button>
                <button
                  onClick={() => insertBlock('list', { style: 'ordered' })}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span>1.</span> Danh sách số
                </button>
                <button
                  onClick={() => insertBlock('quote')}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span>"</span> Trích dẫn
                </button>
                <button
                  onClick={() => insertBlock('image')}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span>🖼️</span> Hình ảnh
                </button>
                <button
                  onClick={() => insertBlock('table')}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span>⊞</span> Bảng
                </button>
                <button
                  onClick={() => insertBlock('code')}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span>&lt;/&gt;</span> Code
                </button>
                <button
                  onClick={() => insertBlock('warning')}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span>⚠️</span> Cảnh báo
                </button>
                <button
                  onClick={() => insertBlock('delimiter')}
                  className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded-lg text-sm transition flex items-center gap-2"
                >
                  <span>***</span> Phân cách
                </button>
              </div>
            </div>
          </div>

          {/* Editor area */}
          <div className="flex-1">
            <EditorWrapper 
              ref={editorRef} 
              data={bookData}
              onReady={(instance) => {
                editorInstanceRef.current = instance;
              }}
            />
          </div>

          {/* AI Sidebar */}
          <div className="w-80 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center gap-2 mb-4">
                <FiZap className="text-indigo-600 text-xl" />
                <h3 className="text-lg font-semibold text-gray-900">AI Tools</h3>
              </div>

              {/* AI Prompt Input */}
              <div className="mb-4 space-y-3">
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Nhập yêu cầu của bạn cho AI..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm resize-none"
                  rows={3}
                />
                
                <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useFullContext}
                    onChange={(e) => setUseFullContext(e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Sử dụng nội dung đang viết làm ngữ cảnh</span>
                </label>
              </div>
              
              <div className="space-y-2">
                <button
                  onClick={() => useAi('suggestPlot')}
                  disabled={aiLoading}
                  className="w-full text-left px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 rounded-lg transition border border-purple-200 text-gray-700 font-medium disabled:opacity-50"
                >
                  🎭 Gợi ý cốt truyện
                </button>
                <button
                  onClick={() => useAi('suggestCharacters')}
                  disabled={aiLoading}
                  className="w-full text-left px-4 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 rounded-lg transition border border-blue-200 text-gray-700 font-medium disabled:opacity-50"
                >
                  👤 Gợi ý nhân vật
                </button>
                <button
                  onClick={() => useAi('suggestLocations')}
                  disabled={aiLoading}
                  className="w-full text-left px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 rounded-lg transition border border-green-200 text-gray-700 font-medium disabled:opacity-50"
                >
                  🗺️ Gợi ý địa danh
                </button>
                <button
                  onClick={() => useAi('expandText')}
                  disabled={aiLoading}
                  className="w-full text-left px-4 py-3 bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 rounded-lg transition border border-orange-200 text-gray-700 font-medium disabled:opacity-50"
                >
                  📝 Viết dài thêm
                </button>
                <button
                  onClick={() => useAi('summarizeText')}
                  disabled={aiLoading}
                  className="w-full text-left px-4 py-3 bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 rounded-lg transition border border-indigo-200 text-gray-700 font-medium disabled:opacity-50"
                >
                  ✂️ Rút gọn / tóm tắt
                </button>
              </div>

              <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                <p>💡 <strong>Mẹo:</strong></p>
                <ul className="mt-2 space-y-1 text-xs">
                  <li>• Nhập mô tả ngắn về ý tưởng</li>
                  <li>• Hoặc bật checkbox để AI đọc toàn bộ nội dung</li>
                  <li>• Kết hợp cả hai để AI hiểu rõ hơn</li>
                </ul>
              </div>
            </div>

            {/* AI Result */}
            {aiResult && (
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">Kết quả AI</h4>
                  {aiLoading && <FiLoader className="animate-spin text-indigo-600" />}
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap max-h-96 overflow-y-auto">
                  {aiResult}
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(aiResult)}
                  className="mt-3 w-full bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition text-sm"
                >
                  📋 Copy kết quả
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

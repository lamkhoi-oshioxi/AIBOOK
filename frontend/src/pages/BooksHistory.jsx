import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { booksApi } from '../services/api';
import { clearToken } from '../services/auth';
import { FiPlus, FiEdit2, FiClock, FiLogOut, FiBook } from 'react-icons/fi';

export default function BooksHistory() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadBooks();
  }, []);

  async function loadBooks() {
    try {
      const resp = await booksApi.list();
      setBooks(resp.data);
    } catch (err) {
      console.error(err);
      alert('Không thể tải danh sách sách');
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    clearToken();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FiBook className="text-indigo-600 text-2xl" />
              <h1 className="text-2xl font-bold text-gray-900">Lịch sử sách</h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/editor')}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
              >
                <FiPlus />
                Tạo sách mới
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

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Đang tải...</p>
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-200 rounded-full mb-4">
              <FiBook className="text-gray-400 text-4xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Chưa có sách nào</h3>
            <p className="text-gray-600 mb-6">Bắt đầu viết sách đầu tiên của bạn</p>
            <button
              onClick={() => navigate('/editor')}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg transition"
            >
              <FiPlus />
              Tạo sách mới
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map(book => (
              <div
                key={book._id}
                className="bg-white rounded-xl shadow-sm border hover:shadow-md transition cursor-pointer"
                onClick={() => navigate(`/editor?bookId=${book._id}`)}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                      {book.title}
                    </h3>
                    <FiEdit2 className="text-gray-400 flex-shrink-0 ml-2" />
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <FiClock className="text-gray-400" />
                    <span>{new Date(book.createdAt).toLocaleDateString('vi-VN')}</span>
                  </div>

                  {book.updatedAt !== book.createdAt && (
                    <div className="text-xs text-gray-500">
                      Cập nhật: {new Date(book.updatedAt).toLocaleDateString('vi-VN')}
                    </div>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/editor?bookId=${book._id}`);
                    }}
                    className="mt-4 w-full flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-4 py-2 rounded-lg transition"
                  >
                    <FiEdit2 />
                    Chỉnh sửa
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

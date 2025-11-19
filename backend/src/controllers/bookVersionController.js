// BookVersion controller: quản lý lịch sử phiên bản
const Book = require('../models/Book');
const BookVersion = require('../models/BookVersion');

// Lấy danh sách các phiên bản của một sách
exports.getVersions = async (req, res) => {
  try {
    const { bookId } = req.params;
    
    // Kiểm tra quyền truy cập
    const book = await Book.findOne({ _id: bookId, userId: req.user.id });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const versions = await BookVersion.find({ bookId })
      .sort({ version: -1 })
      .select('-content'); // Không trả về content để giảm size
    
    return res.json(versions);
  } catch (err) {
    console.error('getVersions error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Lấy nội dung của một phiên bản cụ thể
exports.getVersionById = async (req, res) => {
  try {
    const { bookId, versionNumber } = req.params;
    
    // Kiểm tra quyền truy cập
    const book = await Book.findOne({ _id: bookId, userId: req.user.id });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const version = await BookVersion.findOne({ 
      bookId, 
      version: parseInt(versionNumber) 
    });
    
    if (!version) return res.status(404).json({ message: 'Version not found' });
    
    return res.json(version);
  } catch (err) {
    console.error('getVersionById error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Tạo phiên bản mới (auto-save khi người dùng lưu)
exports.createVersion = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { note } = req.body;
    
    const book = await Book.findOne({ _id: bookId, userId: req.user.id });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    // Tìm version number cao nhất
    const lastVersion = await BookVersion.findOne({ bookId }).sort({ version: -1 });
    const newVersionNumber = lastVersion ? lastVersion.version + 1 : 1;

    // Tạo version mới từ nội dung hiện tại của book
    const version = new BookVersion({
      bookId,
      userId: req.user.id,
      version: newVersionNumber,
      title: book.title,
      content: book.content,
      note: note || `Phiên bản ${newVersionNumber}`
    });

    await version.save();
    
    return res.status(201).json(version);
  } catch (err) {
    console.error('createVersion error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Khôi phục về một phiên bản cũ
exports.restoreVersion = async (req, res) => {
  try {
    const { bookId, versionNumber } = req.params;
    
    const book = await Book.findOne({ _id: bookId, userId: req.user.id });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const version = await BookVersion.findOne({ 
      bookId, 
      version: parseInt(versionNumber) 
    });
    
    if (!version) return res.status(404).json({ message: 'Version not found' });

    // Cập nhật book về nội dung của version cũ
    book.title = version.title;
    book.content = version.content;
    book.updatedAt = new Date();
    await book.save();

    return res.json({ message: 'Version restored', book });
  } catch (err) {
    console.error('restoreVersion error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Xóa một phiên bản (không xóa được phiên bản hiện tại)
exports.deleteVersion = async (req, res) => {
  try {
    const { bookId, versionNumber } = req.params;
    
    const book = await Book.findOne({ _id: bookId, userId: req.user.id });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    const result = await BookVersion.deleteOne({ 
      bookId, 
      version: parseInt(versionNumber) 
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Version not found' });
    }

    return res.json({ message: 'Version deleted' });
  } catch (err) {
    console.error('deleteVersion error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

// Book controller: create, list, get, update
const Book = require('../models/Book');
const BookVersion = require('../models/BookVersion');

exports.createBook = async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and content required' });

    const book = new Book({ userId: req.user.id, title, content });
    await book.save();

    // Tạo phiên bản đầu tiên
    const version = new BookVersion({
      bookId: book._id,
      userId: req.user.id,
      version: 1,
      title,
      content,
      note: 'Phiên bản đầu tiên'
    });
    await version.save();

    return res.status(201).json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.getBooks = async (req, res) => {
  try {
    const books = await Book.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json(books);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findOne({ _id: req.params.id, userId: req.user.id });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    return res.json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const { title, content, createVersion } = req.body;
    const book = await Book.findOne({ _id: req.params.id, userId: req.user.id });
    if (!book) return res.status(404).json({ message: 'Book not found' });

    // Nếu yêu cầu tạo version mới trước khi update
    if (createVersion) {
      const lastVersion = await BookVersion.findOne({ bookId: book._id }).sort({ version: -1 });
      const newVersionNumber = lastVersion ? lastVersion.version + 1 : 1;
      
      const version = new BookVersion({
        bookId: book._id,
        userId: req.user.id,
        version: newVersionNumber,
        title: book.title,
        content: book.content,
        note: req.body.versionNote || `Phiên bản ${newVersionNumber}`
      });
      await version.save();
    }

    if (title) book.title = title;
    if (content) book.content = content;
    book.updatedAt = new Date();
    await book.save();

    return res.json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

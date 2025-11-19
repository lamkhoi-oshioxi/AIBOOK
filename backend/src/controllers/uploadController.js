// Upload controller: xử lý upload ảnh
const path = require('path');
const fs = require('fs');

// Tạo thư mục uploads nếu chưa có
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: 0, message: 'No file uploaded' });
    }

    // Trả về URL theo format Editor.js Image tool yêu cầu
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    
    return res.json({
      success: 1,
      file: {
        url: fileUrl,
        name: req.file.originalname,
        size: req.file.size
      }
    });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ 
      success: 0, 
      message: 'Upload failed' 
    });
  }
};

exports.uploadImageByUrl = async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ success: 0, message: 'URL required' });
    }

    // Trả về URL trực tiếp (Editor.js sẽ hiển thị ảnh từ URL)
    return res.json({
      success: 1,
      file: {
        url: url
      }
    });
  } catch (err) {
    console.error('Upload by URL error:', err);
    return res.status(500).json({ 
      success: 0, 
      message: 'Upload failed' 
    });
  }
};

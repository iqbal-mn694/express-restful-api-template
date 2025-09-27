const multer = require('multer');

// store in memory
const storage = multer.memoryStorage();

// image validation
const imageFilter = (req, file, cb) => {
  if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png' || file.mimetype === 'image/webp') {
    cb(null, true);
  } else {
    cb(new Error('Format gambar tidak valid! Hanya .jpg, .png, dan .webp yang diizinkan.'), false);
  }
};

// upload configuration
const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: imageFilter
});

exports.imageUpload = upload;

exports.imageBufferToBase64 = (buffer, mimetype) => {
  return `data:${mimetype};base64,${buffer.toString('base64')}`
}


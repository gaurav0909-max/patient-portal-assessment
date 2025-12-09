const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../database/db');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    // Generate unique filename with timestamp
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

// File filter - only allow PDFs
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// POST /documents/upload - Upload a PDF file
router.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const { filename, path: filepath, size } = req.file;

  // Insert file metadata into database
  const sql = `INSERT INTO documents (filename, filepath, filesize) VALUES (?, ?, ?)`;

  db.run(sql, [filename, filepath, size], function(err) {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to save file metadata' });
    }

    res.status(201).json({
      id: this.lastID,
      filename: filename,
      size: size,
      created_at: new Date().toISOString()
    });
  });
});

// GET /documents - List all documents
router.get('/', (req, res) => {
  const sql = `SELECT * FROM documents ORDER BY created_at DESC`;

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Failed to fetch documents' });
    }

    res.json(rows);
  });
});

// GET /documents/:id - Download a specific file
router.get('/:id', (req, res) => {
  const { id } = req.params;

  const sql = `SELECT * FROM documents WHERE id = ?`;

  db.get(sql, [id], (err, doc) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Check if file exists
    if (!fs.existsSync(doc.filepath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }

    // Send file for download
    res.download(doc.filepath, doc.filename, (err) => {
      if (err) {
        console.error('Download error:', err);
        res.status(500).json({ error: 'Failed to download file' });
      }
    });
  });
});

// DELETE /documents/:id - Delete a document
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  // First, get the file path from database
  const selectSQL = `SELECT * FROM documents WHERE id = ?`;

  db.get(selectSQL, [id], (err, doc) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Database error' });
    }

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Delete file from filesystem
    if (fs.existsSync(doc.filepath)) {
      fs.unlinkSync(doc.filepath);
    }

    // Delete metadata from database
    const deleteSQL = `DELETE FROM documents WHERE id = ?`;

    db.run(deleteSQL, [id], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to delete document' });
      }

      res.json({ message: 'Document deleted successfully' });
    });
  });
});

module.exports = router;

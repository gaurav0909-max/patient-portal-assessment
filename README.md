# Patient Portal - Medical Document Management System

A full-stack web application for managing medical documents (PDF files). Patients can upload, view, download, and delete their medical documents through a clean web interface.

## Tech Stack

- **Frontend:** React 18 + Axios
- **Backend:** Node.js + Express + Multer
- **Database:** SQLite3
- **File Storage:** Local filesystem (`uploads/` folder)

## Features

- ✅ Upload PDF files (max 10MB)
- ✅ View list of all uploaded documents
- ✅ Download documents
- ✅ Delete documents
- ✅ File validation (PDF only)
- ✅ Responsive UI

## Project Structure

```
patient-portal-assessment/
├── backend/
│   ├── database/
│   │   ├── db.js              # SQLite database setup
│   │   └── documents.sqlite   # Database file (auto-created)
│   ├── routes/
│   │   └── documents.js       # API route handlers
│   ├── uploads/               # PDF file storage (auto-created)
│   ├── server.js              # Express server
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.jsx      # File upload component
│   │   │   └── DocumentList.jsx    # Document list component
│   │   ├── services/
│   │   │   └── api.js              # API service layer
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.js
│   └── package.json
│
├── design.md                  # Design document (architecture, API spec, etc.)
└── README.md                  # This file
```

## Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## Setup Instructions

### 1. Clone or Download the Project

```bash
cd D:\Projects\patient-portal-assessment
```

### 2. Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Start the server
npm start
```

The backend server will start on **http://localhost:5000**

You should see:
```
Connected to SQLite database
Documents table ready
Server is running on port 5000
```

### 3. Frontend Setup

Open a **new terminal** window and run:

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start the React app
npm start
```

The frontend will automatically open in your browser at **http://localhost:3000**

## Usage

1. **Upload a PDF:**
   - Click "Choose File" and select a PDF
   - Maximum file size: 10MB
   - Click "Upload PDF" button

2. **View Documents:**
   - All uploaded documents appear in a table
   - Shows filename, size, and upload date

3. **Download a Document:**
   - Click the "Download" button next to any document

4. **Delete a Document:**
   - Click the "Delete" button
   - Confirm the deletion

## API Documentation

Base URL: `http://localhost:5000`

### 1. Upload Document

**Endpoint:** `POST /documents/upload`

**Description:** Upload a PDF file

**Request:**
```bash
curl -X POST http://localhost:5000/documents/upload \
  -F "file=@path/to/your/file.pdf"
```

**Response (Success):**
```json
{
  "id": 1,
  "filename": "1699123456789-prescription.pdf",
  "size": 245680,
  "created_at": "2024-11-05T10:30:45.123Z"
}
```

**Response (Error):**
```json
{
  "error": "Only PDF files are allowed"
}
```

---

### 2. List All Documents

**Endpoint:** `GET /documents`

**Description:** Get list of all uploaded documents

**Request:**
```bash
curl http://localhost:5000/documents
```

**Response:**
```json
[
  {
    "id": 1,
    "filename": "1699123456789-prescription.pdf",
    "filepath": "uploads/1699123456789-prescription.pdf",
    "filesize": 245680,
    "created_at": "2024-11-05T10:30:45.000Z"
  },
  {
    "id": 2,
    "filename": "1699123567890-blood-test.pdf",
    "filepath": "uploads/1699123567890-blood-test.pdf",
    "filesize": 512340,
    "created_at": "2024-11-05T11:15:22.000Z"
  }
]
```

---

### 3. Download Document

**Endpoint:** `GET /documents/:id`

**Description:** Download a specific document by ID

**Request:**
```bash
curl -O http://localhost:5000/documents/1
```

**Response:**
- PDF file download
- Content-Type: application/pdf

---

### 4. Delete Document

**Endpoint:** `DELETE /documents/:id`

**Description:** Delete a specific document

**Request:**
```bash
curl -X DELETE http://localhost:5000/documents/1
```

**Response (Success):**
```json
{
  "message": "Document deleted successfully"
}
```

**Response (Error):**
```json
{
  "error": "Document not found"
}
```

## Testing the Application

### Test File Upload:
1. Start both backend and frontend servers
2. Open http://localhost:3000
3. Select a PDF file (max 10MB)
4. Click "Upload PDF"
5. Check that file appears in the list

### Test File Validation:
1. Try uploading a non-PDF file (should show error)
2. Try uploading a file larger than 10MB (should fail)

### Test Download:
1. Click "Download" on any document
2. Verify the file downloads correctly

### Test Delete:
1. Click "Delete" on a document
2. Confirm deletion
3. Verify document is removed from list
4. Check that file is deleted from `backend/uploads/` folder

## Troubleshooting

### Backend won't start:
- Make sure port 5000 is not already in use
- Check that all dependencies are installed (`npm install`)
- Delete `node_modules` and `package-lock.json`, then reinstall

### Frontend won't start:
- Make sure port 3000 is not already in use
- Clear browser cache
- Try `npm install` again

### File upload fails:
- Check that backend server is running
- Verify file is a PDF
- Check file size (must be under 10MB)
- Check browser console for errors

### CORS errors:
- Make sure backend has CORS enabled (already configured)
- Backend must be running on port 5000
- Frontend must be on port 3000

## Future Improvements

If this were going to production, I would add:
- User authentication and authorization
- Cloud storage (AWS S3) instead of local storage
- PostgreSQL instead of SQLite
- File encryption
- Virus scanning for uploaded files
- Pagination for document list
- Search and filter functionality
- File preview capability
- Better error handling and logging
- Rate limiting
- HTTPS

## Database Schema

Table: `documents`

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key (auto-increment) |
| filename | TEXT | Name of the uploaded file |
| filepath | TEXT | Path where file is stored |
| filesize | INTEGER | Size in bytes |
| created_at | DATETIME | Timestamp (auto-generated) |

## License

This project is created for assessment purposes.

## Author

Full Stack Developer Assessment - INI8 LABS

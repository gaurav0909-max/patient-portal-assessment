# Design Document - Patient Portal

## 1. Tech Stack Choices

### Q1. What frontend framework did you use and why?

I chose **React** for the frontend. Honestly, it's the most popular choice right now and for good reason. React makes it really easy to break things into reusable components, which is perfect for this kind of project where I have separate pieces like the file upload form and the documents list. Plus, the component-based architecture makes it simple to manage state updates - when a file is uploaded, I can just refresh the document list without reloading the whole page.

I also considered Vue, but React has way more resources and tutorials available, which helps when you get stuck on something. The hooks (useState, useEffect) make handling state and side effects pretty straightforward too.

### Q2. What backend framework did you choose and why?

I went with **Node.js + Express** for the backend. Express is super lightweight and doesn't have a ton of boilerplate, so I could get the API up and running quickly. Since this is a pretty straightforward CRUD application, I didn't need anything heavy like Django or Rails.

The main reason was also **Multer** - it's basically the standard way to handle file uploads in Express, and it works really well. It handles all the multipart form data stuff automatically, lets you set file size limits, and validates file types. I didn't want to reinvent the wheel for file uploads.

Another practical reason: Node.js means I'm using JavaScript on both frontend and backend, which is just easier to context-switch between.

### Q3. What database did you choose and why?

I chose **SQLite** for this project. The main reasons:

1. **Zero configuration** - It's just a file, no need to install MySQL or PostgreSQL and set up users/passwords/connections
2. **Perfect for local development** - The requirement says "run locally", so SQLite is ideal
3. **Single user scenario** - The assignment says "no need to implement user login", so I don't need the power of PostgreSQL
4. **Lightweight** - For storing just metadata (filename, size, date), SQLite is more than enough

The trade-off is that SQLite isn't great for concurrent writes, but since this is a single-user app running locally, that's not a concern.

### Q4. If you were to support 1,000 users, what changes would you consider?

Here's what I'd need to change:

**1. Database:**
- Switch from SQLite to **PostgreSQL** (better for concurrent connections)
- Add proper indexing on frequently queried fields
- Set up connection pooling to handle multiple simultaneous requests

**2. File Storage:**
- Move from local storage to **cloud storage** (AWS S3 or similar)
- Local storage doesn't scale and you'd run out of disk space fast
- S3 gives you basically unlimited storage and handles downloads directly

**3. Authentication & Authorization:**
- Add user authentication (JWT or session-based)
- Each user should only see their own documents
- Add a `user_id` column to the documents table

**4. API Improvements:**
- Add **pagination** to the GET /documents endpoint (can't return 10,000 documents at once)
- Implement rate limiting to prevent abuse
- Add proper logging and monitoring

**5. Frontend:**
- Add loading indicators and better error handling
- Implement infinite scroll or pagination for document list
- Add user profile/logout functionality

**6. Infrastructure:**
- Use a proper server (not localhost)
- Add HTTPS for secure file transfers
- Set up CDN for faster file downloads
- Implement caching (Redis) for frequently accessed data

## 2. Architecture Overview

Here's how the different pieces connect:

```
┌─────────────────┐
│   User (Browser)│
└────────┬────────┘
         │
         │ HTTP Requests
         │ (React UI)
         ▼
┌─────────────────┐
│    Frontend     │
│   (React App)   │
│   Port: 3000    │
└────────┬────────┘
         │
         │ Axios HTTP Calls
         │ (POST, GET, DELETE)
         ▼
┌─────────────────┐
│     Backend     │
│ (Express API)   │
│   Port: 5000    │
└────┬────────┬───┘
     │        │
     │        │ Read/Write Files
     │        ▼
     │   ┌─────────────┐
     │   │  uploads/   │
     │   │   Folder    │
     │   │ (PDF Files) │
     │   └─────────────┘
     │
     │ SQL Queries
     ▼
┌─────────────────┐
│  SQLite DB      │
│ (Metadata)      │
│ - id            │
│ - filename      │
│ - filepath      │
│ - filesize      │
│ - created_at    │
└─────────────────┘
```

**Flow Summary:**
1. User interacts with React frontend (port 3000)
2. Frontend makes API calls to Express backend (port 5000)
3. Backend stores actual PDF files in `uploads/` folder
4. Backend stores metadata (filename, size, date) in SQLite database
5. When downloading, backend retrieves file from uploads/ and sends to frontend

## 3. API Specification

### POST /documents/upload
**Description:** Upload a PDF file to the server

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: Form data with file field

```
POST http://localhost:5000/documents/upload
Content-Type: multipart/form-data

file: [PDF file]
```

**Response (Success - 201):**
```json
{
  "id": 1,
  "filename": "1699123456789-prescription.pdf",
  "size": 245680,
  "created_at": "2024-11-05T10:30:45.123Z"
}
```

**Response (Error - 400):**
```json
{
  "error": "Only PDF files are allowed"
}
```

---

### GET /documents
**Description:** Get list of all uploaded documents

**Request:**
```
GET http://localhost:5000/documents
```

**Response (Success - 200):**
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

### GET /documents/:id
**Description:** Download a specific PDF file

**Request:**
```
GET http://localhost:5000/documents/1
```

**Response (Success - 200):**
- Content-Type: `application/pdf`
- Body: PDF file binary data
- Headers: `Content-Disposition: attachment; filename="prescription.pdf"`

**Response (Error - 404):**
```json
{
  "error": "Document not found"
}
```

---

### DELETE /documents/:id
**Description:** Delete a specific document

**Request:**
```
DELETE http://localhost:5000/documents/1
```

**Response (Success - 200):**
```json
{
  "message": "Document deleted successfully"
}
```

**Response (Error - 404):**
```json
{
  "error": "Document not found"
}
```

## 4. Data Flow Description

### Q5. Describe the step-by-step process of what happens when a file is uploaded and when it is downloaded.

#### **File Upload Process:**

1. **User Action:** User clicks "Choose File" and selects a PDF from their computer
2. **Frontend Validation:**
   - Check if file type is PDF (using `file.type`)
   - Check if file size is under 10MB
   - If validation fails, show error message and stop
3. **User Clicks Upload:**
   - Frontend creates a `FormData` object
   - Adds the file to form data: `formData.append('file', selectedFile)`
4. **HTTP Request:**
   - Axios sends POST request to `http://localhost:5000/documents/upload`
   - Content-Type is automatically set to `multipart/form-data`
5. **Backend Receives Request:**
   - Express routes the request to `/documents/upload` endpoint
   - Multer middleware intercepts the request
6. **Multer Processing:**
   - Validates file type (only PDFs allowed)
   - Checks file size (10MB limit)
   - Generates unique filename: `timestamp + original-filename`
   - Saves file to `uploads/` folder
   - Attaches file info to `req.file`
7. **Database Storage:**
   - Extract metadata: filename, filepath, filesize
   - Insert into SQLite database with SQL INSERT
   - Database auto-generates ID and timestamp
8. **Response Sent:**
   - Backend sends back JSON with file metadata
   - Status code: 201 Created
9. **Frontend Updates:**
   - Display success message
   - Clear the file input
   - Call `onUploadSuccess()` callback
   - DocumentList component refreshes and shows new file

#### **File Download Process:**

1. **User Action:** User clicks "Download" button next to a document
2. **Frontend Makes Request:**
   - Calls `downloadDocument(id, filename)` from api service
   - Axios sends GET request to `/documents/:id`
   - Sets `responseType: 'blob'` to handle binary data
3. **Backend Receives Request:**
   - Express routes to GET `/documents/:id` endpoint
   - Extracts document ID from URL parameters
4. **Database Query:**
   - SQL query: `SELECT * FROM documents WHERE id = ?`
   - Returns document metadata including filepath
5. **File System Check:**
   - Backend checks if file exists at the filepath
   - If not found, returns 404 error
6. **File Download:**
   - Backend uses `res.download()` method
   - Reads file from `uploads/` folder
   - Sets proper headers:
     - `Content-Type: application/pdf`
     - `Content-Disposition: attachment; filename="..."`
7. **Response Sent:**
   - PDF file sent as binary data
8. **Frontend Handles Response:**
   - Creates a Blob from the response data
   - Creates temporary URL: `window.URL.createObjectURL(blob)`
   - Programmatically creates an `<a>` tag
   - Sets href to blob URL and download attribute to filename
   - Triggers click to start download
   - Removes temporary link and revokes blob URL

## 5. Assumptions

### Q6. What assumptions did you make while building this?

Here are the assumptions I made:

**1. Single User:**
- No authentication needed
- All documents belong to one user
- No need for user_id in database
- No privacy/security concerns between users

**2. File Constraints:**
- Only PDF files (no images, Word docs, etc.)
- Maximum file size: 10MB
- No minimum file size
- Filenames can be any valid string

**3. No Concurrent Operations:**
- Single user means no concurrent uploads
- No need for file locking mechanisms
- SQLite is sufficient (doesn't need to handle multiple connections)

**4. Local Development:**
- Running on localhost (not deployed)
- Backend and frontend run separately on different ports
- CORS enabled for localhost:3000
- No HTTPS needed

**5. File Storage:**
- Files stored locally in `uploads/` folder
- No cloud storage integration
- Server has enough disk space
- Files persist between server restarts

**6. No Advanced Features:**
- No file versioning or history
- No duplicate file detection
- Can upload same file multiple times (will create separate entries)
- No file preview functionality
- No search or filter in document list

**7. Error Handling:**
- Basic error handling (try-catch)
- Errors displayed to user via alerts or message boxes
- No detailed error logging
- No retry mechanisms

**8. Security:**
- No file encryption
- No virus/malware scanning
- Trust that uploaded PDFs are safe
- No rate limiting on uploads
- No authentication tokens

**9. Browser Support:**
- Modern browsers only (ES6+ support)
- JavaScript must be enabled
- Assumes browser supports File API

**10. Data Integrity:**
- If file is manually deleted from uploads/, database entry remains
- No automatic cleanup of orphaned database entries
- Database and filesystem can get out of sync

These assumptions are reasonable for a local development assessment but would need to be addressed in a production system.

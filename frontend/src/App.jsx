import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import DocumentList from './components/DocumentList';
import './App.css';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleUploadSuccess = () => {
    // Trigger refresh of document list
    setRefreshKey(prevKey => prevKey + 1);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Patient Portal</h1>
        <p>Manage your medical documents</p>
      </header>

      <main className="app-content">
        <FileUpload onUploadSuccess={handleUploadSuccess} />
        <DocumentList refresh={refreshKey} />
      </main>

      <footer className="app-footer">
        <p>Healthcare Platform - Document Management System</p>
      </footer>
    </div>
  );
}

export default App;

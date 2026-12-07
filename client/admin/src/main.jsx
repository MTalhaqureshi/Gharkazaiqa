import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import AdminApp from './AdminApp.jsx';

axios.defaults.withCredentials = true;
axios.defaults.headers.common['X-Portal'] = 'admin';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AdminApp />
  </React.StrictMode>
);

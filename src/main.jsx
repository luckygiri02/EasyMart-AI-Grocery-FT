import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from './context/AuthContext.jsx'; // <-- Import AuthProvider
import { BrowserRouter } from 'react-router-dom'; // Ensure Router is here
import { CartProvider } from './context/CartContext.jsx';
import { WishlistProvider } from "./context/WishlistContext";

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider> 
        <WishlistProvider>
        <CartProvider>{/* <-- Wrap App with AuthProvider */}
        <App />
      </CartProvider>
      </WishlistProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
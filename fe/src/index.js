// index.js (hoặc main.jsx)
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter, HashRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

// Hash routes survive deep links and refreshes on static GitHub Pages hosting.
const Router = process.env.REACT_APP_GITHUB_PAGES === "true" ? HashRouter : BrowserRouter;
const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
      <Router>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </Router>
  </React.StrictMode>
);

reportWebVitals();
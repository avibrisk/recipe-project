import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import RecipeDetailPage from './pages/RecipeDetailPage';
import RecipeFormPage from './pages/RecipeFormPage';

// Import the new admin pages
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminEditPage from './pages/AdminEditPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-stone-50 text-stone-800">
        <Navbar />
        <main className="container mx-auto p-4 md:p-6">
          <Routes>
            {/* User-facing routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/recipe/:id" element={<RecipeDetailPage />} />
            <Route path="/add-recipe" element={<RecipeFormPage />} />

            {/* Admin routes */}
            <Route path="/admin" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/edit/:id" element={<AdminEditPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
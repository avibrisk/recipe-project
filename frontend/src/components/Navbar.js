import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  // This function dispatches a custom event that the HomePage will listen for.
  const handleHomeClick = () => {
    window.dispatchEvent(new CustomEvent('resetHomePage'));
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link
          to="/"
          className="text-2xl font-bold text-orange-600 hover:text-orange-700 transition-colors"
          onClick={handleHomeClick} // Add the click handler here
        >
          ספר המתכונים
        </Link>
        <div className="flex items-center space-s-4">
          <Link
            to="/"
            className="text-stone-600 hover:text-orange-600 transition-colors font-medium"
            onClick={handleHomeClick} // And also here
          >
            דף הבית
          </Link>
          <Link
            to="/add-recipe"
            className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-lg transition-transform duration-200 ease-in-out hover:scale-105"
          >
            הוסף מתכון +
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
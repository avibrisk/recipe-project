import React from 'react';

const FridgeSearch = ({ onSearch, query, setQuery }) => {

  const handleSubmit = (e) => {
    e.preventDefault();
    // The logic is now handled by the parent component (HomePage)
    onSearch(query);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mb-8">
      <h2 className="text-2xl font-bold mb-4 text-center text-stone-700">מה יש לי במקרר?</h2>
      <p className="text-center text-stone-500 mb-4">הזן מצרכים שיש לך בבית (מופרדים בפסיק) ונמצא לך מתכונים מתאימים.</p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={query} // The value is now controlled by the parent
          onChange={(e) => setQuery(e.target.value)} // The change is reported to the parent
          placeholder="לדוגמה: עוף, תפוח אדמה, בצל"
          className="flex-grow w-full px-4 py-2 text-stone-700 bg-gray-100 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
        />
        <button
          type="submit"
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-6 rounded-lg transition-transform duration-200 ease-in-out hover:scale-105"
        >
          מצא מתכונים
        </button>
      </form>
    </div>
  );
};

export default FridgeSearch;
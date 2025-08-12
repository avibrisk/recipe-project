import React from 'react';

const RecipeScaler = ({ onScaleChange }) => {
  return (
    <div className="mt-8 p-4 bg-orange-100 rounded-lg">
      <label htmlFor="diner-scaler" className="block text-lg font-semibold text-stone-700 mb-2">
        שנה כמויות לפי מספר סועדים:
      </label>
      <input
        id="diner-scaler"
        type="number"
        min="1"
        defaultValue="1"
        onChange={(e) => onScaleChange(Number(e.target.value))}
        className="w-24 p-2 border border-orange-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
      />
    </div>
  );
};

export default RecipeScaler;
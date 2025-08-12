import React from 'react';
import { Link } from 'react-router-dom';
import Tag from './Tag';

const RecipeCard = ({ recipe }) => {
  const placeholderImage = `https://placehold.co/600x400/f97316/ffffff?text=${encodeURIComponent(recipe.title)}`;

  return (
    <Link to={`/recipe/${recipe._id}`} className="block group">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-2">
        <img
          src={recipe.imageUrl || placeholderImage}
          alt={recipe.title}
          className="w-full h-48 object-cover"
          onError={(e) => { e.target.onerror = null; e.target.src = placeholderImage; }}
        />
        <div className="p-5">
          <h3 className="text-xl font-bold text-stone-800 truncate group-hover:text-orange-600 transition-colors">
            {recipe.title}
          </h3>
          <p className="text-sm text-stone-500 mt-1">
            הועלה על ידי: {recipe.authorName}
          </p>
          {recipe.tags && recipe.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {recipe.tags.slice(0, 3).map(tag => (
                <Tag key={tag._id} name={tag.name} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default RecipeCard;
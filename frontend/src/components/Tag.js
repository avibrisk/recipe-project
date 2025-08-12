import React from 'react';

/**
 * Generates a consistent, visually appealing color from a string.
 * This function uses a simple hashing algorithm to convert the tag name
 * into a number, which is then used as the hue in an HSL color.
 * This ensures that the same tag name will always produce the same color.
 * @param {string} str The string to hash (e.g., the tag name).
 * @returns {string} An HSL color string (e.g., 'hsl(120, 75%, 85%)').
 */
const stringToHslColor = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = hash % 360;
  // Using high saturation and lightness for pleasant pastel colors
  return `hsl(${h}, 70%, 85%)`;
};

const Tag = ({ name, onClick, isSelected }) => {
  const backgroundColor = stringToHslColor(name);
  const baseClasses = "text-xs font-semibold me-2 px-2.5 py-1 rounded-full transition-all duration-200";
  const interactiveClasses = onClick ? "cursor-pointer hover:opacity-80" : "";
  const selectedClasses = isSelected ? "ring-2 ring-offset-1 ring-orange-500" : "";

  return (
    <span
      style={{ backgroundColor }}
      className={`${baseClasses} ${interactiveClasses} ${selectedClasses}`}
      onClick={onClick ? () => onClick(name) : undefined}
    >
      {name}
    </span>
  );
};

export default Tag;
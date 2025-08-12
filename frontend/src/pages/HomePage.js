import React, { useState, useEffect } from 'react';
import * as api from '../api';
import RecipeCard from '../components/RecipeCard';
import Tag from '../components/Tag';
import FridgeSearch from '../components/FridgeSearch';

const HomePage = () => {
    const [allRecipes, setAllRecipes] = useState([]); // Holds the original full list
    const [filteredRecipes, setFilteredRecipes] = useState([]); // Holds the list to display
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // State for search and filtering
    const [searchMessage, setSearchMessage] = useState('');
    const [selectedTags, setSelectedTags] = useState([]);
    const [fridgeQuery, setFridgeQuery] = useState('');

    const fetchInitialData = async () => {
        setLoading(true);
        setError(null);
        setSearchMessage('');
        setSelectedTags([]);
        setFridgeQuery('');
        try {
            const [recipesRes, tagsRes] = await Promise.all([
                api.fetchRecipes(),
                api.fetchTags()
            ]);
            setAllRecipes(recipesRes.data.recipes);
            setFilteredRecipes(recipesRes.data.recipes);
            setTags(tagsRes.data);
        } catch (err) {
            setError('לא ניתן היה לטעון את המתכונים. נסה שוב מאוחר יותר.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // This effect runs only once to set up the event listener
    useEffect(() => {
        // The function to call when the event is heard
        const handleReset = () => {
            console.log("Reset event heard!");
            fetchInitialData();
        };

        // Listen for the custom event dispatched from the Navbar
        window.addEventListener('resetHomePage', handleReset);

        // Cleanup function: remove the listener when the component is no longer on screen
        return () => {
            window.removeEventListener('resetHomePage', handleReset);
        };
    }, []); // Empty array means this effect runs only on mount and unmount

    // Initial data load
    useEffect(() => {
        fetchInitialData();
    }, []);

    // Effect to handle filtering when selectedTags change
    useEffect(() => {
        if (allRecipes.length === 0) return;

        if (selectedTags.length > 0) {
            const newFilteredRecipes = allRecipes.filter(recipe =>
                selectedTags.every(selectedTag =>
                    recipe.tags.some(recipeTag => recipeTag.name === selectedTag)
                )
            );
            setFilteredRecipes(newFilteredRecipes);
            setSearchMessage(`מציג ${newFilteredRecipes.length} מתכונים עם התגיות שנבחרו.`);
        } else {
            setFilteredRecipes(allRecipes);
            setSearchMessage('');
        }
    }, [selectedTags, allRecipes]);

    const handleFridgeSearch = async (ingredients) => {
        if (!ingredients.trim()) {
            fetchInitialData();
            return;
        }

        setLoading(true);
        setError(null);
        setSearchMessage('');
        setSelectedTags([]);
        try {
            const { data } = await api.searchRecipesByIngredients(ingredients);
            setFilteredRecipes(data);
            if (data.length === 0) {
                setSearchMessage('לא נמצאו מתכונים עם המצרכים שהזנת.');
            } else {
                setSearchMessage(`מציג ${data.length} מתכונים תואמים.`);
            }
        } catch (err) {
            setError('אירעה שגיאה בחיפוש. נסה שוב.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleTagClick = (tagName) => {
        setFridgeQuery('');
        setSearchMessage('');
        setSelectedTags(prevTags => {
            if (prevTags.includes(tagName)) {
                return prevTags.filter(t => t !== tagName);
            } else {
                return [...prevTags, tagName];
            }
        });
    };

    return (
        <div>
            <FridgeSearch onSearch={handleFridgeSearch} query={fridgeQuery} setQuery={setFridgeQuery} />

            <div className="mb-8 text-center">
                <h3 className="text-xl font-semibold mb-4 text-stone-600">סנן לפי תגיות פופולריות</h3>
                <div className="flex flex-wrap justify-center gap-2">
                    {tags.slice(0, 15).map(tag => (
                        <Tag
                            key={tag._id}
                            name={tag.name}
                            onClick={handleTagClick}
                            isSelected={selectedTags.includes(tag.name)}
                        />
                    ))}
                </div>
            </div>
            
            {searchMessage && 
                <div className="text-center my-6">
                    <p className="text-lg text-stone-600">{searchMessage}</p>
                    <button onClick={fetchInitialData} className="mt-2 text-orange-600 hover:underline">נקה סינון והצג הכל</button>
                </div>
            }

            {loading && <p className="text-center text-xl">טוען מתכונים...</p>}
            {error && <p className="text-center text-xl text-red-500">{error}</p>}
            
            {!loading && !error && (
                 filteredRecipes.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                        {filteredRecipes.map(recipe => (
                            <RecipeCard key={recipe._id} recipe={recipe} />
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-xl text-stone-500 mt-10">לא נמצאו מתכונים התואמים את החיפוש.</p>
                )
            )}
        </div>
    );
};

export default HomePage;
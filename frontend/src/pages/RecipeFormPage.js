import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api';

const RecipeFormPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        authorName: '',
        instructions: '',
        imageUrl: '',
        videoUrl: '',
        tags: '', // Will be a comma-separated string
    });
    const [ingredients, setIngredients] = useState([
        { quantity: '', unit: '', name: '' }
    ]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleIngredientChange = (index, e) => {
        const newIngredients = [...ingredients];
        newIngredients[index][e.target.name] = e.target.value;
        setIngredients(newIngredients);
    };

    const addIngredient = () => {
        setIngredients([...ingredients, { quantity: '', unit: '', name: '' }]);
    };

    const removeIngredient = (index) => {
        const newIngredients = ingredients.filter((_, i) => i !== index);
        setIngredients(newIngredients);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const recipeData = {
            ...formData,
            ingredients,
            tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
        };

        try {
            const { data } = await api.createRecipe(recipeData);
            setLoading(false);
            navigate(`/recipe/${data._id}`);
        } catch (err) {
            setError('אירעה שגיאה ביצירת המתכון. אנא בדוק את כל השדות ונסה שוב.');
            setLoading(false);
            console.error(err);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
            <h1 className="text-3xl font-bold text-center mb-6">הוספת מתכון חדש</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info */}
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">שם המתכון</label>
                    <input type="text" name="title" id="title" required onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                </div>
                <div>
                    <label htmlFor="authorName" className="block text-sm font-medium text-gray-700">שם המעלה/ה</label>
                    <input type="text" name="authorName" id="authorName" required onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                </div>
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">תיאור קצר</label>
                    <textarea name="description" id="description" rows="3" required onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"></textarea>
                </div>

                {/* Ingredients */}
                <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">מצרכים</h3>
                    {ingredients.map((ing, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 mb-2 items-center">
                            <input type="text" name="quantity" placeholder="כמות" value={ing.quantity} onChange={e => handleIngredientChange(index, e)} required className="col-span-3 mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                            <input type="text" name="unit" placeholder="יחידה" value={ing.unit} onChange={e => handleIngredientChange(index, e)} required className="col-span-3 mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                            <input type="text" name="name" placeholder="שם המצרך" value={ing.name} onChange={e => handleIngredientChange(index, e)} required className="col-span-5 mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                            <button type="button" onClick={() => removeIngredient(index)} className="col-span-1 text-red-500 hover:text-red-700 font-bold text-xl">×</button>
                        </div>
                    ))}
                    <button type="button" onClick={addIngredient} className="mt-2 text-sm text-orange-600 hover:text-orange-800 font-semibold">הוסף מצרך +</button>
                </div>

                {/* Instructions */}
                <div>
                    <label htmlFor="instructions" className="block text-sm font-medium text-gray-700">הוראות הכנה</label>
                    <textarea name="instructions" id="instructions" rows="6" required onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"></textarea>
                </div>
                
                {/* Optional Fields */}
                 <div>
                    <label htmlFor="tags" className="block text-sm font-medium text-gray-700">תגיות (מופרדות בפסיק)</label>
                    <input type="text" name="tags" id="tags" onChange={handleFormChange} placeholder="לדוגמה: חלבי, מהיר, איטלקי" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                </div>
                <div>
                    <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700">כתובת URL של תמונה (אופציונלי)</label>
                    <input type="url" name="imageUrl" id="imageUrl" onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                </div>
                <div>
                    <label htmlFor="videoUrl" className="block text-sm font-medium text-gray-700">כתובת URL של סרטון יוטיוב (אופציונלי)</label>
                    <input type="url" name="videoUrl" id="videoUrl" onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                </div>
                
                {error && <p className="text-red-500 text-sm">{error}</p>}

                <div className="text-center">
                    <button type="submit" disabled={loading} className="w-full inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:bg-gray-400">
                        {loading ? 'יוצר מתכון...' : 'צור מתכון'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default RecipeFormPage;
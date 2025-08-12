import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as api from '../api';

const AdminEditPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState(null);
    const [ingredients, setIngredients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const password = sessionStorage.getItem('adminPassword');
        if (!password) {
            navigate('/admin');
            return;
        }

        const fetchRecipeData = async () => {
            try {
                const { data } = await api.fetchRecipeById(id);
                setFormData({
                    ...data,
                    tags: data.tags.map(tag => tag.name).join(', '), // Convert tags array to string
                });
                setIngredients(data.ingredients);
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch recipe for editing", err);
                setError("שגיאה בטעינת המתכון לעריכה.");
                setLoading(false);
            }
        };

        fetchRecipeData();
    }, [id, navigate]);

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

        const password = sessionStorage.getItem('adminPassword');
        if (!password) {
            setError("אינך מורשה לבצע פעולה זו. יש להתחבר מחדש.");
            setLoading(false);
            return;
        }

        const recipeData = {
            ...formData,
            ingredients,
            tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
        };

        try {
            await api.updateRecipe(id, recipeData, password);
            setLoading(false);
            alert('המתכון עודכן בהצלחה!');
            navigate('/admin/dashboard');
        } catch (err) {
            setError('אירעה שגיאה בעדכון המתכון. אנא בדוק את כל השדות ונסה שוב.');
            setLoading(false);
            console.error(err);
        }
    };

    if (loading) return <p className="text-center text-xl">טוען נתוני עריכה...</p>;
    if (error && !formData) return <p className="text-red-500 text-center">{error}</p>;

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
            <h1 className="text-3xl font-bold text-center mb-6">עריכת מתכון</h1>
            {formData && (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700">שם המתכון</label>
                        <input type="text" name="title" id="title" value={formData.title} required onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                    </div>
                    <div>
                        <label htmlFor="authorName" className="block text-sm font-medium text-gray-700">שם המעלה/ה</label>
                        <input type="text" name="authorName" id="authorName" value={formData.authorName} required onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500" />
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">תיאור קצר</label>
                        <textarea name="description" id="description" rows="3" value={formData.description} required onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500"></textarea>
                    </div>

                    <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">מצרכים</h3>
                        {ingredients.map((ing, index) => (
                            <div key={index} className="grid grid-cols-12 gap-2 mb-2 items-center">
                                <input type="text" name="quantity" placeholder="כמות" value={ing.quantity} onChange={e => handleIngredientChange(index, e)} required className="col-span-3 mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                <input type="text" name="unit" placeholder="יחידה" value={ing.unit} onChange={e => handleIngredientChange(index, e)} required className="col-span-3 mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                <input type="text" name="name" placeholder="שם המצרך" value={ing.name} onChange={e => handleIngredientChange(index, e)} required className="col-span-5 mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                                <button type="button" onClick={() => removeIngredient(index)} className="col-span-1 text-red-500 hover:text-red-700 font-bold text-xl">×</button>
                            </div>
                        ))}
                        <button type="button" onClick={addIngredient} className="mt-2 text-sm text-orange-600 hover:text-orange-800 font-semibold">הוסף מצרך +</button>
                    </div>

                    <div>
                        <label htmlFor="instructions" className="block text-sm font-medium text-gray-700">הוראות הכנה</label>
                        <textarea name="instructions" id="instructions" rows="6" value={formData.instructions} required onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"></textarea>
                    </div>
                    
                     <div>
                        <label htmlFor="tags" className="block text-sm font-medium text-gray-700">תגיות (מופרדות בפסיק)</label>
                        <input type="text" name="tags" id="tags" value={formData.tags} onChange={handleFormChange} placeholder="לדוגמה: חלבי, מהיר, איטלקי" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                    </div>
                    <div>
                        <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700">כתובת URL של תמונה</label>
                        <input type="url" name="imageUrl" id="imageUrl" value={formData.imageUrl} onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                    </div>
                    <div>
                        <label htmlFor="videoUrl" className="block text-sm font-medium text-gray-700">כתובת URL של סרטון יוטיוב</label>
                        <input type="url" name="videoUrl" id="videoUrl" value={formData.videoUrl} onChange={handleFormChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
                    </div>
                    
                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <div className="text-center">
                        <button type="submit" disabled={loading} className="w-full inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400">
                            {loading ? 'מעדכן...' : 'שמור שינויים'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default AdminEditPage;
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as api from '../api';

const AdminDashboardPage = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Check for admin password on component load
    useEffect(() => {
        const password = sessionStorage.getItem('adminPassword');
        if (!password) {
            navigate('/admin'); // Redirect to login if not authenticated
        } else {
            fetchRecipes();
        }
    }, [navigate]);

    const fetchRecipes = async () => {
        setLoading(true);
        try {
            const { data } = await api.fetchRecipes();
            setRecipes(data.recipes);
        } catch (error) {
            console.error('Failed to fetch recipes:', error);
            alert('שגיאה בטעינת המתכונים.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (recipeId) => {
        const password = sessionStorage.getItem('adminPassword');
        if (!window.confirm('האם אתה בטוח שברצונך למחוק את המתכון הזה? אין דרך חזרה.')) {
            return;
        }

        try {
            await api.deleteRecipe(recipeId, password);
            // Refresh the list after deletion
            setRecipes(recipes.filter(recipe => recipe._id !== recipeId));
            alert('המתכון נמחק בהצלחה.');
        } catch (error) {
            console.error('Failed to delete recipe:', error);
            alert('שגיאה במחיקת המתכון. בדוק את הסיסמה או נסה שוב.');
        }
    };

    if (loading) {
        return <p className="text-center text-xl">טוען מתכונים...</p>;
    }

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">לוח בקרה למנהל</h1>
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <h2 className="text-xl font-semibold mb-4">רשימת מתכונים</h2>
                <div className="space-y-4">
                    {recipes.map(recipe => (
                        <div key={recipe._id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <p className="font-bold text-lg">{recipe.title}</p>
                                <p className="text-sm text-gray-500">מאת: {recipe.authorName}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <Link
                                    to={`/admin/edit/${recipe._id}`}
                                    className="text-blue-600 hover:underline"
                                >
                                    עריכה
                                </Link>
                                <button
                                    onClick={() => handleDelete(recipe._id)}
                                    className="text-red-600 hover:underline"
                                >
                                    מחיקה
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboardPage;
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import * as api from '../api';
import Tag from '../components/Tag';
import RecipeScaler from '../components/RecipeScaler';

// Helper to parse fractional and range quantities
const parseQuantity = (qty) => {
    if (typeof qty !== 'string') return Number(qty) || 0;
    if (qty.includes('/')) {
        const parts = qty.split('/');
        return (Number(parts[0]) / Number(parts[1])) || 0;
    }
    if (qty.includes('-')) {
        const parts = qty.split('-');
        return Number(parts[0]) || 0; // Use the lower end of the range for scaling
    }
    return Number(qty) || 0;
};

/**
 * NEW, smarter function to extract YouTube video ID from various URL formats.
 * @param {string} url The YouTube URL.
 * @returns {string|null} The video ID or null if not found.
 */
const getYouTubeId = (url) => {
    let ID = '';
    url = url.replace(/(>|<)/gi, '').split(/(vi\/|v=|\/v\/|youtu\.be\/|\/embed\/)/);
    if (url[2] !== undefined) {
        ID = url[2].split(/[^0-9a-z_\-]/i);
        ID = ID[0];
    } else {
        ID = url;
    }
    return ID;
};


const RecipeDetailPage = () => {
    const { id } = useParams();
    const [recipe, setRecipe] = useState(null);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [scale, setScale] = useState(1);

    const [newComment, setNewComment] = useState({ text: '', authorName: '' });

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            setError(null);
            try {
                const [recipeRes, commentsRes] = await Promise.all([
                    api.fetchRecipeById(id),
                    api.fetchComments(id)
                ]);
                setRecipe(recipeRes.data);
                setComments(commentsRes.data);
            } catch (err) {
                setError('לא ניתן היה לטעון את המתכון.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if(!newComment.text.trim() || !newComment.authorName.trim()) {
            alert("יש למלא את כל השדות");
            return;
        }
        try {
            const { data } = await api.createComment(id, newComment);
            setComments([data, ...comments]);
            setNewComment({ text: '', authorName: '' });
        } catch (error) {
            console.error("Failed to post comment", error);
            alert("שגיאה בפרסום התגובה");
        }
    };

    if (loading) return <p className="text-center text-xl">טוען מתכון...</p>;
    if (error) return <p className="text-center text-xl text-red-500">{error}</p>;
    if (!recipe) return <p className="text-center text-xl">מתכון לא נמצא.</p>;

    const placeholderImage = `https://placehold.co/1200x600/f97316/ffffff?text=${encodeURIComponent(recipe.title)}`;
    
    // Use the new helper function here
    const videoId = recipe.videoUrl ? getYouTubeId(recipe.videoUrl) : null;

    const scaledIngredients = recipe.ingredients.map(ing => {
        const originalQty = parseQuantity(ing.quantity);
        const newQty = originalQty * scale;
        // Simple formatting for scaled quantity
        const formattedQty = Number.isInteger(newQty) ? newQty : newQty.toFixed(2);
        return { ...ing, scaledQuantity: formattedQty };
    });

    return (
        <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-lg">
            <h1 className="text-4xl md:text-5xl font-extrabold text-stone-800 mb-4">{recipe.title}</h1>
            <p className="text-lg text-stone-500 mb-4">הועלה על ידי: {recipe.authorName}</p>
            <div className="mb-6 flex flex-wrap gap-2">
                {recipe.tags.map(tag => <Tag key={tag._id} name={tag.name} />)}
            </div>

            <img
                src={recipe.imageUrl || placeholderImage}
                alt={recipe.title}
                className="w-full h-auto max-h-[500px] object-cover rounded-xl mb-6"
                onError={(e) => { e.target.onerror = null; e.target.src = placeholderImage; }}
            />

            <p className="text-lg text-stone-600 mb-8 whitespace-pre-line">{recipe.description}</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1">
                    <h2 className="text-2xl font-bold mb-4 border-b-2 border-orange-400 pb-2">מצרכים</h2>
                    <RecipeScaler onScaleChange={setScale} />
                    <ul className="space-y-3 mt-4 text-stone-700">
                        {scaledIngredients.map((ing, index) => (
                            <li key={index} className="flex items-start">
                                <span className="text-orange-600 font-bold me-2">✓</span>
                                <span>
                                    <span className="font-semibold">{ing.scaledQuantity}</span> {ing.unit} {ing.name}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="md:col-span-2">
                    <h2 className="text-2xl font-bold mb-4 border-b-2 border-orange-400 pb-2">הוראות הכנה</h2>
                    <div className="prose prose-lg max-w-none text-stone-700 whitespace-pre-line">
                        {recipe.instructions}
                    </div>
                </div>
            </div>

            {videoId && (
                <div className="mt-10">
                    <h2 className="text-2xl font-bold mb-4">וידאו</h2>
                    <div className="aspect-w-16 aspect-h-9">
                        <iframe
                            className="w-full h-full rounded-lg"
                            src={`https://www.youtube.com/embed/${videoId}`}
                            title="YouTube video player"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen>
                        </iframe>
                    </div>
                </div>
            )}

            {/* Comments Section */}
            <div className="mt-12">
                <h2 className="text-2xl font-bold mb-6">תגובות</h2>
                {/* Comment Form */}
                <form onSubmit={handleCommentSubmit} className="mb-8 bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-lg mb-2">הוסף תגובה</h3>
                     <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <input
                            type="text"
                            placeholder="שם"
                            value={newComment.authorName}
                            onChange={(e) => setNewComment({ ...newComment, authorName: e.target.value })}
                            className="sm:col-span-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                            required
                        />
                        <textarea
                            placeholder="תוכן התגובה..."
                            value={newComment.text}
                            onChange={(e) => setNewComment({ ...newComment, text: e.target.value })}
                            className="sm:col-span-3 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                            rows="3"
                            required
                        ></textarea>
                     </div>
                    <button type="submit" className="mt-4 bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-md transition-colors">
                        שלח תגובה
                    </button>
                </form>

                {/* Comments List */}
                <div className="space-y-4">
                    {comments.length > 0 ? comments.map(comment => (
                        <div key={comment._id} className="bg-gray-50 p-4 rounded-lg">
                            <p className="font-bold">{comment.authorName}</p>
                            <p className="text-stone-600">{comment.text}</p>
                            <p className="text-xs text-stone-400 mt-1">{new Date(comment.createdAt).toLocaleString('he-IL')}</p>
                        </div>
                    )) : <p>אין עדיין תגובות. היה הראשון להגיב!</p>}
                </div>
            </div>
        </div>
    );
};

export default RecipeDetailPage;
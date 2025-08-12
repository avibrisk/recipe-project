import axios from 'axios';

// Configure the base URL for all API requests.
const API = axios.create({ baseURL: 'http://localhost:5001/api' });

// --- PUBLIC/USER-FACING FUNCTIONS ---

// Recipe endpoints
export const fetchRecipes = (page = 1, tags = '') => API.get(`/recipes?page=${page}&limit=12&tags=${tags}`);
export const fetchRecipeById = (id) => API.get(`/recipes/${id}`);
export const createRecipe = (newRecipe) => API.post('/recipes', newRecipe);
export const searchRecipesByIngredients = (ingredients) => API.get(`/recipes/by-ingredients?ingredients=${ingredients}`);

// Comment endpoints
export const fetchComments = (recipeId) => API.get(`/recipes/${recipeId}/comments`);
export const createComment = (recipeId, newComment) => API.post(`/recipes/${recipeId}/comments`, newComment);

// Tag endpoints
export const fetchTags = () => API.get('/tags');


// --- NEW ADMIN FUNCTIONS ---

/**
 * Updates an existing recipe. Requires an admin password.
 * @param {string} id - The ID of the recipe to update.
 * @param {object} updatedData - The new data for the recipe.
 * @param {string} password - The admin password.
 * @returns {Promise} - The axios promise.
 */
export const updateRecipe = (id, updatedData, password) => {
    return API.put(`/recipes/${id}`, updatedData, {
        headers: {
            'admin-password': password
        }
    });
};

/**
 * Deletes a recipe. Requires an admin password.
 * @param {string} id - The ID of the recipe to delete.
 * @param {string} password - The admin password.
 * @returns {Promise} - The axios promise.
 */
export const deleteRecipe = (id, password) => {
    return API.delete(`/recipes/${id}`, {
        headers: {
            'admin-password': password
        }
    });
};
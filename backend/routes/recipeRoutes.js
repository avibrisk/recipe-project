const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');
const commentController = require('../controllers/commentController');

// --- Recipe Routes ---
router.post('/', recipeController.createRecipe);
router.get('/', recipeController.getAllRecipes);
router.get('/by-ingredients', recipeController.getRecipesByIngredients);
router.get('/:id', recipeController.getRecipeById);

// --- Comment Routes (nested under recipes) ---
router.post('/:recipeId/comments', commentController.createComment);
router.get('/:recipeId/comments', commentController.getCommentsForRecipe);

// --- NEW ADMIN ROUTES ---
router.put('/:id', recipeController.updateRecipe); // For updating a recipe
router.delete('/:id', recipeController.deleteRecipe); // For deleting a recipe

module.exports = router;
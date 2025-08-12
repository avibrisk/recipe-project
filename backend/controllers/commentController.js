const Comment = require('../models/Comment');
const Recipe = require('../models/Recipe');

exports.createComment = async (req, res) => {
    try {
        const { recipeId } = req.params;
        const { text, authorName } = req.body;

        const recipe = await Recipe.findById(recipeId);
        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        const newComment = new Comment({
            text,
            authorName,
            recipe: recipeId
        });

        await newComment.save();
        res.status(201).json(newComment);
    } catch (error) {
        res.status(400).json({ message: 'Error creating comment', error: error.message });
    }
};

exports.getCommentsForRecipe = async (req, res) => {
    try {
        const { recipeId } = req.params;
        const comments = await Comment.find({ recipe: recipeId }).sort({ createdAt: -1 });
        res.status(200).json(comments);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching comments', error: error.message });
    }
};
const Recipe = require('../models/Recipe');
const Tag = require('../models/Tag');
const stringSimilarity = require('string-similarity');

// A simple dictionary for ingredient synonyms. We can expand this over time.
const ingredientSynonyms = {
    'פרגית': ['פרגית', 'פרגיות'],
    'פרגיות': ['פרגית', 'פרגיות'],
    'עוף': ['עוף', 'עופות'],
    'עופות': ['עוף', 'עופות'],
    'תפוח אדמה': ['תפוח אדמה', 'תפוחי אדמה', 'תפוד', 'תפודים'],
    'תפוחי אדמה': ['תפוח אדמה', 'תפוחי אדמה', 'תפוד', 'תפודים'],
    'בצל': ['בצל', 'בצלים'],
    'בצלים': ['בצל', 'בצלים'],
    'עגבניה': ['עגבניה', 'עגבניות'],
    'עגבניות': ['עגבניה', 'עגבניות'],
};

// --- Helper Functions ---

const processTags = async (tagNames) => {
    if (!tagNames || tagNames.length === 0) return [];
    const tagIds = [];
    const SIMILARITY_THRESHOLD = 0.8;
    const existingTags = await Tag.find({});
    const existingTagNames = existingTags.map(t => t.name);

    for (const name of tagNames) {
        const lowerCaseName = name.trim().toLowerCase();
        if (!lowerCaseName) continue;
        let foundTag = null;
        const exactMatch = existingTags.find(t => t.name === lowerCaseName);
        if (exactMatch) {
            foundTag = exactMatch;
        } else if (existingTagNames.length > 0) {
            const matches = stringSimilarity.findBestMatch(lowerCaseName, existingTagNames);
            if (matches.bestMatch.rating > SIMILARITY_THRESHOLD) {
                foundTag = existingTags.find(t => t.name === matches.bestMatch.target);
            }
        }
        if (foundTag) {
            foundTag.useCount += 1;
            await foundTag.save();
            tagIds.push(foundTag._id);
        } else {
            const newTag = new Tag({ name: lowerCaseName, useCount: 1 });
            await newTag.save();
            tagIds.push(newTag._id);
        }
    }
    return tagIds;
};

// --- Recipe Controllers ---

exports.createRecipe = async (req, res) => {
    try {
        const { title, description, authorName, ingredients, instructions, imageUrl, videoUrl, tags } = req.body;
        const tagObjectIds = await processTags(tags);
        const newRecipe = new Recipe({
            title, description, authorName, ingredients, instructions, imageUrl, videoUrl,
            tags: tagObjectIds
        });
        await newRecipe.save();
        res.status(201).json(newRecipe);
    } catch (error) {
        res.status(400).json({ message: 'Error creating recipe', error: error.message });
    }
};

exports.getAllRecipes = async (req, res) => {
    try {
        const { page = 1, limit = 100, tags } = req.query;
        const filter = {};
        if (tags) {
            const tagArray = tags.split(',');
            if (tagArray.length > 0) {
                const tagDocs = await Tag.find({ name: { $in: tagArray.map(t => t.trim().toLowerCase()) } });
                const tagIds = tagDocs.map(t => t._id);
                if (tagIds.length > 0) {
                    filter.tags = { $all: tagIds };
                } else {
                    // If no tags match, return no recipes
                    return res.status(200).json({ recipes: [], totalPages: 0, currentPage: 1 });
                }
            }
        }
        const count = await Recipe.countDocuments(filter);
        const recipes = await Recipe.find(filter)
            .populate('tags')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();
        res.status(200).json({
            recipes,
            totalPages: Math.ceil(count / limit),
            currentPage: parseInt(page, 10)
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching recipes', error: error.message });
    }
};

exports.getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id).populate('tags');
        if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
        res.status(200).json(recipe);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching recipe', error: error.message });
    }
};

exports.getRecipesByIngredients = async (req, res) => {
    try {
        const { ingredients } = req.query;
        if (!ingredients) {
            return res.status(400).json({ message: 'Please provide ingredients to search for.' });
        }
        const ingredientArray = ingredients.split(',').map(ing => ing.trim().toLowerCase()).filter(ing => ing.length > 0);
        if (ingredientArray.length === 0) {
             return res.status(200).json([]); // Return empty if search is empty
        }
        
        // --- FINAL, ROBUST QUERY LOGIC ---
        const andConditions = ingredientArray.map(name => {
            // Get synonyms or use the original name
            const searchTerms = ingredientSynonyms[name] || [name];
            // Create regex for each synonym
            const regexTerms = searchTerms.map(term => new RegExp(term, 'i'));
            // Find recipes where at least one of the synonyms matches
            return { 'ingredients.name': { $in: regexTerms } };
        });

        const recipes = await Recipe.find({ $and: andConditions }).populate('tags');
        res.status(200).json(recipes);

    } catch (error) {
        console.error('Error in getRecipesByIngredients:', error);
        res.status(500).json({ message: 'Error searching recipes by ingredients', error: error.message });
    }
};

// --- ADMIN FUNCTIONS ---

exports.updateRecipe = async (req, res) => {
    if (req.headers['admin-password'] !== 'MySecretPassword123') {
        return res.status(403).json({ message: 'Forbidden: Incorrect admin password' });
    }
    try {
        const { id } = req.params;
        const { title, description, authorName, ingredients, instructions, imageUrl, videoUrl, tags } = req.body;
        const tagObjectIds = await processTags(tags);
        const updatedRecipeData = {
            title, description, authorName, ingredients, instructions, imageUrl, videoUrl,
            tags: tagObjectIds
        };
        const updatedRecipe = await Recipe.findByIdAndUpdate(id, updatedRecipeData, { new: true });
        if (!updatedRecipe) return res.status(404).json({ message: 'Recipe not found' });
        res.status(200).json(updatedRecipe);
    } catch (error) {
        res.status(400).json({ message: 'Error updating recipe', error: error.message });
    }
};

exports.deleteRecipe = async (req, res) => {
    if (req.headers['admin-password'] !== 'MySecretPassword123') {
        return res.status(403).json({ message: 'Forbidden: Incorrect admin password' });
    }
    try {
        const { id } = req.params;
        const deletedRecipe = await Recipe.findByIdAndDelete(id);
        if (!deletedRecipe) return res.status(404).json({ message: 'Recipe not found' });
        res.status(200).json({ message: 'Recipe deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting recipe', error: error.message });
    }
};
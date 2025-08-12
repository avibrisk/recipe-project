const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const IngredientSchema = new Schema({
    quantity: { type: String, required: true },
    unit: { type: String, required: true },
    name: { type: String, required: true }
}, { _id: false });

const RecipeSchema = new Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    authorName: { type: String, required: true, trim: true },
    ingredients: [IngredientSchema],
    instructions: { type: String, required: true },
    imageUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    tags: [{ type: Schema.Types.ObjectId, ref: 'Tag' }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Recipe', RecipeSchema);
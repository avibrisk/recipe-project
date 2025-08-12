const Tag = require('../models/Tag');

exports.getAllTags = async (req, res) => {
    try {
        // Fetch all tags and sort them by their usage count in descending order.
        // This is useful for creating a "trending" or "popular" tag cloud on the frontend.
        const tags = await Tag.find({}).sort({ useCount: -1 });
        res.status(200).json(tags);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching tags', error: error.message });
    }
};
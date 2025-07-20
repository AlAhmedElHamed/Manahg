const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');

/**
 * @route   GET /api/categories
 * @desc    Get categories overview
 * @access  Public
 */
router.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Manahg Categories API',
    endpoints: [
      '/categories',
      '/categories/:id',
      '/categories/:id/courses',
      '/categories/featured'
    ],
    categoriesEnabled: true,
    version: '1.0.0'
  });
});

/**
 * @route   GET /api/categories/featured
 * @desc    Get featured categories
 * @access  Public
 */
router.get('/featured', (req, res) => {
  // This would normally call a category controller
  res.json({
    status: 'success',
    message: 'Featured categories retrieved',
    data: {
      categories: [
        {
          id: '1',
          name: 'Web Development',
          slug: 'web-development',
          courseCount: 0
        },
        {
          id: '2',
          name: 'Data Science',
          slug: 'data-science',
          courseCount: 0
        },
        {
          id: '3',
          name: 'Business',
          slug: 'business',
          courseCount: 0
        }
      ]
    }
  });
});

/**
 * @route   GET /api/categories/:id
 * @desc    Get category by ID
 * @access  Public
 */
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  // This would normally call a category controller
  res.json({
    status: 'success',
    message: 'Category retrieved',
    data: {
      id: id,
      name: 'Category Name',
      description: 'Category description would appear here',
      slug: 'category-slug',
      courseCount: 0,
      subcategories: []
    }
  });
});

/**
 * @route   GET /api/categories/:id/courses
 * @desc    Get courses in a category
 * @access  Public
 */
router.get('/:id/courses', (req, res) => {
  const { id } = req.params;
  
  // This would normally call a category controller
  res.json({
    status: 'success',
    message: 'Category courses retrieved',
    data: {
      category: {
        id: id,
        name: 'Category Name'
      },
      courses: [],
      total: 0,
      page: 1,
      limit: 10
    }
  });
});

module.exports = router;

const Category = require('../../models/Category');
const { getCache, setCache } = require('../../utils/cache');

// @desc    Get all categories
// @route   GET /api/v1/categories
// @access  Public
exports.getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort('displayOrder')
      .select('name slug description image gender parentCategory');
    
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
    
  } catch (error) {
    next(error);
  }
};

// @desc    Get category by slug
// @route   GET /api/v1/categories/:slug
// @access  Public
exports.getCategoryBySlug = async (req, res, next) => {
  try {
    const category = await Category.findOne({ 
      slug: req.params.slug,
      isActive: true 
    }).populate('subCategories', 'name slug image');
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: category
    });
    
  } catch (error) {
    next(error);
  }
};

// @desc    Get category tree (hierarchical structure)
// @route   GET /api/v1/categories/tree
// @access  Public
exports.getCategoryTree = async (req, res, next) => {
  try {
    // Get all categories
    const categories = await Category.find({ isActive: true })
      .sort('displayOrder')
      .select('name slug image gender parentCategory');
    
    // Build tree structure
    const buildTree = (parentId = null) => {
      return categories
        .filter(cat => 
          (cat.parentCategory && cat.parentCategory.toString() === parentId) || 
          (!cat.parentCategory && !parentId)
        )
        .map(cat => ({
          id: cat._id,
          name: cat.name,
          slug: cat.slug,
          image: cat.image,
          gender: cat.gender,
          children: buildTree(cat._id.toString())
        }));
    };
    
    const tree = buildTree();
    
    res.status(200).json({
      success: true,
      data: tree
    });
    
  } catch (error) {
    next(error);
  }
};

exports.getAllCategories = async (req, res, next) => {
  const cacheKey = 'categories:all';
  const cached = await getCache(cacheKey);
  if (cached) {
    return res.json({ success: true, data: cached, cached: true });
  }

  const categories = await Category.find({ isActive: true }).sort('displayOrder');
  await setCache(cacheKey, categories, 600);

  res.json({ success: true, data: categories });
};
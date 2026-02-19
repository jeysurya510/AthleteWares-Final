const Product = require('../../models/Product');
const Category = require('../../models/Category');
const { getCache, setCache } = require('../../utils/cache');

// @desc    Get all products (with filtering, sorting, pagination)
// @route   GET /api/v1/products
// @access  Public
exports.getAllProducts = async (req, res, next) => {
  try {
    // Building query
    const queryObj = { ...req.query };
    const excludedFields = ['page', 'sort', 'limit', 'fields', 'search'];
    excludedFields.forEach(field => delete queryObj[field]);
    
    // Advanced filtering (gt, gte, lt, lte)
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte)\b/g, match => `$${match}`);
    
    let query = Product.find(JSON.parse(queryStr)).populate('category', 'name slug');
    
    // Search functionality
    if (req.query.search) {
      query = query.find({
        $or: [
          { name: { $regex: req.query.search, $options: 'i' } },
          { description: { $regex: req.query.search, $options: 'i' } },
          { brand: { $regex: req.query.search, $options: 'i' } }
        ]
      });
    }
    
    // Filter by category slug
    if (req.query.category) {
      const category = await Category.findOne({ slug: req.query.category });
      if (category) {
        query = query.where('category').equals(category._id);
      }
    }
    
    // Filter by gender
    if (req.query.gender) {
      query = query.where('gender').equals(req.query.gender);
    }
    
    // Only active products for public
    if (!req.user || req.user.role === 'customer') {
      query = query.where('isActive').equals(true);
    }
    
    // Sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt'); // Default: newest first
    }
    
    // Field limiting
    if (req.query.fields) {
      const fields = req.query.fields.split(',').join(' ');
      query = query.select(fields);
    } else {
      query = query.select('-__v'); // Exclude version key
    }
    
    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 12;
    const skip = (page - 1) * limit;
    
    const total = await Product.countDocuments(query._conditions);
    query = query.skip(skip).limit(limit);
    
    // Execute query
    const products = await query;
    
    // Calculate pagination info
    const pagination = {};
    
    if (skip + limit < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }
    
    if (skip > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }
    
    res.status(200).json({
      success: true,
      count: products.length,
      pagination,
      total,
      data: products
    });
    
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by slug
// @route   GET /api/v1/products/:slug
// @access  Public
exports.getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug })
      .populate('category', 'name slug')
      .populate('subCategory', 'name slug');
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    // Increment view count
    product.meta.views += 1;
    await product.save();
    
    res.status(200).json({
      success: true,
      data: product
    });
    
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured products
// @route   GET /api/v1/products/featured
// @access  Public
exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ 
      isFeatured: true,
      isActive: true 
    })
    .limit(8)
    .select('name slug price discountPrice images brand')
    .sort('-createdAt');
    
    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
    
  } catch (error) {
    next(error);
  }
};

// @desc    Get new arrival products
// @route   GET /api/v1/products/new-arrivals
// @access  Public
exports.getNewArrivals = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const products = await Product.find({
      isNewArrival: true,
      isActive: true,
      createdAt: { $gte: thirtyDaysAgo }
    })
    .limit(12)
    .select('name slug price discountPrice images brand meta.avgRating')
    .sort('-createdAt');
    
    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
    
  } catch (error) {
    next(error);
  }
};

// @desc    Get related products
// @route   GET /api/v1/products/:id/related
// @access  Public
exports.getRelatedProducts = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }
    
    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      isActive: true
    })
    .limit(4)
    .select('name slug price discountPrice images brand meta.avgRating');
    
    res.status(200).json({
      success: true,
      count: relatedProducts.length,
      data: relatedProducts
    });
    
  } catch (error) {
    next(error);
  }
};

// @desc    Get products by category
// @route   GET /api/v1/categories/:slug/products
// @access  Public
exports.getProductsByCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }
    
    // Get all subcategories including the main category
    const categoryIds = [category._id];
    const subCategories = await Category.find({ parentCategory: category._id });
    subCategories.forEach(subCat => categoryIds.push(subCat._id));
    
    const products = await Product.find({
      category: { $in: categoryIds },
      isActive: true
    })
    .populate('category', 'name slug')
    .sort('-createdAt');
    
    res.status(200).json({
      success: true,
      category: {
        id: category._id,
        name: category.name,
        slug: category.slug,
        description: category.description
      },
      count: products.length,
      data: products
    });
    
  } catch (error) {
    next(error);
  }
};

// @desc    Search products
// @route   GET /api/v1/products/search/:keyword
// @access  Public
exports.searchProducts = async (req, res, next) => {
  try {
    const products = await Product.find({
      $or: [
        { name: { $regex: req.params.keyword, $options: 'i' } },
        { description: { $regex: req.params.keyword, $options: 'i' } },
        { brand: { $regex: req.params.keyword, $options: 'i' } },
        { tags: { $regex: req.params.keyword, $options: 'i' } }
      ],
      isActive: true
    })
    .limit(20)
    .select('name slug price discountPrice images brand meta.avgRating');
    
    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
    
  } catch (error) {
    next(error);
  }
};

exports.getAllProducts = async (req, res, next) => {
  const key = `products:${JSON.stringify(req.query)}`;
  const cached = await getCache(key);
  if (cached) {
    return res.json({ success: true, data: cached, cached: true });
  }

  // existing query logic here...
  const products = await Product.find({ isActive: true }).limit(20);

  await setCache(key, products, 300);
  res.json({ success: true, data: products });
};
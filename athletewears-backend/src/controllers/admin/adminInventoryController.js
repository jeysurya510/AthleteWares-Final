const Inventory = require('../../models/Inventory');
const Product = require('../../models/Product');

// @desc    Get inventory list
// @route   GET /api/admin/inventory
exports.getInventory = async (req, res, next) => {
  const inventory = await Inventory.find()
    .populate('product', 'name');

  res.json({
    success: true,
    data: inventory
  });
};

// @desc    Update stock
// @route   PUT /api/admin/inventory/:id
exports.updateInventory = async (req, res, next) => {
  const { totalStock, lowStockThreshold } = req.body;

  const inventory = await Inventory.findById(req.params.id);
  if (!inventory) {
    return res.status(404).json({ success: false, message: 'Inventory not found' });
  }

  inventory.totalStock = totalStock;
  inventory.lowStockThreshold = lowStockThreshold;

  await inventory.save();

  res.json({
    success: true,
    message: 'Inventory updated',
    data: inventory
  });
};

exports.lowStockProducts = async (req, res) => {
  const products = await Product.find({
    'variants.stock': { $lte: 5 }
  });

  res.json({ success: true, products });
};
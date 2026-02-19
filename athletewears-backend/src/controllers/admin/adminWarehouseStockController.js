const WarehouseStock = require('../../models/WarehouseStock');

// GET STOCK
exports.getWarehouseStock = async (req, res, next) => {
  try {
    const stock = await WarehouseStock.find()
      .populate('warehouse', 'name city')
      .populate('product', 'name');
    res.json({ success: true, data: stock });
  } catch (err) {
    next(err);
  }
};

// UPDATE STOCK
exports.updateStock = async (req, res, next) => {
  try {
    const stock = await WarehouseStock.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json({ success: true, data: stock });
  } catch (err) {
    next(err);
  }
};

// LOW STOCK ALERT
exports.getLowStock = async (req, res, next) => {
  try {
    const stock = await WarehouseStock.find({
      $expr: { $lte: ['$quantity', '$lowStockThreshold'] }
    })
      .populate('warehouse', 'name')
      .populate('product', 'name');

    res.json({ success: true, data: stock });
  } catch (err) {
    next(err);
  }
};

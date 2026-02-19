const Inventory = require('../../models/Inventory');
const StockLog = require('../../models/StockLog');

exports.reduceStock = async (productId, variantSku, qty, userId) => {
  const inventory = await Inventory.findOne({ product: productId, variantSku });

  if (!inventory || inventory.stock < qty) {
    throw new Error('Insufficient stock');
  }

  const prev = inventory.stock;
  inventory.stock -= qty;
  inventory.lastUpdatedBy = userId;
  await inventory.save();

  await StockLog.create({
    product: productId,
    variantSku,
    changeType: 'order',
    quantityChanged: -qty,
    previousStock: prev,
    newStock: inventory.stock,
    performedBy: userId
  });
};

exports.restoreStock = async (productId, variantSku, qty, userId) => {
  const inventory = await Inventory.findOne({ product: productId, variantSku });

  if (!inventory) return;

  const prev = inventory.stock;
  inventory.stock += qty;
  inventory.lastUpdatedBy = userId;
  await inventory.save();

  await StockLog.create({
    product: productId,
    variantSku,
    changeType: 'refund',
    quantityChanged: qty,
    previousStock: prev,
    newStock: inventory.stock,
    performedBy: userId
  });
};

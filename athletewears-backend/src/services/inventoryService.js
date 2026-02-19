const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');

exports.reduceStock = async (items, userId) => {
  for (const item of items) {
    const product = await Product.findById(item.product);

    const variant = product.variants.find(
      v => v.sku === item.variantSku
    );

    if (!variant || variant.stock < item.quantity) {
      throw new Error('Insufficient stock');
    }

    variant.stock -= item.quantity;

    await InventoryLog.create({
      product: product._id,
      variantSku: item.variantSku,
      quantity: item.quantity,
      action: 'order',
      performedBy: userId
    });

    await product.save();
  }
};

exports.restoreStock = async (items, action) => {
  for (const item of items) {
    const product = await Product.findById(item.product);

    const variant = product.variants.find(
      v => v.sku === item.variantSku
    );

    if (variant) {
      variant.stock += item.quantity;

      await InventoryLog.create({
        product: product._id,
        variantSku: item.variantSku,
        quantity: item.quantity,
        action
      });

      await product.save();
    }
  }
};

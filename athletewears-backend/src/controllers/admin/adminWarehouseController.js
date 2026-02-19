const Warehouse = require('../../models/Warehouse');

// CREATE
exports.createWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.create(req.body);
    res.status(201).json({ success: true, data: warehouse });
  } catch (err) {
    next(err);
  }
};

// LIST
exports.getWarehouses = async (req, res, next) => {
  try {
    const warehouses = await Warehouse.find();
    res.json({ success: true, data: warehouses });
  } catch (err) {
    next(err);
  }
};

// UPDATE
exports.updateWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json({ success: true, data: warehouse });
  } catch (err) {
    next(err);
  }
};

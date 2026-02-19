const Address = require('../../models/Address');

// ➕ Add address
exports.addAddress = async (req, res) => {
  const address = await Address.create({
    ...req.body,
    user: req.user.id
  });

  res.status(201).json({ success: true, address });
};

// 📄 Get all addresses
exports.getAddresses = async (req, res) => {
  const addresses = await Address.find({ user: req.user.id });
  res.json({ success: true, addresses });
};

// ✏️ Update address
exports.updateAddress = async (req, res) => {
  const address = await Address.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    req.body,
    { new: true }
  );

  res.json({ success: true, address });
};

// ❌ Delete address
exports.deleteAddress = async (req, res) => {
  await Address.findOneAndDelete({
    _id: req.params.id,
    user: req.user.id
  });

  res.json({ success: true, message: 'Address deleted' });
};

// ⭐ Set default address
exports.setDefaultAddress = async (req, res) => {
  await Address.updateMany(
    { user: req.user.id },
    { isDefault: false }
  );

  await Address.findByIdAndUpdate(req.params.id, {
    isDefault: true
  });

  res.json({ success: true });
};

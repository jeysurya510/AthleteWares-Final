exports.getDateRange = (from, to) => {
  const filter = {};

  if (from || to) {
    filter.$gte = from ? new Date(from) : new Date('1970-01-01');
    filter.$lte = to ? new Date(to) : new Date();
  }

  return Object.keys(filter).length ? filter : {};
};

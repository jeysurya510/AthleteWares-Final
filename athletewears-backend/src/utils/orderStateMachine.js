const allowedTransitions = {
  PLACED: ['PAID', 'CANCELLED'],
  PAID: ['SHIPPED', 'REFUNDED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  REFUNDED: []
};

module.exports = (current, next) => {
  return allowedTransitions[current]?.includes(next);
};

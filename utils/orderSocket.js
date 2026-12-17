const emitOrderEvent = (app, eventName, order) => {
  if (!app || !order?._id) return;
  const io = app.get('io');
  if (!io) return;

  const userId = String(order.user?._id || order.user || '');
  const payload = {
    orderId: String(order._id),
    status: order.status,
    isPaid: Boolean(order.isPaid),
    isCompleted: Boolean(order.isCompleted),
    order,
  };

  if (userId) {
    io.to(`user:${userId}`).emit(eventName, payload);
  }
  io.to('admins').emit(eventName, payload);
};

const emitSlotsUpdated = (app, scheduledDate) => {
  if (!app || !scheduledDate) return;
  const io = app.get('io');
  if (!io) return;

  try {
    const dateKey = new Date(scheduledDate).toISOString().split('T')[0];
    io.emit('slots:updated', { date: dateKey });
  } catch {
    // Ignore invalid date formatting
  }
};

module.exports = { emitOrderEvent, emitSlotsUpdated };

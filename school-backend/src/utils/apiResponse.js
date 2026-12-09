const sendSuccess = (res, data, { message, meta, statusCode = 200 } = {}) => {
  const payload = { success: true };
  if (message) payload.message = message;
  if (meta && typeof meta === 'object') Object.assign(payload, meta);
  if (data !== undefined) payload.data = data;
  return res.status(statusCode).json(payload);
};

const sendCreated = (res, data, message, extra = {}) => {
  return sendSuccess(res, data, { message, meta: extra, statusCode: 201 });
};

const sendPaginated = (res, items, { total, page = 1, limit = 0, extra = {} } = {}) => {
  const safeTotal = typeof total === 'number' ? total : items.length;
  const pages = limit > 0 ? Math.ceil(safeTotal / limit) || 1 : 1;
  return res.status(200).json({
    success: true,
    count: items.length,
    total: safeTotal,
    page,
    pages,
    ...extra,
    data: items,
  });
};

module.exports = {
  sendSuccess,
  sendCreated,
  sendPaginated,
};

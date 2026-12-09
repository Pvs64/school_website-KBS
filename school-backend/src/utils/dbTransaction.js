const mongoose = require('mongoose');

const isUnsupportedTransactionError = (err) => {
  const msg = String(err?.message || '');
  return (
    err?.code === 20 ||
    msg.includes('Transaction numbers are only allowed on a replica set member or mongos') ||
    msg.includes('does not support transactions')
  );
};

/**
 * Executes an async database operation inside a MongoDB transaction when supported
 * (MongoDB Atlas replica sets), with safe fallback if running against a standalone node.
 */
const withTransaction = async (fn) => {
  if (mongoose.connection.readyState !== 1) {
    return fn(null);
  }

  let session;
  try {
    session = await mongoose.startSession();
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } catch (err) {
    if (isUnsupportedTransactionError(err)) {
      return fn(null);
    }
    throw err;
  } finally {
    if (session) {
      await session.endSession().catch(() => {});
    }
  }
};

module.exports = {
  withTransaction,
};

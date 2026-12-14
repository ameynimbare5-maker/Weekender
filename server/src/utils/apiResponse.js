export const sendResponse = (res, { statusCode = 200, message = 'Success', data = null, pagination = null }) => {
  const payload = {
    success: statusCode < 400,
    message,
    data,
  };

  if (pagination) {
    payload.pagination = pagination;
  }

  return res.status(statusCode).json(payload);
};

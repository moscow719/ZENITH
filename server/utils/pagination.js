const parsePositiveInt = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const normalized = String(value).trim();
  if (!/^\d+$/.test(normalized)) return null;

  const parsed = Number(normalized);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

const getPagination = (query = {}, { defaultLimit = 20, maxLimit = 100 } = {}) => {
  const requestedPage = parsePositiveInt(query.page);
  const requestedLimit = parsePositiveInt(query.limit);
  const limit = Math.min(requestedLimit ?? defaultLimit, maxLimit);
  const page = Math.min(
    requestedPage ?? 1,
    Math.floor(Number.MAX_SAFE_INTEGER / limit)
  );
  return { page, limit, skip: (page - 1) * limit };
};

const buildPaginationMeta = ({ total, page, limit }) => {
  const effectiveLimit = limit || total;
  const totalPages = effectiveLimit > 0 ? Math.max(1, Math.ceil(total / effectiveLimit)) : 1;
  return {
    total,
    page,
    limit: effectiveLimit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

module.exports = { getPagination, buildPaginationMeta };

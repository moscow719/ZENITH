const parsePositiveInt = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const normalized = String(value).trim();
  if (!/^\d+$/.test(normalized)) return null;

  const parsed = Number(normalized);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

/**
 * Reads optional `page` / `limit` query params.
 * When neither is supplied the request is treated as a legacy (unpaginated)
 * call so existing callers keep receiving the full list (up to `legacyLimit`).
 */
const getPagination = (query = {}, { defaultLimit = 20, maxLimit = 100, legacyLimit = null } = {}) => {
  const requestedPage = parsePositiveInt(query.page);
  const requestedLimit = parsePositiveInt(query.limit);
  const hasPaginationParams = query.page !== undefined || query.limit !== undefined;

  if (!hasPaginationParams) {
    return { isPaginated: false, page: 1, limit: legacyLimit, skip: 0 };
  }

  const limit = Math.min(requestedLimit ?? defaultLimit, maxLimit);
  const page = requestedPage ?? 1;
  return { isPaginated: true, page, limit, skip: (page - 1) * limit };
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

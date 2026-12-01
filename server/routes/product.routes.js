const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustProductStock,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');

const adminRoles = authorize('admin', 'staff');
const setProductListCacheHeaders = (req, res, next) => {
  res.setHeader(
    'Cache-Control',
    req.query.includeInactive === 'true'
      ? 'no-store'
      : 'public, s-maxage=60, stale-while-revalidate=300'
  );
  next();
};
const requireAdminForInactiveProducts = (req, res, next) => {
  if (req.query.includeInactive !== 'true') return next();
  return protect(req, res, (error) => {
    if (error) return next(error);
    return adminRoles(req, res, next);
  });
};

router.get('/', requireAdminForInactiveProducts, setProductListCacheHeaders, getProducts);
router.get('/:slug', getProductBySlug);
router.post('/', protect, authorize('admin', 'staff'), createProduct);
router.patch('/:id/stock', protect, authorize('admin', 'staff'), adjustProductStock);
router.put('/:id', protect, authorize('admin', 'staff'), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

module.exports = router;

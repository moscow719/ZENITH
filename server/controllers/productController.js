const Product = require('../models/Product');
const InventoryLog = require('../models/InventoryLog');
const crypto = require('crypto');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const PRODUCT_PAGE_DEFAULT_LIMIT = 24;
const PRODUCT_PAGE_MAX_LIMIT = 100;
const PRODUCT_LEGACY_LIMIT = 1000;

const slugify = (value) => String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normalizeProductPayload = (body = {}) => {
  const payload = { ...body };
  if (payload.name && !payload.title) payload.title = payload.name;
  delete payload.name;
  if (payload.category && !payload.categoryName) payload.categoryName = payload.category;
  if (typeof payload.category === 'string' && !/^[a-f\d]{24}$/i.test(payload.category)) delete payload.category;
  if (payload.stock !== undefined && !payload.sizes) {
    const stock = Number(payload.stock);
    if (Number.isInteger(stock) && stock >= 0) payload.sizes = [{ size: 'M', stock }];
  }
  delete payload.stock;
  if (!payload.slug && payload.title) payload.slug = `${slugify(payload.title)}-${crypto.randomBytes(3).toString('hex')}`;
  if (!payload.sku) payload.sku = `AW-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
  return payload;
};

const getProducts = async (req, res, next) => {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const filter = includeInactive ? {} : { isActive: true };
    const category = typeof req.query.category === 'string' ? req.query.category.trim().slice(0, 100) : '';
    const featured = req.query.featured;
    const sort = req.query.sort;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const { page, limit, skip } = getPagination(req.query, {
      defaultLimit: PRODUCT_PAGE_DEFAULT_LIMIT,
      maxLimit: PRODUCT_PAGE_MAX_LIMIT,
      legacyLimit: PRODUCT_LEGACY_LIMIT,
    });

    if (category && category !== 'all') {
      filter.categoryName = new RegExp(`^${escapeRegex(category)}$`, 'i');
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (search) {
      filter.$or = [
        { title: new RegExp(escapeRegex(search), 'i') },
        { description: new RegExp(escapeRegex(search), 'i') },
        { sku: new RegExp(escapeRegex(search), 'i') },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'featured') sortOption = { isFeatured: -1, createdAt: -1 };

    let query = Product.find(filter).sort(sortOption).skip(skip).limit(limit);
    if (!includeInactive) {
      query = query.select(
        'title slug sku price categoryName images.front images.back sizes totalStock isFeatured createdAt updatedAt'
      );
    }
    const [foundProducts, total] = await Promise.all([
      query.lean(),
      Product.countDocuments(filter),
    ]);
    const products = includeInactive
      ? foundProducts.map((product) => ({
          ...product,
          name: product.title,
          stock: product.totalStock,
        }))
      : foundProducts;

    res.status(200).json({
      success: true,
      count: products.length,
      ...buildPaginationMeta({ total, page, limit }),
      products,
    });
  } catch (error) {
    next(error);
  }
};

const adjustProductStock = async (req, res, next) => {
  try {
    const { size, quantityChange, note = '' } = req.body || {};
    const change = Number(quantityChange);
    if (typeof size !== 'string' || !size.trim() || !Number.isInteger(change) || change === 0) {
      res.status(400);
      throw new Error('A size and non-zero integer quantityChange are required');
    }
    if (typeof note !== 'string') {
      res.status(400);
      throw new Error('Note must be a string');
    }

    const normalizedSize = size.trim().toUpperCase();
    const filter = { _id: req.params.id, 'sizes.size': normalizedSize };
    if (change < 0) {
      filter.sizes = { $elemMatch: { size: normalizedSize, stock: { $gte: Math.abs(change) } } };
    }
    const product = await Product.findOneAndUpdate(
      filter,
      { $inc: { 'sizes.$.stock': change, totalStock: change } },
      { new: true, runValidators: true }
    );
    if (!product) {
      res.status(404);
      throw new Error('Product or size not found, or stock would become negative');
    }

    const sizeStock = product.sizes.find((entry) => entry.size === normalizedSize)?.stock;
    try {
      await InventoryLog.create({
        product: product._id,
        sku: product.sku,
        size: normalizedSize,
        type: 'adjustment',
        quantityChange: change,
        previousStock: sizeStock - change,
        newStock: sizeStock,
        performedBy: req.user._id,
        note: note.trim().slice(0, 500),
      });
    } catch (logError) {
      await Product.updateOne(
        { _id: product._id, 'sizes.size': normalizedSize },
        { $inc: { 'sizes.$.stock': -change, totalStock: -change } }
      );
      throw logError;
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isActive: true }).lean();
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const payload = normalizeProductPayload(req.body);
    if (!payload.images) {
      const fallbackImage = 'https://placehold.co/800x1000/F5F1EA/141413?text=Atelier+Wardrobe';
      payload.images = { front: fallbackImage, back: fallbackImage, gallery: [] };
    }
    const product = await Product.create(payload);
    res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const requestedStock = req.body?.stock;
    const updates = normalizeProductPayload(req.body);
    delete updates.slug;
    delete updates.sku;
    delete updates.sizes;
    Object.assign(product, updates);

    const stockMovements = [];
    if (requestedStock !== undefined) {
      const desiredStock = Number(requestedStock);
      if (!Number.isInteger(desiredStock) || desiredStock < 0) {
        res.status(400);
        throw new Error('Stock must be a non-negative integer');
      }
      let remainingChange = desiredStock - product.sizes.reduce((sum, entry) => sum + entry.stock, 0);
      if (remainingChange > 0) {
        let sizeEntry = product.sizes.find((entry) => entry.size === 'M');
        if (!sizeEntry) {
          product.sizes.push({ size: 'M', stock: 0 });
          sizeEntry = product.sizes[product.sizes.length - 1];
        }
        const previousStock = sizeEntry.stock;
        sizeEntry.stock += remainingChange;
        stockMovements.push({ size: sizeEntry.size, previousStock, newStock: sizeEntry.stock, quantityChange: remainingChange });
      } else if (remainingChange < 0) {
        remainingChange = Math.abs(remainingChange);
        const entries = [...product.sizes].sort((a, b) => b.stock - a.stock);
        for (const entry of entries) {
          if (remainingChange === 0) break;
          const quantityChange = Math.min(entry.stock, remainingChange);
          if (!quantityChange) continue;
          const previousStock = entry.stock;
          entry.stock -= quantityChange;
          remainingChange -= quantityChange;
          stockMovements.push({ size: entry.size, previousStock, newStock: entry.stock, quantityChange: -quantityChange });
        }
      }
    }
    await product.save();
    if (stockMovements.length) {
      try {
        await InventoryLog.create(stockMovements.map((movement) => ({
          product: product._id,
          sku: product.sku,
          size: movement.size,
          type: 'adjustment',
          quantityChange: movement.quantityChange,
          previousStock: movement.previousStock,
          newStock: movement.newStock,
          performedBy: req.user._id,
          note: 'Stock updated from admin product form',
        })));
      } catch (logError) {
        product.sizes = product.sizes.map((entry) => {
          const movement = stockMovements.find((candidate) => candidate.size === entry.size);
          return movement ? { ...entry.toObject(), stock: movement.previousStock } : entry;
        });
        await product.save();
        throw logError;
      }
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustProductStock,
};

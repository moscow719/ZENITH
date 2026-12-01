require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const Coupon = require('./models/Coupon');
const ShippingZone = require('./models/ShippingZone');
const StoreSettings = require('./models/StoreSettings');

const SEED_PRODUCTS = [
  {
    slug: 'atelier-heavyweight-boxy-hoodie-oat',
    sku: 'ATL-HD-001',
    title: 'Heavyweight Boxy Hoodie — Oat',
    description: 'Structured heavyweight hoodie crafted in a relaxed boxy fit.',
    categoryName: 'Hoodies',
    price: 95,
    isFeatured: true,
    isActive: true,
    images: {
      front: '/image_e98eb2.jpg',
      back: '/image_e98ef4.jpg',
    },
    sizes: [
      { size: 'S', stock: 12 },
      { size: 'M', stock: 18 },
      { size: 'L', stock: 15 },
      { size: 'XL', stock: 8 },
    ],
  },
  {
    slug: 'atelier-loopback-crewneck-espresso',
    sku: 'ATL-CR-002',
    title: 'Loopback Crewneck — Espresso',
    description: 'Mid-to-heavy loopback cotton crewneck with clean rib trim.',
    categoryName: 'Crewnecks',
    price: 85,
    isFeatured: true,
    isActive: true,
    images: {
      front: '/image_e93c62.jpg',
      back: '/image_e93880.jpg',
    },
    sizes: [
      { size: 'S', stock: 10 },
      { size: 'M', stock: 14 },
      { size: 'L', stock: 11 },
      { size: 'XL', stock: 6 },
    ],
  },
  {
    slug: 'atelier-washed-zip-sweatshirt-charcoal',
    sku: 'ATL-ZP-003',
    title: 'Washed Zip Sweatshirt — Charcoal',
    description: 'Garment-washed charcoal sweatshirt with full hardware zip.',
    categoryName: 'Sweatshirts',
    price: 105,
    isFeatured: false,
    isActive: true,
    images: {
      front: '/image_e9389f.jpg',
      back: '/image_e991f6.jpg',
    },
    sizes: [
      { size: 'S', stock: 9 },
      { size: 'M', stock: 15 },
      { size: 'L', stock: 12 },
      { size: 'XL', stock: 7 },
    ],
  },
  {
    slug: 'atelier-structured-fleece-pullover-stone',
    sku: 'ATL-PL-004',
    title: 'Structured Fleece Pullover — Stone',
    description: 'Architectural fleece pullover designed for daily layering.',
    categoryName: 'Sweatshirts',
    price: 90,
    isFeatured: true,
    isActive: true,
    images: {
      front: '/image_e991f7.jpg',
      back: '/image_e991f8.jpg',
    },
    sizes: [
      { size: 'S', stock: 14 },
      { size: 'M', stock: 16 },
      { size: 'L', stock: 10 },
      { size: 'XL', stock: 9 },
    ],
  },
  {
    slug: 'atelier-archive-rack-piece-01-sand',
    sku: 'ATL-RK-005',
    title: 'Archive Rack Piece 01 — Sand',
    description: 'Limited archive rack edition in warm sand tone.',
    categoryName: 'Sweatshirts',
    price: 110,
    isFeatured: true,
    isActive: true,
    images: {
      front: '/image_e98eb2.jpg',
      back: '/image_e991f6.jpg',
    },
    sizes: [
      { size: 'S', stock: 6 },
      { size: 'M', stock: 10 },
      { size: 'L', stock: 8 },
      { size: 'XL', stock: 5 },
    ],
  },
  {
    slug: 'atelier-archive-rack-piece-02-obsidian',
    sku: 'ATL-RK-006',
    title: 'Archive Rack Piece 02 — Obsidian',
    description: 'Deep obsidian archive rack edition with structured shoulders.',
    categoryName: 'Hoodies',
    price: 115,
    isFeatured: false,
    isActive: true,
    images: {
      front: '/image_e93c62.jpg',
      back: '/image_e991f7.jpg',
    },
    sizes: [
      { size: 'S', stock: 7 },
      { size: 'M', stock: 9 },
      { size: 'L', stock: 11 },
      { size: 'XL', stock: 4 },
    ],
  },
  {
    slug: 'atelier-rack-edition-04-raw-linen',
    sku: 'ATL-RK-007',
    title: 'Rack Edition 04 — Raw Linen',
    description: 'Raw linen-inspired finish with tonal stitching.',
    categoryName: 'Crewnecks',
    price: 98,
    isFeatured: false,
    isActive: true,
    images: {
      front: '/image_e9389f.jpg',
      back: '/image_e991f8.jpg',
    },
    sizes: [
      { size: 'S', stock: 8 },
      { size: 'M', stock: 12 },
      { size: 'L', stock: 9 },
      { size: 'XL', stock: 6 },
    ],
  },
  {
    slug: 'atelier-rack-edition-05-umber',
    sku: 'ATL-RK-008',
    title: 'Rack Edition 05 — Umber',
    description: 'Rich umber rack edition with dense ribbed cuffs.',
    categoryName: 'Sweatshirts',
    price: 102,
    isFeatured: true,
    isActive: true,
    images: {
      front: '/image_e98ef4.jpg',
      back: '/image_e93880.jpg',
    },
    sizes: [
      { size: 'S', stock: 11 },
      { size: 'M', stock: 13 },
      { size: 'L', stock: 7 },
      { size: 'XL', stock: 5 },
    ],
  },
];

const SEED_ZONES = [
  { governorate: 'Cairo', fee: 12, freeShippingThreshold: 250, isActive: true },
  { governorate: 'Giza', fee: 12, freeShippingThreshold: 250, isActive: true },
  { governorate: 'Alexandria', fee: 15, freeShippingThreshold: 250, isActive: true },
  { governorate: 'Dakahlia', fee: 18, freeShippingThreshold: 250, isActive: true },
  { governorate: 'Sharqia', fee: 18, freeShippingThreshold: 250, isActive: true },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    for (const prod of SEED_PRODUCTS) {
      await Product.findOneAndUpdate(
        { slug: prod.slug },
        { $set: prod },
        { upsert: true, new: true, runValidators: true }
      );
    }

    await Coupon.findOneAndUpdate(
      { code: 'ATELIER10' },
      {
        $set: {
          code: 'ATELIER10',
          discountType: 'percentage',
          discountValue: 10,
          minOrderAmount: 0,
          isActive: true,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    for (const zone of SEED_ZONES) {
      await ShippingZone.findOneAndUpdate(
        { governorate: zone.governorate },
        { $set: zone },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const existingSettings = await StoreSettings.findOne();
    if (!existingSettings) {
      await StoreSettings.create({
        storeName: 'ATELIER WARDROBE',
        currency: 'USD',
        freeShippingThreshold: 250,
      });
    }

    console.log('Seed completed successfully: 8 products, ATELIER10, shipping zones, and settings.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
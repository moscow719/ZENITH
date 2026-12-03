import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const HERO_SLIDES = [
  {
    src: '/image_e93c62.jpg',
    badge: 'DROP LIVE NOW — LIMITED QUANTITIES',
    title: 'HOT DAYS COLD DROPS',
    subtitle: 'Heavyweight silhouettes, animated studio backdrops, and sharp seasonal layers.',
    primaryCta: 'Shop Collection',
    secondaryCta: 'Explore Catalog',
  },
  {
    src: '/image_e98eb2.jpg',
    badge: 'SEASONAL ARCHIVE • MOTION EDITION',
    title: 'ATELIER IN MOTION',
    subtitle: 'Editorial outerwear and deep tones crafted for bold seasonal drops.',
    primaryCta: 'Browse Drops',
    secondaryCta: 'View Catalog',
  },
  {
    src: '/image_e96ef4.jpg',
    badge: 'LIMITED RELEASE • STUDIO EDIT',
    title: 'HEAVYWEIGHT ESSENTIALS',
    subtitle: 'Clean cuts and tactile textures built for everyday rotation.',
    primaryCta: 'Shop Collection',
    secondaryCta: 'Explore Catalog',
  },
  {
    src: '/image_e991f6.jpg',
    badge: 'CAPSULE DROP • ARCHIVE 01',
    title: 'GRAPHIC & KNITWEAR',
    subtitle: 'Distinctive graphics and structured knits with fluid motion framing.',
    primaryCta: 'Browse Drops',
    secondaryCta: 'View Catalog',
  },
  {
    src: '/image_e991f7.jpg',
    badge: 'NIGHT EDITION • LIMITED STOCK',
    title: 'CRIMSON & OBSIDIAN',
    subtitle: 'High-contrast seasonal pieces set against smooth animated backgrounds.',
    primaryCta: 'Shop Collection',
    secondaryCta: 'Explore Catalog',
  },
  {
    src: '/image_e991f8.jpg',
    badge: 'WINTER CAPSULE • READY TO WEAR',
    title: 'SLATE & SHADOW',
    subtitle: 'Layered studio visuals with smooth transitions and zero layout shift.',
    primaryCta: 'Browse Drops',
    secondaryCta: 'View Catalog',
  },
  {
    src: '/image_e9389f.jpg',
    badge: 'DAILY ROTATION • ATELIER',
    title: 'RELAXED PROPORTIONS',
    subtitle: 'Balanced drape and calm motion designed around the catalog.',
    primaryCta: 'Shop Collection',
    secondaryCta: 'Explore Catalog',
  },
  {
    src: '/image_e93880.jpg',
    badge: 'MONO DROP • LIMITED RUN',
    title: 'ESPRESSO MONOLITH',
    subtitle: 'Rich monochrome styling with subtle depth and smooth slide intervals.',
    primaryCta: 'Browse Drops',
    secondaryCta: 'View Catalog',
  },
  {
    src: '/image_ea1d41.jpg',
    badge: 'OUTERWEAR DROP • HIGH CONTRAST',
    title: 'SIGNAL & CHARCOAL',
    subtitle: 'Bold accents and structured utility layers in motion.',
    primaryCta: 'Shop Collection',
    secondaryCta: 'Explore Catalog',
  },
  {
    src: '/image_ea11dd.jpg',
    badge: 'STUDIO RACK • CURATED EDIT',
    title: 'ATELIER CURATION',
    subtitle: 'Handpicked pieces presented with smooth background transitions.',
    primaryCta: 'Browse Drops',
    secondaryCta: 'View Catalog',
  },
  {
    src: '/image_ea15db.jpg',
    badge: 'TEXTURE STUDY • KNIT ARCHIVE',
    title: 'WOVEN & CABLE',
    subtitle: 'Soft knit textures highlighted by gentle background motion.',
    primaryCta: 'Shop Collection',
    secondaryCta: 'Explore Catalog',
  },
  {
    src: '/image_ea1502.jpg',
    badge: 'FLOATING STUDY • LIGHT EDITION',
    title: 'CLOUD & CREAM',
    subtitle: 'Airy studio frames transitioning smoothly every few seconds.',
    primaryCta: 'Shop Collection',
    secondaryCta: 'Explore Catalog',
  },
  {
    src: '/image_ea1524.jpg',
    badge: 'GOLDEN HOUR • SEASON FINALE',
    title: 'WARM STUDIO LIGHT',
    subtitle: 'Warm directional lighting and smooth motion across the hero stage.',
    primaryCta: 'Browse Drops',
    secondaryCta: 'View Catalog',
  },
];

const SLIDE_INTERVAL_MS = 4500;

export const Rack3DSection = ({ onReady }) => {
  const { t } = useLanguage();
  const [activeSlide, setActiveSlide] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mediaQuery) return undefined;

    const handleChange = () => setPrefersReducedMotion(mediaQuery.matches);
    handleChange();

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener?.(handleChange);
    return () => mediaQuery.removeListener?.(handleChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion]);

  const current = HERO_SLIDES[activeSlide];

  return (
    <section
      aria-label={t('Animated editorial hero')}
      className="relative flex h-screen min-h-[640px] w-full items-center justify-center overflow-hidden bg-[#0B0B0D] text-[#F5F1EA]"
      style={{ height: '100svh' }}
    >
      <style>{`
        @keyframes zenithPhotoMotion {
          0% { transform: scale(1.03) translate3d(-1.5%, -1%, 0); }
          50% { transform: scale(1.11) translate3d(1.5%, 1%, 0); }
          100% { transform: scale(1.03) translate3d(-1.5%, -1%, 0); }
        }
      `}</style>

      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === activeSlide;
        return (
          <div
            key={slide.src}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={slide.src}
              alt=""
              loading={index === 0 ? 'eager' : 'lazy'}
              className="h-full w-full object-cover object-center"
              style={
                prefersReducedMotion || !isActive
                  ? { transform: 'scale(1.03)' }
                  : { animation: 'zenithPhotoMotion 11s ease-in-out infinite' }
              }
            />
          </div>
        );
      })}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/80"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#F5F1EA] backdrop-blur-md">
          {t(current.badge)}
        </span>

        <h1 className="atelier-serif mt-5 text-4xl font-extrabold uppercase tracking-tight text-white sm:text-6xl md:text-7xl">
          {t(current.title)}
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#E5E0D8]/85 sm:text-base">
          {t(current.subtitle)}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={() =>
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="min-h-12 rounded-xl bg-[#6D28D9] px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white shadow-lg shadow-purple-950/50 transition hover:bg-[#5B21B6]"
          >
            {t(current.primaryCta)}
          </button>

          <button
            type="button"
            onClick={() =>
              document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
            }
            className="min-h-12 rounded-xl border border-white/30 bg-black/35 px-7 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition hover:border-white hover:bg-white/10"
          >
            {t(current.secondaryCta)}
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Slide ${index + 1}`}
              aria-pressed={activeSlide === index}
              className={`h-2 rounded-full transition-all ${
                activeSlide === index ? 'w-7 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
        }
        className="absolute bottom-5 z-10 flex flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-white/70 transition hover:text-white"
      >
        <span>{t('Scroll to explore')}</span>
        <span aria-hidden="true" className="text-sm">⌄</span>
      </button>
    </section>
  );
};

/* ==========================================================================
   COMMENTED 3D RACK CODE (PRESERVED FOR LATER RESTORATION)
   ==========================================================================

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useStore } from '../../context/StoreContext';
import { useLanguage } from '../../context/LanguageContext';

const SIZE_OPTIONS = ['M', 'L', 'XL', 'XXL'];

const RACK_PIECES = [
  {
    code: 'AW · 01',
    productSku: 'ATL-RK-005',
    productIndex: 4,
    silhouette: 'relaxed-tee',
    defaultColorIndex: 0,
    colors: [
      { name: 'Warm Oatmeal', hex: '#DDD4C3' },
      { name: 'Obsidian Black', hex: '#1B1B1D' },
      { name: 'Forest Moss', hex: '#2B3E32' },
      { name: 'Slate Mist', hex: '#8894A0' },
    ],
  },
  {
    code: 'AW · 02',
    productSku: 'ATL-RK-006',
    productIndex: 5,
    silhouette: 'hoodie',
    defaultColorIndex: 0,
    colors: [
      { name: 'Obsidian Black', hex: '#232321' },
      { name: 'Warm Oatmeal', hex: '#DDD4C3' },
      { name: 'Espresso Bark', hex: '#3B2B23' },
      { name: 'Charcoal Ash', hex: '#4B4D50' },
    ],
  },
  {
    code: 'AW · 03',
    productSku: 'ATL-RK-007',
    productIndex: 6,
    silhouette: 'cropped-tee',
    defaultColorIndex: 0,
    colors: [
      { name: 'Raw Linen', hex: '#E5DFD2' },
      { name: 'Sandstone', hex: '#C6B79E' },
      { name: 'Obsidian Black', hex: '#1B1B1D' },
      { name: 'Terracotta Clay', hex: '#9E5A42' },
    ],
  },
  {
    code: 'AW · 04',
    productSku: 'ATL-ZP-003',
    productIndex: 2,
    silhouette: 'zip-sweatshirt',
    defaultColorIndex: 0,
    colors: [
      { name: 'Charcoal Ash', hex: '#4B4D50' },
      { name: 'Warm Oatmeal', hex: '#DDD4C3' },
      { name: 'Espresso Bark', hex: '#3B2B23' },
      { name: 'Slate Mist', hex: '#8894A0' },
    ],
  },
  {
    code: 'AW · 05',
    productSku: 'ATL-RK-008',
    productIndex: 7,
    silhouette: 'crewneck',
    defaultColorIndex: 0,
    colors: [
      { name: 'Umber', hex: '#806451' },
      { name: 'Sandstone', hex: '#C6B79E' },
      { name: 'Obsidian Black', hex: '#1B1B1D' },
      { name: 'Warm Oatmeal', hex: '#DDD4C3' },
    ],
  },
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const getDefaultAvailableSize = (sizes) => {
  if (!Array.isArray(sizes) || sizes.length === 0) return 'M';
  return SIZE_OPTIONS.find((size) =>
    sizes.some((entry) => entry.size === size && Number(entry.stock) > 0)
  ) || '';
};

const GARMENT_STYLES = {
  'relaxed-tee': { halfWidth: 0.44, bottomY: -0.56, sleeveLength: 0.55, cuff: false, foldScale: 0.9 },
  hoodie: { halfWidth: 0.49, bottomY: -0.9, waistHeight: 0.22, sleeveLength: 0.82, cuff: true, hood: true, droppedShoulder: true, contourPanels: true, foldScale: 1.15 },
  'cropped-tee': { halfWidth: 0.46, bottomY: -0.28, sleeveLength: 0.48, cuff: false, stripe: true, foldScale: 0.72 },
  'zip-sweatshirt': { halfWidth: 0.43, bottomY: -0.62, sleeveLength: 0.8, cuff: true, zipper: true, foldScale: 0.95 },
  crewneck: { halfWidth: 0.445, bottomY: -0.6, sleeveLength: 0.78, cuff: true, sleevePrint: true, foldScale: 0.92 },
};

const fabricTextureCache = new Map();
let fabricBumpTextureCache = null;
let ribBumpTextureCache = null;

function createFabricBumpTexture() {
  if (fabricBumpTextureCache) {
    fabricBumpTextureCache.needsUpdate = true;
    return fabricBumpTextureCache;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  context.fillStyle = '#888888';
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < 512; y += 3) {
    const offset = (y % 6) / 2;
    context.fillStyle = y % 6 === 0 ? '#929292' : '#7d7d7d';
    context.fillRect(0, y, 512, 1);
    for (let x = 0; x < 512; x += 6) {
      const value = 118 + ((x * 17 + y * 29) % 22);
      context.fillStyle = `rgb(${value},${value},${value})`;
      context.fillRect(x + offset, y + 1, 2, 1);
    }
  }

  for (let y = 0; y < 512; y += 8) {
    for (let x = (y % 16) / 2; x < 512; x += 8) {
      const shade = (Math.floor(x + y) % 3) === 0 ? '#a0a0a0' : '#707070';
      context.fillStyle = shade;
      context.fillRect(x, y, 4, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = 8;
  fabricBumpTextureCache = texture;
  return texture;
}

function createRibbedBumpTexture() {
  if (ribBumpTextureCache) {
    ribBumpTextureCache.needsUpdate = true;
    return ribBumpTextureCache;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');

  for (let x = 0; x < 512; x += 4) {
    context.fillStyle = x % 8 === 0 ? '#a9a9a9' : '#686868';
    context.fillRect(x, 0, 2, 256);
    context.fillStyle = 'rgba(210,210,210,0.32)';
    context.fillRect(x + 2, 0, 1, 256);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 1);
  ribBumpTextureCache = texture;
  return texture;
}

function createFabricColorTexture(silhouette, sleeve = false) {
  const cacheKey = `${silhouette}:${sleeve ? 'sleeve' : 'body'}`;
  const cachedTexture = fabricTextureCache.get(cacheKey);
  if (cachedTexture) {
    cachedTexture.needsUpdate = true;
    return cachedTexture;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  context.fillStyle = '#dededb';
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 900; i += 1) {
    const x = (i * 137) % 512;
    const y = (i * 283) % 512;
    const alpha = 0.025 + ((i * 11) % 20) / 1000;
    context.strokeStyle = `rgba(55, 52, 48, ${alpha})`;
    context.lineWidth = i % 4 === 0 ? 1.2 : 0.7;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + (sleeve ? 4 : 2.5), y - 6);
    context.stroke();
  }

  for (let i = 0; i < 1200; i += 1) {
    const x = (i * 193 + (i % 13) * 17) % 512;
    const y = (i * 307 + (i % 17) * 11) % 512;
    const light = i % 3 === 0;
    context.fillStyle = light ? 'rgba(255,255,255,0.075)' : 'rgba(45,42,38,0.055)';
    context.beginPath();
    context.ellipse(x, y, sleeve ? 0.8 : 1, 2, -0.22, 0, Math.PI * 2);
    context.fill();
  }

  if (!sleeve && (silhouette === 'crewneck' || silhouette === 'relaxed-tee')) {
    context.save();
    context.strokeStyle = 'rgba(68,62,53,0.12)';
    context.lineWidth = 4.5;
    for (let x = 45; x < 512; x += 56) {
      for (let y = 52; y < 455; y += 46) {
        context.beginPath();
        context.moveTo(x - 11, y);
        context.bezierCurveTo(x - 11, y + 14, x + 11, y + 17, x + 11, y + 28);
        context.moveTo(x + 11, y);
        context.bezierCurveTo(x + 11, y + 14, x - 11, y + 17, x - 11, y + 28);
        context.stroke();
      }
    }
    context.restore();
  }

  if (sleeve && silhouette === 'crewneck') {
    [0.27, 0.31, 0.35].forEach((t, index) => {
      context.fillStyle = index === 1 ? 'rgba(48, 46, 43, 0.24)' : 'rgba(255,255,255,0.2)';
      context.fillRect(0, canvas.height * t, canvas.width, 13);
    });
    context.fillStyle = 'rgba(48, 46, 43, 0.2)';
    context.font = '600 24px Arial';
    context.letterSpacing = '5px';
    context.fillText('A / W', 175, 345);
  } else if (sleeve && silhouette === 'cropped-tee') {
    [0.35, 0.39].forEach((t) => {
      context.fillStyle = 'rgba(55, 52, 48, 0.22)';
      context.fillRect(0, canvas.height * t, canvas.width, 10);
    });
  } else if (!sleeve && silhouette === 'cropped-tee') {
    [0.39, 0.43, 0.47].forEach((t, index) => {
      context.fillStyle = index === 1 ? 'rgba(48,46,43,0.22)' : 'rgba(255,255,255,0.2)';
      context.fillRect(0, canvas.height * t, canvas.width, 18);
    });
  } else if (!sleeve && (silhouette === 'relaxed-tee' || silhouette === 'crewneck')) {
    context.strokeStyle = 'rgba(55, 52, 48, 0.25)';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(256, 140, 21, 0, Math.PI * 2);
    context.stroke();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = 'rgba(55, 52, 48, 0.28)';
    context.font = '600 13px Georgia, serif';
    context.letterSpacing = '4px';
    context.fillText('A / W', 256, 140);
  } else if (!sleeve && silhouette === 'zip-sweatshirt') {
    context.fillStyle = 'rgba(48, 46, 43, 0.15)';
    context.fillRect(247, 65, 9, 380);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  fabricTextureCache.set(cacheKey, texture);
  return texture;
}

function createStudioEnvironmentTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  const base = context.createLinearGradient(0, 0, 0, canvas.height);
  base.addColorStop(0, '#d8d0c4');
  base.addColorStop(0.48, '#f7f3eb');
  base.addColorStop(1, '#aaa195');
  context.fillStyle = base;
  context.fillRect(0, 0, canvas.width, canvas.height);

  [120, 330, 700, 900].forEach((x, index) => {
    const width = index % 2 === 0 ? 72 : 42;
    const glow = context.createLinearGradient(x - width, 0, x + width, 0);
    glow.addColorStop(0, 'rgba(255,255,255,0)');
    glow.addColorStop(0.5, 'rgba(255,250,239,0.72)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = glow;
    context.fillRect(x - width, 0, width * 2, canvas.height);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createCycloramaGeometry() {
  const widthSegments = 32;
  const halfWidth = 14;
  const profile = [{ y: -1.2, z: 5 }, { y: -1.2, z: -3.6 }];
  const curveRadius = 2.4;
  for (let step = 1; step <= 24; step += 1) {
    const angle = (Math.PI / 2) * (step / 24);
    profile.push({
      y: -1.2 + curveRadius * (1 - Math.cos(angle)),
      z: -3.6 - curveRadius * Math.sin(angle),
    });
  }
  profile.push({ y: 8, z: -6 });

  const positions = [];
  const colors = [];
  const indices = [];
  const floorColor = new THREE.Color('#d9d0c2');
  const wallColor = new THREE.Color('#f4f0e8');
  profile.forEach(({ y, z }) => {
    for (let column = 0; column <= widthSegments; column += 1) {
      const x = -halfWidth + (2 * halfWidth * column) / widthSegments;
      positions.push(x, y, z);
      const verticalFade = clamp((y + 1.2) / 5.8, 0, 1);
      const centerGlow = Math.max(0, 1 - Math.abs(x) / halfWidth) * 0.08;
      const color = floorColor.clone().lerp(wallColor, clamp(verticalFade + centerGlow, 0, 1));
      colors.push(color.r, color.g, color.b);
    }
  });

  for (let row = 0; row < profile.length - 1; row += 1) {
    for (let column = 0; column < widthSegments; column += 1) {
      const a = row * (widthSegments + 1) + column;
      const b = a + widthSegments + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function halfWidthAt(style, t) {
  if (style.flatWidth) return style.halfWidth;
  const points = [
    [0, 0.12],
    [0.08, 0.2],
    [0.18, 0.38],
    [0.3, 0.47],
    [0.62, 0.43],
    [1, 0.45],
  ];
  for (let i = 0; i < points.length - 1; i += 1) {
    const [aT, aW] = points[i];
    const [bT, bW] = points[i + 1];
    if (t <= bT) {
      const raw = clamp((t - aT) / (bT - aT), 0, 1);
      const eased = raw * raw * (3 - 2 * raw);
      return THREE.MathUtils.lerp(aW, bW, eased) * (style.halfWidth / 0.44);
    }
  }
  return style.halfWidth;
}

function createDrapedPanelGeometry(style, { topY = 0.53, bottomY = style.bottomY, widthFactor = 1 } = {}) {
  const rows = 40;
  const columns = 28;
  const positions = [];
  const uvs = [];
  const indices = [];
  const addGrid = (gridRows, gridColumns, pointAt, reverse = false) => {
    const start = positions.length / 3;
    for (let row = 0; row <= gridRows; row += 1) {
      for (let column = 0; column <= gridColumns; column += 1) {
        const u = column / gridColumns;
        const t = row / gridRows;
        const point = pointAt(u, t);
        positions.push(point.x, point.y, point.z);
        uvs.push(u, 1 - t);
      }
    }
    for (let row = 0; row < gridRows; row += 1) {
      for (let column = 0; column < gridColumns; column += 1) {
        const a = start + row * (gridColumns + 1) + column;
        const b = a + gridColumns + 1;
        if (reverse) indices.push(a, a + 1, b, a + 1, b + 1, b);
        else indices.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
  };
  const pointOnPanel = (u, t, side) => {
    const across = u * 2 - 1;
    const width = halfWidthAt(style, t) * widthFactor;
    const shoulderSlope = (1 - t) * Math.pow(Math.abs(across), 1.7) * (style.droppedShoulder ? 0.065 : 0.035);
    const y = THREE.MathUtils.lerp(topY, bottomY, t) - shoulderSlope;
    const gravity = Math.sin(Math.PI * t);
    const broadDrape = Math.sin(across * 5.4 + t * 2.2) * 0.012 + Math.sin(across * 9.5 - t * 3.1) * 0.006;
    const fold = (
      broadDrape + Math.sin(across * 17 + t * 11) * 0.006 + Math.sin(across * 29 - t * 15) * 0.0025
    ) * (0.18 + t * 0.82) * (style.foldScale || 1);
    const sidePinch = 1 - Math.pow(Math.abs(across), 3) * 0.035;
    const z = side * (0.112 + gravity * 0.052 + fold);
    return new THREE.Vector3(across * width * sidePinch, y, z);
  };

  addGrid(rows, columns, (u, t) => pointOnPanel(u, t, 1));
  addGrid(rows, columns, (u, t) => pointOnPanel(u, t, -1), true);
  [-1, 1].forEach((edge) => {
    addGrid(rows, 8, (u, t) => {
      const front = pointOnPanel(edge < 0 ? 0 : 1, t, 1);
      const back = pointOnPanel(edge < 0 ? 0 : 1, t, -1);
      return new THREE.Vector3(front.x, front.y, THREE.MathUtils.lerp(front.z, back.z, u));
    });
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createDrapedSleeveGeometry(side, style, tStart = 0, tEnd = 1) {
  const rows = 30;
  const radialSegments = 20;
  const positions = [];
  const uvs = [];
  const indices = [];
  const start = positions.length / 3;
  const shoulderX = side * style.halfWidth * (style.droppedShoulder ? 0.96 : 0.82);
  const cuffX = side * (style.halfWidth + (style.droppedShoulder ? 0.12 : 0.08));
  const shoulderY = style.droppedShoulder ? 0.27 : 0.34;
  const cuffY = shoulderY - style.sleeveLength;
  const dx = cuffX - shoulderX;
  const dy = cuffY - shoulderY;
  const axisLength = Math.hypot(dx, dy) || 1;
  const perpendicularX = -dy / axisLength;
  const perpendicularY = dx / axisLength;

  for (let row = 0; row <= rows; row += 1) {
    const localT = row / rows;
    const t = THREE.MathUtils.lerp(tStart, tEnd, localT);
    const eased = t * t * (3 - 2 * t);
    const centerX = THREE.MathUtils.lerp(shoulderX, cuffX, eased);
    const centerY = THREE.MathUtils.lerp(shoulderY, cuffY, eased);
    const shoulderVolume = Math.sin(Math.PI * Math.min(t * 1.12, 0.92));
    const radius = THREE.MathUtils.lerp(0.112, 0.097, t) + shoulderVolume * 0.058;
    for (let column = 0; column <= radialSegments; column += 1) {
      const around = (column / radialSegments) * Math.PI * 2;
      const folds = 1 + Math.sin(around * 5 + t * 7 + side) * 0.035 + Math.sin(around * 11 - t * 8) * 0.014;
      const major = Math.cos(around) * radius * folds;
      const depth = Math.sin(around) * radius * 0.78 * folds;
      positions.push(
        centerX + perpendicularX * major,
        centerY + perpendicularY * major,
        depth + Math.sin(t * Math.PI) * 0.018
      );
      uvs.push(column / radialSegments, 1 - t);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < radialSegments; column += 1) {
      const a = start + row * (radialSegments + 1) + column;
      const b = a + radialSegments + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createDrapedHoodGeometry(innerLayer = false) {
  const rows = 20;
  const columns = 20;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let row = 0; row <= rows; row += 1) {
    const t = row / rows;
    const width = THREE.MathUtils.lerp(innerLayer ? 0.11 : 0.12, innerLayer ? 0.23 : 0.28, t);
    const y = THREE.MathUtils.lerp(innerLayer ? 0.75 : 0.82, innerLayer ? 0.43 : 0.38, t);
    for (let column = 0; column <= columns; column += 1) {
      const u = column / columns;
      const across = u * 2 - 1;
      const drape = Math.sin(Math.PI * t) * 0.2 + (1 - across * across) * 0.08;
      const fold = Math.sin(across * 8 + t * 5) * 0.012 + Math.sin(across * 17 - t * 9) * 0.004;
      positions.push(across * width, y, innerLayer ? 0.025 - drape * 0.28 + fold : -0.035 - drape + fold);
      uvs.push(u, 1 - t);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function addGarmentSeam(group, points, material, radius = 0.004) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  const seam = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, radius, 5, false), material);
  group.add(seam);
  return seam;
}

function createHoodieBlobShape(inner = false) {
  const scale = inner ? 0.78 : 1;
  const shape = new THREE.Shape();
  const move = (x, y) => shape.moveTo(x * scale, y * scale);
  const curve = (a, b, c, d, e, f) => shape.bezierCurveTo(a * scale, b * scale, c * scale, d * scale, e * scale, f * scale);
  move(-0.11, 0.31);
  curve(-0.2, 0.37, -0.27, 0.3, -0.22, 0.22);
  curve(-0.33, 0.25, -0.35, 0.15, -0.29, 0.08);
  curve(-0.35, 0.0, -0.3, -0.08, -0.25, -0.1);
  curve(-0.33, -0.18, -0.24, -0.27, -0.17, -0.23);
  curve(-0.19, -0.35, -0.08, -0.38, -0.03, -0.28);
  curve(0.02, -0.38, 0.13, -0.36, 0.14, -0.26);
  curve(0.23, -0.32, 0.28, -0.23, 0.23, -0.16);
  curve(0.34, -0.1, 0.31, -0.02, 0.27, 0.04);
  curve(0.35, 0.13, 0.29, 0.22, 0.21, 0.22);
  curve(0.24, 0.31, 0.15, 0.36, 0.09, 0.3);
  curve(0.04, 0.39, -0.05, 0.38, -0.11, 0.31);
  shape.closePath();
  return shape;
}

function createHoodieContourShape(side) {
  const shape = new THREE.Shape();
  const point = (x, y) => shape.lineTo(side * x, y);
  shape.moveTo(side * 0.1, 0.49);
  shape.bezierCurveTo(side * 0.2, 0.44, side * 0.28, 0.28, side * 0.34, 0.1);
  shape.bezierCurveTo(side * 0.4, -0.1, side * 0.39, -0.55, side * 0.31, -0.75);
  point(0.43, -0.77);
  shape.bezierCurveTo(side * 0.51, -0.48, side * 0.49, -0.09, side * 0.43, 0.15);
  shape.bezierCurveTo(side * 0.37, 0.35, side * 0.25, 0.52, side * 0.16, 0.53);
  shape.closePath();
  return shape;
}

function createHoodieSleevePanelShape(side) {
  const shape = new THREE.Shape();
  shape.moveTo(side * 0.42, 0.2);
  shape.bezierCurveTo(side * 0.5, 0.23, side * 0.62, 0.13, side * 0.68, -0.06);
  shape.lineTo(side * 0.61, -0.18);
  shape.bezierCurveTo(side * 0.55, -0.02, side * 0.49, 0.02, side * 0.43, 0.03);
  shape.closePath();
  return shape;
}

function addEmbossedPatch(group, shape, material, z, depth, bevelSize) {
  const mesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize,
      bevelThickness: bevelSize,
      curveSegments: 24,
    }),
    material
  );
  mesh.position.z = z;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function createHoodieLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 112;
  const context = canvas.getContext('2d');
  context.fillStyle = '#232421';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#96947c';
  context.lineWidth = 5;
  context.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
  context.fillStyle = '#d2cfbf';
  context.font = '600 34px Arial';
  context.letterSpacing = '5px';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('ATELIER / 01', canvas.width / 2, canvas.height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function buildSweatshirtMesh(colorHex, fabricBump, ribBump, hangerMaterial, index, silhouette) {
  const group = new THREE.Group();
  const style = GARMENT_STYLES[silhouette] || GARMENT_STYLES['relaxed-tee'];
  const fabricMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    map: createFabricColorTexture(silhouette),
    roughness: 0.88,
    metalness: 0,
    bumpMap: fabricBump,
    bumpScale: 0.026,
    side: THREE.DoubleSide,
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    map: createFabricColorTexture(silhouette, true),
    roughness: 0.88,
    metalness: 0,
    bumpMap: fabricBump,
    bumpScale: 0.026,
    side: THREE.DoubleSide,
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex).multiplyScalar(0.92),
    roughness: 0.92,
    metalness: 0,
    bumpMap: ribBump,
    bumpScale: 0.024,
    side: THREE.DoubleSide,
  });
  const seamMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex).multiplyScalar(0.78),
    roughness: 0.9,
    metalness: 0,
    bumpMap: ribBump,
    bumpScale: 0.012,
  });
  const panelMat = style.contourPanels
    ? new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex).lerp(new THREE.Color('#71735c'), 0.68),
        map: createFabricColorTexture('hoodie'),
        roughness: 0.98,
        metalness: 0,
        bumpMap: fabricBump,
        bumpScale: 0.038,
        side: THREE.DoubleSide,
      })
    : null;
  const patchBaseMat = style.contourPanels
    ? new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex).lerp(new THREE.Color('#272926'), 0.78),
        map: createFabricColorTexture('hoodie'),
        roughness: 0.96,
        metalness: 0,
        bumpMap: fabricBump,
        bumpScale: 0.042,
        side: THREE.DoubleSide,
      })
    : null;
  const hoodieInnerMat = style.contourPanels
    ? new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex).lerp(new THREE.Color('#333530'), 0.72),
        map: createFabricColorTexture('hoodie', true),
        roughness: 0.96,
        metalness: 0,
        bumpMap: fabricBump,
        bumpScale: 0.034,
        side: THREE.DoubleSide,
      })
    : null;
  const eyeRingMat = style.contourPanels ? new THREE.MeshStandardMaterial({ color: '#232421', roughness: 0.88 }) : null;
  const eyeMat = style.contourPanels ? new THREE.MeshStandardMaterial({ color: '#e2dfd2', roughness: 0.72 }) : null;
  const pupilMat = style.contourPanels ? new THREE.MeshStandardMaterial({ color: '#141513', roughness: 0.62 }) : null;
  const mouthMat = style.contourPanels ? new THREE.MeshStandardMaterial({ color: '#121311', roughness: 0.96 }) : null;
  const hoodieLabelTexture = style.contourPanels ? createHoodieLabelTexture() : null;

  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.69, 0),
    new THREE.Vector3(0, 0.83, 0),
    new THREE.Vector3(0.045, 0.91, 0),
    new THREE.Vector3(0.1, 0.9, 0),
    new THREE.Vector3(0.12, 0.84, 0),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 28, 0.01, 8), hangerMaterial));

  const hangerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.46, 0.53, 0),
    new THREE.Vector3(-0.3, 0.58, 0),
    new THREE.Vector3(-0.16, 0.66, 0),
    new THREE.Vector3(0, 0.71, 0),
    new THREE.Vector3(0.16, 0.66, 0),
    new THREE.Vector3(0.3, 0.58, 0),
    new THREE.Vector3(0.46, 0.53, 0),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(hangerCurve, 40, 0.018, 10), hangerMaterial));

  const body = new THREE.Mesh(createDrapedPanelGeometry(style), fabricMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const waistbandHeight = style.waistHeight || 0.13;
  const hemStyle = {
    ...style,
    flatWidth: true,
    halfWidth: style.halfWidth * 0.99,
    bottomY: style.bottomY + waistbandHeight,
  };
  const hem = new THREE.Mesh(
    createDrapedPanelGeometry(hemStyle, {
      topY: style.bottomY + waistbandHeight,
      bottomY: style.bottomY,
      widthFactor: style.contourPanels ? 1.045 : 1.015,
    }),
    ribMat
  );
  hem.castShadow = true;
  group.add(hem);

  const collarPoints = [];
  for (let i = 0; i < 24; i += 1) {
    const angle = (i / 24) * Math.PI * 2;
    collarPoints.push(new THREE.Vector3(Math.cos(angle) * 0.135, 0.515, Math.sin(angle) * 0.12 + 0.015));
  }
  const collarCurve = new THREE.CatmullRomCurve3(collarPoints, true, 'catmullrom', 0.1);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(collarCurve, 48, 0.024, 8, true), ribMat));

  [-1, 1].forEach((side) => {
    const sleeveEnd = style.cuff ? 0.9 : 1;
    const sleeve = new THREE.Mesh(createDrapedSleeveGeometry(side, style, 0, sleeveEnd), sleeveMat);
    sleeve.castShadow = true;
    sleeve.receiveShadow = true;
    group.add(sleeve);
    if (style.cuff) {
      const cuff = new THREE.Mesh(createDrapedSleeveGeometry(side, style, 0.87, 1), ribMat);
      cuff.castShadow = true;
      group.add(cuff);
    }

    addGarmentSeam(
      group,
      [
        [side * 0.12, 0.51, 0.14],
        [side * 0.22, 0.47, 0.14],
        [side * style.halfWidth * 0.83, 0.34, 0.13],
      ],
      seamMat
    );
  });

  addGarmentSeam(group, [[-0.14, 0.46, 0.155], [-0.2, 0.1, 0.17], [-0.2, style.bottomY + 0.08, 0.15]], seamMat, 0.003);
  addGarmentSeam(group, [[0.14, 0.46, 0.155], [0.2, 0.1, 0.17], [0.2, style.bottomY + 0.08, 0.15]], seamMat, 0.003);

  if (style.hood) {
    const hood = new THREE.Mesh(createDrapedHoodGeometry(), fabricMat);
    hood.castShadow = true;
    hood.receiveShadow = true;
    group.add(hood);
    if (style.contourPanels) {
      const lining = new THREE.Mesh(createDrapedHoodGeometry(true), hoodieInnerMat);
      lining.position.z = 0.16;
      lining.castShadow = true;
      lining.receiveShadow = true;
      group.add(lining);
      addGarmentSeam(
        group,
        [[-0.22, 0.43, 0.14], [-0.2, 0.61, 0.12], [0, 0.76, 0.1], [0.2, 0.61, 0.12], [0.22, 0.43, 0.14]],
        seamMat,
        0.008
      );
    }
    [-1, 1].forEach((side) => {
      const cordCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.055, 0.51, 0.18),
        new THREE.Vector3(side * 0.07, 0.32, 0.2),
        new THREE.Vector3(side * 0.09, 0.08, 0.17),
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 20, 0.009, 6), ribMat));
    });
  }

  if (style.pocket) {
    addGarmentSeam(group, [[-0.27, -0.18, 0.16], [-0.23, -0.43, 0.17], [0, -0.48, 0.18], [0.23, -0.43, 0.17], [0.27, -0.18, 0.16]], seamMat, 0.006);
  }

  if (style.contourPanels) {
    [-1, 1].forEach((side) => {
      addEmbossedPatch(group, createHoodieContourShape(side), panelMat, 0.19, 0.012, 0.008);
      addEmbossedPatch(group, createHoodieSleevePanelShape(side), panelMat, 0.145, 0.01, 0.006);
    });

    addEmbossedPatch(group, createHoodieBlobShape(false), patchBaseMat, 0.235, 0.028, 0.014);
    addEmbossedPatch(group, createHoodieBlobShape(true), panelMat, 0.269, 0.014, 0.009);

    [-1, 1].forEach((side) => {
      const eyeX = side * 0.095;
      const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.008, 10, 24), eyeRingMat);
      eyeRing.position.set(eyeX, 0.13, 0.303);
      group.add(eyeRing);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.033, 20, 14), eyeMat);
      eye.scale.z = 0.42;
      eye.position.set(eyeX, 0.13, 0.308);
      group.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.015, 16, 12), pupilMat);
      pupil.scale.z = 0.45;
      pupil.position.set(eyeX, 0.13, 0.324);
      group.add(pupil);
    });

    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.083, 24, 16), mouthMat);
    mouth.scale.set(0.82, 1.08, 0.2);
    mouth.position.set(0, -0.015, 0.315);
    group.add(mouth);

    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.2, 0.058),
      new THREE.MeshBasicMaterial({ map: hoodieLabelTexture, transparent: false, toneMapped: false })
    );
    label.position.set(0.275, style.bottomY + (style.waistHeight || 0.13) * 0.56, 0.245);
    label.raycast = () => {};
    group.add(label);
  }

  if (style.zipper) {
    addGarmentSeam(group, [[0, 0.49, 0.17], [0, 0.05, 0.19], [0, style.bottomY + 0.05, 0.17]], ribMat, 0.008);
  }

  group.traverse((child) => {
    if (child.isMesh) child.userData.rackIndex = index;
  });

  return {
    group,
    fabricMat,
    sleeveMat,
    ribMat,
    seamMat,
    panelMat,
    patchBaseMat,
    hoodieInnerMat,
  };
}

export const LegacyRack3DSection = ({ onReady }) => {
  const { t, formatPrice, productText, colorName } = useLanguage();
  const { products, addToCart, showToast, openProductDetails } = useStore();
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const runtimeRef = useRef(null);
  const pointerRef = useRef({
    down: null,
    positions: new Map(),
    dragging: false,
    lastX: 0,
    lastY: 0,
    pinchStartDistance: 0,
    pinchStartZoom: 1,
  });

  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [selectedColorIndices, setSelectedColorIndices] = useState(
    RACK_PIECES.map((piece) => piece.defaultColorIndex)
  );
  const [selectedSize, setSelectedSize] = useState('');
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [zoomLevel, setZoomLevel] = useState(1);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const controlsRef = useRef({});
  controlsRef.current = {
    selectedIndex,
    autoSpin,
    zoomLevel,
    hoveredIndex,
    selectedColorIndices,
  };

  const getPieceProduct = (piece) =>
    products.find((product) => product.sku === piece.productSku) ||
    products[piece.productIndex] ||
    null;

  const activePiece = selectedIndex >= 0 ? RACK_PIECES[selectedIndex] : null;
  const activeProduct = activePiece ? getPieceProduct(activePiece) : null;
  const activeColorIndex =
    selectedIndex >= 0 ? selectedColorIndices[selectedIndex] : 0;
  const activeColor = activePiece?.colors[activeColorIndex];
  const sizeStock = activeProduct?.sizes?.find((item) => item.size === selectedSize);
  const canAddSelectedSize = Boolean(selectedSize) && (
    !Array.isArray(activeProduct?.sizes) ||
    activeProduct.sizes.length === 0 ||
    Boolean(sizeStock && Number(sizeStock.stock) > 0)
  );
  const allSizesOutOfStock = Array.isArray(activeProduct?.sizes) &&
    activeProduct.sizes.length > 0 &&
    activeProduct.sizes.every((entry) => Number(entry.stock) <= 0);

  useEffect(() => {
    if (selectedIndex < 0) return;
    setSelectedSize(getDefaultAvailableSize(getPieceProduct(RACK_PIECES[selectedIndex])?.sizes));
  }, [products, selectedIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return undefined;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F5F1EA');

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const homeCameraDistance = (viewportWidth, viewportHeight) => {
      const aspect = viewportWidth / viewportHeight;
      if (viewportWidth < 640) return 12;
      return aspect < 1.2 ? 8.8 : 6.2;
    };

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.82, homeCameraDistance(width, height));
    camera.lookAt(0, 0.82, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const environmentTexture = createStudioEnvironmentTexture();
    scene.environment = environmentTexture;
    scene.environmentIntensity = 0.62;

    const hemisphereLight = new THREE.HemisphereLight(0xfffcf6, 0x8b8173, 1.05);
    hemisphereLight.position.set(0, 8, 0);
    scene.add(hemisphereLight);

    const keyLight = new THREE.DirectionalLight(0xfff8ed, 2.0);
    keyLight.position.set(-3.8, 7.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.00025;
    keyLight.shadow.radius = 5;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe7edf2, 0.85);
    fillLight.position.set(5.5, 3.5, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfff4df, 1.25);
    rimLight.position.set(0, 5.5, -4.5);
    scene.add(rimLight);

    const cyclorama = new THREE.Mesh(
      createCycloramaGeometry(),
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        vertexColors: true,
        roughness: 0.94,
        metalness: 0,
        side: THREE.DoubleSide,
      })
    );
    cyclorama.receiveShadow = true;
    cyclorama.raycast = () => {};
    scene.add(cyclorama);

    const rack = new THREE.Group();
    scene.add(rack);

    const railGroup = new THREE.Group();
    rack.add(railGroup);
    const brushedSilver = new THREE.MeshPhysicalMaterial({
      color: '#c2c5c8',
      roughness: 0.27,
      metalness: 0.86,
      clearcoat: 0.32,
      clearcoatRoughness: 0.24,
      envMapIntensity: 0.9,
    });
    const frameHalfWidth = 3.35;
    const frameBottomY = -0.04;
    const baseProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.09, 0),
      new THREE.Vector2(0.2, 0.06),
      new THREE.Vector2(0.29, 0.2),
      new THREE.Vector2(0.31, 0.36),
      new THREE.Vector2(0.26, 0.55),
      new THREE.Vector2(0.18, 0.78),
      new THREE.Vector2(0.095, 1.0),
      new THREE.Vector2(0.052, 1.14),
      new THREE.Vector2(0.034, 1.2),
    ];
    [-1, 1].forEach((side) => {
      const base = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 64), brushedSilver);
      base.position.set(side * frameHalfWidth, -1.2, 0);
      base.castShadow = true;
      base.receiveShadow = true;
      railGroup.add(base);
    });

    const leftFoot = new THREE.Vector3(-frameHalfWidth, frameBottomY, 0);
    const leftShoulder = new THREE.Vector3(-frameHalfWidth, 2.25, 0);
    const leftTop = new THREE.Vector3(-frameHalfWidth + 0.55, 2.8, 0);
    const rightTop = new THREE.Vector3(frameHalfWidth - 0.55, 2.8, 0);
    const rightShoulder = new THREE.Vector3(frameHalfWidth, 2.25, 0);
    const rightFoot = new THREE.Vector3(frameHalfWidth, frameBottomY, 0);
    const archPath = new THREE.CurvePath();
    archPath.add(new THREE.LineCurve3(leftFoot, leftShoulder));
    archPath.add(
      new THREE.QuadraticBezierCurve3(
        leftShoulder,
        new THREE.Vector3(-frameHalfWidth, 2.8, 0),
        leftTop
      )
    );
    archPath.add(new THREE.LineCurve3(leftTop, rightTop));
    archPath.add(
      new THREE.QuadraticBezierCurve3(
        rightTop,
        new THREE.Vector3(frameHalfWidth, 2.8, 0),
        rightShoulder
      )
    );
    archPath.add(new THREE.LineCurve3(rightShoulder, rightFoot));
    const archRail = new THREE.Mesh(
      new THREE.TubeGeometry(archPath, 112, 0.047, 16, false),
      brushedSilver
    );
    archRail.castShadow = true;
    archRail.receiveShadow = true;
    railGroup.add(archRail);

    const hangerBarPath = new THREE.LineCurve3(
      new THREE.Vector3(-frameHalfWidth, 2.15, 0),
      new THREE.Vector3(frameHalfWidth, 2.15, 0)
    );
    const hangerBar = new THREE.Mesh(
      new THREE.TubeGeometry(hangerBarPath, 64, 0.034, 12, false),
      brushedSilver
    );
    hangerBar.castShadow = true;
    railGroup.add(hangerBar);

    const fabricBump = createFabricBumpTexture();
    const ribBump = createRibbedBumpTexture();
    const hangerMaterial = new THREE.MeshStandardMaterial({
      color: '#101112',
      roughness: 0.34,
      metalness: 0.32,
    });
    const rackItems = [];
    const hitMeshes = [];
    const spacing = 1.16;
    const startX = -((RACK_PIECES.length - 1) * spacing) / 2;

    const buildRackItem = (index) => {
      const piece = RACK_PIECES[index];
      const color = piece.colors[piece.defaultColorIndex];
      const built = buildSweatshirtMesh(
        color.hex,
        fabricBump,
        ribBump,
        hangerMaterial,
        index,
        piece.silhouette
      );
      const chosenColor = piece.colors[
        controlsRef.current.selectedColorIndices?.[index] ?? piece.defaultColorIndex
      ] || color;
      built.fabricMat.color.set(chosenColor.hex);
      built.sleeveMat.color.set(chosenColor.hex);
      built.ribMat.color.set(chosenColor.hex).multiplyScalar(0.92);
      built.seamMat.color.set(chosenColor.hex).multiplyScalar(0.78);
      built.panelMat?.color.set(chosenColor.hex).lerp(new THREE.Color('#71735c'), 0.68);
      built.patchBaseMat?.color.set(chosenColor.hex).lerp(new THREE.Color('#272926'), 0.78);
      built.hoodieInnerMat?.color.set(chosenColor.hex).lerp(new THREE.Color('#333530'), 0.72);
      const homePosition = new THREE.Vector3(startX + index * spacing, 1.23, 0);
      const homeRotation = new THREE.Euler(0, (index - 2) * 0.045, 0);
      built.group.position.copy(homePosition);
      built.group.rotation.copy(homeRotation);
      rack.add(built.group);
      built.group.traverse((child) => {
        if (child.isMesh) child.userData.rackIndex = index;
      });
      const hitProxy = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.85, 0.56),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
          colorWrite: false,
          depthWrite: false,
          side: THREE.DoubleSide,
        })
      );
      hitProxy.position.set(0, -0.04, 0.02);
      hitProxy.userData.rackIndex = index;
      built.group.add(hitProxy);
      hitMeshes.push(hitProxy);
      rackItems.push({
        ...built,
        homePosition,
        homeRotation,
      });
    };

    const runtime = {
      scene,
      camera,
      renderer,
      rack,
      railGroup,
      rackItems,
      hitMeshes,
      raycaster: new THREE.Raycaster(),
      pointer: new THREE.Vector2(),
      homeCameraDistance: homeCameraDistance(width, height),
      isMobile: width < 640,
      rotationX: 0.05,
      rotationY: 0,
      velocityX: 0,
      velocityY: 0,
    };
    runtimeRef.current = runtime;

    const resize = () => {
      const nextWidth = container.clientWidth || window.innerWidth;
      const nextHeight = container.clientHeight || window.innerHeight;
      runtime.camera.aspect = nextWidth / nextHeight;
      runtime.homeCameraDistance = homeCameraDistance(nextWidth, nextHeight);
      runtime.isMobile = nextWidth < 640;
      runtime.rack.scale.x =
        runtime.isMobile && controlsRef.current.selectedIndex < 0 ? 0.68 : 1;
      runtime.camera.updateProjectionMatrix();
      runtime.renderer.setSize(nextWidth, nextHeight);
    };

    resize();
    window.addEventListener('resize', resize);

    const handleCanvasWheel = (event) => {
      if (controlsRef.current.selectedIndex < 0) return;
      event.preventDefault();
      setZoomLevel((current) =>
        clamp(current - event.deltaY * 0.0012, 0.65, 1.85)
      );
    };
    canvas.addEventListener('wheel', handleCanvasWheel, { passive: false });

    const clock = new THREE.Clock();
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reduceMotion = Boolean(motionQuery?.matches);
    setPrefersReducedMotion(reduceMotion);
    const handleMotionPreferenceChange = (event) => {
      reduceMotion = event.matches;
      setPrefersReducedMotion(event.matches);
      if (event.matches) {
        setAutoSpin(false);
        runtime.velocityX = 0;
        runtime.velocityY = 0;
      }
    };
    if (motionQuery?.addEventListener) {
      motionQuery.addEventListener('change', handleMotionPreferenceChange);
    } else {
      motionQuery?.addListener?.(handleMotionPreferenceChange);
    }
    let frameId = 0;
    let initFrameId = 0;
    let nextRackItemIndex = 0;
    const hasIntersectionObserver = typeof IntersectionObserver !== 'undefined';
    let isIntersecting = !hasIntersectionObserver;
    let disposed = false;
    const section = sectionRef.current || container;
    const isPageHidden = () => document.visibilityState === 'hidden';
    const shouldRender = () => !disposed && isIntersecting && !isPageHidden();
    const scheduleRender = () => {
      if (shouldRender() && !frameId) {
        frameId = requestAnimationFrame(animate);
      }
    };
    const stopRender = () => {
      if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };
    const animate = () => {
      frameId = 0;
      if (!shouldRender()) return;
      const controls = controlsRef.current;
      const isInspecting = controls.selectedIndex >= 0;
      const elapsed = clock.getElapsedTime();
      const pointer = pointerRef.current;

      runtime.rack.scale.x =
        runtime.isMobile && !isInspecting ? 0.68 : 1;
      runtime.camera.position.z +=
        ((isInspecting ? (runtime.isMobile ? 7.3 : 6.8) : runtime.homeCameraDistance) -
          runtime.camera.position.z) *
        0.08;
      runtime.railGroup.position.y +=
        ((isInspecting ? -4.2 : 0) - runtime.railGroup.position.y) * 0.08;

      rackItems.forEach((item, index) => {
        const isSelected = isInspecting && index === controls.selectedIndex;
        const isHovered = !isInspecting && index === controls.hoveredIndex;

        if (isSelected) {
          if (!pointer.dragging) {
            if (controls.autoSpin && !reduceMotion) {
              runtime.rotationY += 0.015;
            } else if (reduceMotion) {
              runtime.velocityX = 0;
              runtime.velocityY = 0;
            } else {
              runtime.rotationY += runtime.velocityY;
              runtime.rotationX = clamp(runtime.rotationX + runtime.velocityX, -1.15, 1.15);
              runtime.velocityY *= 0.92;
              runtime.velocityX *= 0.92;
            }
          }

          item.group.position.lerp(
            new THREE.Vector3(0, 1.2, 2.55),
            0.11
          );
          item.group.rotation.x += (runtime.rotationX - item.group.rotation.x) * 0.18;
          item.group.rotation.y += (runtime.rotationY - item.group.rotation.y) * 0.18;
          item.group.rotation.z += (0 - item.group.rotation.z) * 0.15;

          const scale = 1.1 * controls.zoomLevel;
          item.group.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.14);
          return;
        }

        const swayZ = reduceMotion ? 0 : Math.sin(elapsed * 1.15 + index * 0.9) * 0.025;
        const swayY = reduceMotion ? 0 : Math.sin(elapsed * 0.9 + index * 1.1) * 0.035;
        const recedeZ = isInspecting ? -3 : isHovered ? 0.55 : 0;
        const recedeY = isInspecting ? -1 : isHovered ? 0.14 : 0;
        const targetPosition = new THREE.Vector3(
          item.homePosition.x * (isInspecting ? 1.35 : 1),
          item.homePosition.y + recedeY,
          item.homePosition.z + swayZ + recedeZ
        );
        item.group.position.lerp(targetPosition, 0.11);
        item.group.rotation.x += (item.homeRotation.x - item.group.rotation.x) * 0.12;
        item.group.rotation.y +=
          (item.homeRotation.y + swayY + (isHovered ? 0.22 : 0) - item.group.rotation.y) *
          0.12;
        item.group.rotation.z += (item.homeRotation.z - item.group.rotation.z) * 0.12;
        const scale = isInspecting ? 0.62 : isHovered ? 1.07 : 1;
        item.group.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.12);
      });

      runtime.renderer.render(runtime.scene, runtime.camera);
      scheduleRender();
    };

    const observer = !hasIntersectionObserver
      ? null
      : new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        isIntersecting = entry.isIntersecting;
        if (isIntersecting) scheduleRender();
        else stopRender();
      });
    if (observer && section) observer.observe(section);
    const handleVisibilityChange = () => {
      if (isPageHidden()) stopRender();
      else scheduleRender();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    scheduleRender();
    const initializeRackPiece = () => {
      if (nextRackItemIndex >= RACK_PIECES.length) return;
      buildRackItem(nextRackItemIndex);
      nextRackItemIndex += 1;
      if (nextRackItemIndex < RACK_PIECES.length) {
        initFrameId = requestAnimationFrame(initializeRackPiece);
      } else {
        if (shouldRender()) runtime.renderer.render(runtime.scene, runtime.camera);
        onReady?.();
      }
    };
    initFrameId = requestAnimationFrame(initializeRackPiece);

    return () => {
      disposed = true;
      stopRender();
      cancelAnimationFrame(initFrameId);
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (motionQuery?.removeEventListener) {
        motionQuery.removeEventListener('change', handleMotionPreferenceChange);
      } else {
        motionQuery?.removeListener?.(handleMotionPreferenceChange);
      }
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('wheel', handleCanvasWheel);
      const materialTextures = new Set();
      scene.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((material) => {
          if (material.map) materialTextures.add(material.map);
          material.dispose();
        });
      });
      materialTextures.forEach((texture) => texture.dispose());
      fabricBump.dispose();
      ribBump.dispose();
      environmentTexture.dispose();
      renderer.dispose();
      runtimeRef.current = null;
    };
  }, []);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;

    runtime.rackItems.forEach((item, index) => {
      const color = RACK_PIECES[index].colors[selectedColorIndices[index]];
      if (!color) return;
      item.fabricMat.color.set(color.hex);
      item.sleeveMat.color.set(color.hex);
      item.ribMat.color.set(color.hex).multiplyScalar(0.92);
      item.seamMat.color.set(color.hex).multiplyScalar(0.78);
      item.panelMat?.color.set(color.hex).lerp(new THREE.Color('#71735c'), 0.68);
      item.patchBaseMat?.color.set(color.hex).lerp(new THREE.Color('#272926'), 0.78);
      item.hoodieInnerMat?.color.set(color.hex).lerp(new THREE.Color('#333530'), 0.72);
    });
  }, [selectedColorIndices]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (sizeGuideOpen) {
          setSizeGuideOpen(false);
        } else if (controlsRef.current.selectedIndex >= 0) {
          setSelectedIndex(-1);
          setAutoSpin(false);
        }
      } else if (controlsRef.current.selectedIndex >= 0 && event.key === 'ArrowRight') {
        selectPiece((controlsRef.current.selectedIndex + 1) % RACK_PIECES.length);
      } else if (controlsRef.current.selectedIndex >= 0 && event.key === 'ArrowLeft') {
        selectPiece(
          (controlsRef.current.selectedIndex - 1 + RACK_PIECES.length) %
            RACK_PIECES.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sizeGuideOpen]);

  const selectPiece = (index) => {
    const piece = RACK_PIECES[index];
    if (!piece) return;
    const runtime = runtimeRef.current;
    if (runtime) {
      runtime.rotationX = 0.05;
      runtime.rotationY = 0;
      runtime.velocityX = 0;
      runtime.velocityY = 0;
    }
    pointerRef.current.dragging = false;
    setSelectedIndex(index);
    setDetailsExpanded(false);
    setSelectedColorIndices((current) =>
      current.map((colorIndex, pieceIndex) =>
        pieceIndex === index ? piece.defaultColorIndex : colorIndex
      )
    );
    setSelectedSize(getDefaultAvailableSize(getPieceProduct(piece)?.sizes));
    setAutoSpin(false);
    setZoomLevel(1);
    setHoveredIndex(-1);
  };

  const closeInspector = () => {
    setSelectedIndex(-1);
    setDetailsExpanded(false);
    setAutoSpin(false);
    setZoomLevel(1);
    pointerRef.current.dragging = false;
    pointerRef.current.down = null;
  };

  const hitTest = (clientX, clientY) => {
    const runtime = runtimeRef.current;
    const canvas = canvasRef.current;
    if (!runtime || !canvas) return -1;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    runtime.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    runtime.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    runtime.raycaster.setFromCamera(runtime.pointer, runtime.camera);
    const intersections = runtime.raycaster.intersectObjects(runtime.hitMeshes, false);
    return intersections[0]?.object.userData.rackIndex ?? -1;
  };

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const pointer = pointerRef.current;
    pointer.positions.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (controlsRef.current.selectedIndex < 0) {
      pointer.down = { x: event.clientX, y: event.clientY };
      return;
    }

    setAutoSpin(false);
    if (pointer.positions.size >= 2) {
      const points = Array.from(pointer.positions.values());
      pointer.pinchStartDistance = Math.hypot(
        points[0].x - points[1].x,
        points[0].y - points[1].y
      );
      pointer.pinchStartZoom = controlsRef.current.zoomLevel;
      pointer.dragging = false;
    } else {
      pointer.dragging = true;
      pointer.lastX = event.clientX;
      pointer.lastY = event.clientY;
      const runtime = runtimeRef.current;
      if (runtime) {
        runtime.velocityX = 0;
        runtime.velocityY = 0;
      }
    }
  };

  const handlePointerMove = (event) => {
    const pointer = pointerRef.current;
    const previousPosition = pointer.positions.get(event.pointerId);
    if (previousPosition) {
      pointer.positions.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }

    if (controlsRef.current.selectedIndex >= 0 && pointer.positions.size >= 2) {
      const points = Array.from(pointer.positions.values());
      const distance = Math.hypot(
        points[0].x - points[1].x,
        points[0].y - points[1].y
      );
      if (pointer.pinchStartDistance > 0) {
        setZoomLevel(
          clamp(
            pointer.pinchStartZoom * (distance / pointer.pinchStartDistance),
            0.65,
            1.85
          )
        );
      }
      return;
    }

    if (controlsRef.current.selectedIndex >= 0 && pointer.dragging) {
      const dx = event.clientX - pointer.lastX;
      const dy = event.clientY - pointer.lastY;
      pointer.lastX = event.clientX;
      pointer.lastY = event.clientY;
      const runtime = runtimeRef.current;
      if (runtime) {
        const speed = 0.0085;
        runtime.rotationY += dx * speed;
        runtime.rotationX = clamp(runtime.rotationX + dy * speed, -1.15, 1.15);
        runtime.velocityY = dx * speed * 0.75;
        runtime.velocityX = dy * speed * 0.65;
      }
      return;
    }

    if (controlsRef.current.selectedIndex < 0) {
      const hitIndex = hitTest(event.clientX, event.clientY);
      event.currentTarget.style.cursor = hitIndex >= 0 ? 'pointer' : 'grab';
      setHoveredIndex((current) => (current === hitIndex ? current : hitIndex));
    }
  };

  const handlePointerUp = (event) => {
    const pointer = pointerRef.current;
    const wasInspecting = controlsRef.current.selectedIndex >= 0;
    const start = pointer.down;
    pointer.positions.delete(event.pointerId);

    if (wasInspecting) {
      pointer.dragging = false;
      pointer.pinchStartDistance = 0;
    } else if (start) {
      const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
      if (distance < 7) {
        const hitIndex = hitTest(event.clientX, event.clientY);
        if (hitIndex >= 0) selectPiece(hitIndex);
      }
    }

    pointer.down = null;
  };

  const handleColorSelect = (colorIndex) => {
    setSelectedColorIndices((current) =>
      current.map((value, index) =>
        index === selectedIndex ? colorIndex : value
      )
    );
    setSelectedSize(getDefaultAvailableSize(activeProduct?.sizes));
  };

  const handleAddToCart = () => {
    if (!activeProduct || !activePiece || !activeColor) {
      showToast(t('This rack piece is not available'));
      return;
    }
    if (!canAddSelectedSize) {
      showToast(t('{{size}} is currently out of stock', { size: selectedSize }));
      return;
    }

    addToCart(activeProduct, selectedSize, 1, {
      colorName: activeColor.name,
      colorHex: activeColor.hex,
    });
  };

  const handleZoom = (delta) => {
    setZoomLevel((current) => clamp(current + delta, 0.65, 1.85));
  };

  const activeSizes = Array.isArray(activeProduct?.sizes)
    ? activeProduct.sizes
    : null;

  return (
    <section
      ref={sectionRef}
      aria-label={t('Interactive 3D clothing rack')}
      className="relative h-screen min-h-[640px] overflow-hidden bg-[#F5F1EA]"
      style={{ height: '100svh' }}
    >
      <canvas
        ref={canvasRef}
        dir="ltr"
        aria-label={t('Five garments on the 3D atelier rack')}
        className="rack-canvas absolute inset-0 h-full w-full"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          if (!pointerRef.current.dragging) setHoveredIndex(-1);
        }}
      />

      <div className="pointer-events-none absolute inset-x-0 top-24 z-10 px-4 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#77736C] sm:text-[11px]">
          {t('AUTUMN / WINTER • 3D RACK COLLECTION')}
        </p>
      </div>

      {selectedIndex < 0 ? (
        <div className="absolute inset-x-0 bottom-5 z-20 flex flex-col items-center gap-3 px-3">
          <div className="flex items-center gap-1 rounded-full border border-[#141413]/10 bg-[#F5F1EA]/90 p-1.5 shadow-lg backdrop-blur-md">
            {RACK_PIECES.map((piece, index) => (
              <button
                key={piece.code}
                type="button"
                onClick={() => selectPiece(index)}
                aria-label={t('Inspect piece {{code}}', { code: piece.code })}
                className="flex min-h-9 items-center gap-1.5 rounded-full px-2.5 text-[10px] font-bold text-[#292825] transition hover:bg-white sm:px-3"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-[#141413]/20"
                  style={{ backgroundColor: piece.colors[piece.defaultColorIndex].hex }}
                />
                <span>{String(index + 1).padStart(2, '0')}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#77736C] transition hover:text-[#141413]"
          >
            {t('Explore the Atelier')}
            <span aria-hidden="true" className="text-sm">⌄</span>
          </button>
        </div>
      ) : (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-[5.25rem] z-30 flex items-start justify-between gap-2 px-2 sm:top-[5.75rem] sm:gap-3 sm:px-8">
            <div className="pointer-events-auto flex min-w-0 max-w-[calc(100%-3rem)] flex-wrap items-center gap-1 rounded-2xl border border-[#141413]/10 bg-[#F5F1EA]/90 p-1 shadow-md backdrop-blur-md sm:gap-2 sm:rounded-full sm:p-1.5">
              <span className="hidden items-center gap-1.5 px-2 text-[10px] font-semibold text-[#4E4B45] sm:inline-flex">
                <span aria-hidden="true">◉</span>
                {t('Drag 360° • Scroll to zoom')}
              </span>
              <button
                type="button"
                onClick={() => setAutoSpin((current) => !current)}
                disabled={prefersReducedMotion}
                aria-pressed={autoSpin}
                title={t(prefersReducedMotion ? 'Automatic rotation is disabled by reduced motion preference' : 'Toggle automatic 360-degree rotation')}
                className={`flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 text-[9px] font-bold transition disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-[10px] ${
                  autoSpin
                    ? 'bg-[#141413] text-[#F5F1EA]'
                    : 'bg-[#EDE7DC] text-[#141413]'
                }`}
              >
                <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7v5h-5M4 17v-5h5m10-1a7 7 0 0 0-12.1-3L4 10m16 4-2.9 2A7 7 0 0 1 5 13" />
                </svg>
                {t('Auto rotate')}
              </button>
              <button
                type="button"
                onClick={() => handleZoom(-0.15)}
                aria-label={t('Zoom out')}
                title={t('Zoom out')}
                className="h-11 w-11 shrink-0 rounded-full border border-[#141413]/10 bg-[#EDE7DC] text-base font-bold hover:bg-white"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => handleZoom(0.15)}
                aria-label={t('Zoom in')}
                title={t('Zoom in')}
                className="h-11 w-11 shrink-0 rounded-full border border-[#141413]/10 bg-[#EDE7DC] text-base font-bold hover:bg-white"
              >
                +
              </button>
              <button
                type="button"
                aria-label={t('Reset rotation and zoom')}
                title={t('Reset rotation and zoom')}
                onClick={() => {
                  const runtime = runtimeRef.current;
                  if (runtime) {
                    runtime.rotationX = 0.05;
                    runtime.rotationY = 0;
                    runtime.velocityX = 0;
                    runtime.velocityY = 0;
                  }
                  setZoomLevel(1);
                  setAutoSpin(false);
                }}
                className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#141413]/10 bg-[#EDE7DC] px-2.5 py-2 text-[9px] font-bold hover:bg-white sm:px-3 sm:text-[10px]"
              >
                <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M5.6 15a7 7 0 1 0 .7-7.2L4 9m8-1v4l2.5 1.5" />
                </svg>
                {t('Reset')}
              </button>
            </div>

            <button
              type="button"
              onClick={closeInspector}
              aria-label={t('Close 3D view')}
              title={t('Close 3D view')}
              className="pointer-events-auto flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-full bg-[#141413] px-3 text-sm font-semibold text-[#F5F1EA] shadow-lg transition hover:scale-105 hover:bg-neutral-800"
            >
              ×
            </button>
          </div>

          <div className="pointer-events-none absolute inset-x-0 top-[48%] z-30 -translate-y-1/2 px-3 sm:px-8">
            <div dir="ltr" className="mx-auto flex max-w-5xl items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  selectPiece((selectedIndex - 1 + RACK_PIECES.length) % RACK_PIECES.length)
                }
                aria-label={t('Previous garment')}
                className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#141413]/10 bg-[#F5F1EA]/90 text-2xl text-[#141413] shadow-md backdrop-blur hover:bg-white"
              >
                <span dir="ltr">‹</span>
              </button>
              <button
                type="button"
                onClick={() => selectPiece((selectedIndex + 1) % RACK_PIECES.length)}
                aria-label={t('Next garment')}
                className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#141413]/10 bg-[#F5F1EA]/90 text-2xl text-[#141413] shadow-md backdrop-blur hover:bg-white"
              >
                <span dir="ltr">›</span>
              </button>
            </div>
          </div>

          <div
            role="dialog"
            aria-modal="false"
            aria-label={t('Garment details')}
            className="absolute inset-x-0 bottom-3 z-30 px-3 sm:bottom-5 sm:px-6"
          >
            <div className={`mx-auto min-w-0 max-w-xl overflow-y-auto rounded-3xl border border-[#141413]/10 bg-[#F5F1EA]/95 p-3 shadow-2xl shadow-black/15 backdrop-blur-xl transition-[max-height] duration-300 ease-out sm:p-4 ${detailsExpanded ? 'max-h-[calc(100svh-7rem)]' : allSizesOutOfStock ? 'max-h-[210px]' : 'max-h-[190px]'}`}>
              <div className="border-b border-[#141413]/10 pb-2.5 sm:pb-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#77736C]">
                      <bdi dir="ltr">{activePiece.code}</bdi>
                    </span>
                    <h2 className="atelier-serif mt-0.5 line-clamp-1 text-lg font-bold leading-tight text-[#141413] sm:text-2xl">
                      {productText(activeProduct, 'title') || t('Atelier Garment')}
                    </h2>
                    <button
                      type="button"
                      onClick={() => openProductDetails(activeProduct, { colors: activePiece.colors })}
                      className={`mt-1 min-h-11 items-center text-[9px] font-semibold uppercase tracking-[0.15em] text-[#77736C] underline underline-offset-2 transition hover:text-[#141413] ${detailsExpanded ? 'inline-flex' : 'hidden'}`}
                    >
                      {t('View full details')}
                    </button>
                  </div>
                  <bdi dir="ltr" className="shrink-0 pt-1 text-lg font-extrabold tabular-nums text-[#141413] sm:text-xl">
                    {formatPrice(activeProduct?.price)}
                  </bdi>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailsExpanded((expanded) => !expanded)}
                  aria-expanded={detailsExpanded}
                  className="mt-1 flex min-h-11 w-full items-center justify-between text-left text-[10px] font-semibold uppercase tracking-[0.15em] text-[#4E4B45]"
                >
                  <span>{detailsExpanded ? t('Hide details') : t('View details / Select size')}</span>
                  <span aria-hidden="true" className={`text-base transition-transform duration-300 ${detailsExpanded ? 'rotate-180' : ''}`}>⌄</span>
                </button>
              </div>

              <div className={`${detailsExpanded ? 'mt-3.5 grid' : 'hidden'} min-w-0 grid-cols-1 items-start gap-3.5 sm:mt-3.5 sm:grid-cols-2 sm:gap-5`}>
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#77736C]">
                        {t('Size')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSizeGuideOpen(true)}
                        className="inline-flex min-h-11 items-center px-2 text-[10px] font-semibold text-[#77736C] underline underline-offset-2 hover:text-[#141413]"
                      >
                        {t('Size Guide')}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SIZE_OPTIONS.map((size) => {
                      const stock = activeSizes?.find((item) => item.size === size)?.stock;
                      const available = activeSizes
                        ? Number(stock) > 0
                        : true;
                      return (
                        <button
                          key={size}
                          type="button"
                          disabled={!available}
                          aria-pressed={selectedSize === size}
                          aria-label={available ? size : t('{{size}}, out of stock', { size })}
                          onClick={() => setSelectedSize(size)}
                          className={`min-h-11 rounded-xl border text-[11px] font-bold transition ${
                            selectedSize === size
                              ? 'border-[#141413] bg-[#141413] text-[#F5F1EA]'
                              : 'border-[#141413]/10 bg-[#EDE7DC] text-[#141413] hover:border-[#141413]/40'
                          } disabled:cursor-not-allowed disabled:border-[#141413]/25 disabled:bg-[#E3DDD2] disabled:text-[#4E4B45]`}
                        >
                          <bdi dir="ltr" className={`block ${!available ? 'line-through' : ''}`}>{size}</bdi>
                          {!available && <span className="stock-label mt-0.5 block whitespace-nowrap text-[7px] font-medium text-[#6E6A63]">{t('Sold out')}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#77736C]">
                      {t('Color')}
                    </span>
                    <span className="max-w-full truncate text-[10px] font-semibold">
                      {colorName(activeColor)}
                    </span>
                  </div>
                  <div className="flex min-h-9 items-center gap-2.5">
                    {activePiece.colors.map((color, colorIndex) => (
                      <button
                        key={color.name}
                        type="button"
                        title={colorName(color)}
                        aria-label={colorName(color)}
                        aria-pressed={activeColorIndex === colorIndex}
                        onClick={() => handleColorSelect(colorIndex)}
                        className={`h-11 w-11 rounded-full p-1 transition ${
                          activeColorIndex === colorIndex
                            ? 'scale-110 ring-2 ring-[#F5F1EA] ring-offset-2 ring-offset-[#141413]'
                            : 'border border-[#141413]/20 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!canAddSelectedSize}
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#141413] px-5 text-sm font-bold tracking-wide text-[#F5F1EA] shadow-lg transition hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                  />
                </svg>
                {t('Add to Bag')}
              </button>
              {allSizesOutOfStock && (
                <p role="status" className="mt-2 text-center text-xs font-medium text-[#6E6A63]">
                  {t('All sizes are currently out of stock')}
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#141413]/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSizeGuideOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            className="w-full max-w-md rounded-3xl border border-[#141413]/10 bg-[#F5F1EA] p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#141413]/10 pb-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#77736C]">
                  {t('Boxy relaxed fit')}
                </p>
                <h2 id="size-guide-title" className="atelier-serif text-2xl font-bold">
                  {t('Size Guide (cm)')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label={t('Close size guide')}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EDE7DC] text-lg hover:bg-[#141413] hover:text-[#F5F1EA]"
              >
                ×
              </button>
            </div>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-[#141413]/10">
              <table className="w-full min-w-[320px] text-left text-xs">
                <thead className="bg-[#EDE7DC] text-[10px] uppercase tracking-wider">
                  <tr>
                    <th className="px-3 py-2.5">{t('Size')}</th>
                      <th className="px-3 py-2.5">{t('Chest')}</th>
                      <th className="px-3 py-2.5">{t('Length')}</th>
                      <th className="px-3 py-2.5">{t('Sleeve')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141413]/10 tabular-nums">
                  {[
                    ['M', '60', '69', '62'],
                    ['L', '63', '71', '63.5'],
                    ['XL', '66', '73', '65'],
                    ['XXL', '69', '75', '66.5'],
                  ].map(([size, chest, length, sleeve]) => (
                    <tr key={size}>
                      <td className="px-3 py-2.5 font-bold"><bdi dir="ltr">{size}</bdi></td>
                      <td className="px-3 py-2.5"><bdi dir="ltr">{chest} cm</bdi></td>
                      <td className="px-3 py-2.5"><bdi dir="ltr">{length} cm</bdi></td>
                      <td className="px-3 py-2.5"><bdi dir="ltr">{sleeve} cm</bdi></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

   ========================================================================== */
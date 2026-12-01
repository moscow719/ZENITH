// 1. SWEATSHIRT CATALOG DATA (5 Sweatshirts on the Rack)
    // =========================================================================
    const SIZES = ['M', 'L', 'XL', 'XXL'];

    // Full Catalog Items: Map all 8 local apparel images with a neutral error fallback
    const catalogProducts = [
      {
        id: 'sw-1',
        sku: 'AW • 01',
        name: 'The Boston Cream Crewneck',
        category: 'Sweatshirts',
        price: 135,
        colorName: 'Cream Oat',
        colorHex: '#DDD4C3',
        frontImage: 'image_e98ef4.jpg',
        backImage: 'image_e991f6.jpg',
        frontTag: '460 GSM CREWNECK',
        backDetail: 'Dropped shoulder • signature sleeve & side print',
        rackIndex: 0
      },
      {
        id: 'sw-2',
        sku: 'AW • 02',
        name: 'Slate Mist Polo Sweatshirt',
        category: 'Sweatshirts',
        price: 145,
        colorName: 'Slate Mist',
        colorHex: '#6F7B85',
        frontImage: 'image_e9389f.jpg',
        backImage: 'image_e991f8.jpg',
        frontTag: 'POLO COLLAR FLEECE',
        backDetail: 'Relaxed boxy drape • structured collar & ribbed cuffs',
        rackIndex: 1
      },
      {
        id: 'hd-1',
        sku: 'AW • 06',
        name: 'Espresso Studio Hoodie',
        category: 'Hoodies',
        price: 165,
        colorName: 'Espresso Brown',
        colorHex: '#4A3831',
        frontImage: 'image_e98eb2.jpg',
        backImage: 'image_e93880.jpg',
        frontTag: '500 GSM HOODIE',
        backDetail: 'Boxy dropped shoulders • minimalist chest mark & pouch pocket',
        rackIndex: null
      },
      {
        id: 'hd-2',
        sku: 'AW • 07',
        name: 'Burgundy Velvet Pullover Hoodie',
        category: 'Hoodies',
        price: 175,
        colorName: 'Deep Burgundy',
        colorHex: '#4A252B',
        frontImage: 'image_e93c62.jpg',
        backImage: 'image_e991f7.jpg',
        frontTag: 'HEAVYWEIGHT HOODIE',
        backDetail: 'Rich wine-toned fleece • structured double-lined hood',
        rackIndex: null
      },
      {
        id: 'sw-3',
        sku: 'AW • 03',
        name: 'Crimson Tribal Graphic Crew',
        category: 'Sweatshirts',
        price: 155,
        colorName: 'Crimson Wine',
        colorHex: '#5E1E24',
        frontImage: 'image_e991f7.jpg',
        backImage: 'image_e991f8.jpg',
        frontTag: 'STATEMENT FLEECE',
        backDetail: 'Bold cream tribal motif • heavyweight ribbed hem & cuffs',
        rackIndex: 2
      },
      {
        id: 'es-1',
        sku: 'AW • 08',
        name: 'Varsity Stripe Knit Pullover',
        category: 'Essentials',
        price: 150,
        colorName: 'Ivory & Burgundy',
        colorHex: '#EAE4D7',
        frontImage: 'image_e991f6.jpg',
        backImage: 'image_e991f7.jpg',
        frontTag: 'KNIT ESSENTIAL',
        backDetail: 'Contrast burgundy collar & sleeve stripes • relaxed knit fit',
        rackIndex: null
      },
      {
        id: 'sw-4',
        sku: 'AW • 04',
        name: 'Sandstone Boxy Sweatshirt',
        category: 'Sweatshirts',
        price: 140,
        colorName: 'Sandstone',
        colorHex: '#C6B79E',
        frontImage: 'image_e98ef4.jpg',
        backImage: 'image_e93880.jpg',
        frontTag: 'BOXY SWEATSHIRT',
        backDetail: 'Relaxed boxy fit • clean ribbed finish',
        rackIndex: 3
      },
      {
        id: 'sw-5',
        sku: 'AW • 05',
        name: 'Espresso Studio Crew',
        category: 'Sweatshirts',
        price: 155,
        colorName: 'Espresso Bark',
        colorHex: '#3B2B23',
        frontImage: 'image_e98eb2.jpg',
        backImage: 'image_e991f7.jpg',
        frontTag: 'STUDIO CREW',
        backDetail: 'Heavyweight crewneck • relaxed everyday silhouette',
        rackIndex: 4
      }
    ];

    let activeCatalogCategory = 'All';
    let wishlistIds = [];
    try {
      wishlistIds = JSON.parse(localStorage.getItem('atelier_wishlist') || '[]');
    } catch (e) {
      wishlistIds = [];
    }

    function toggleWishlist(productId, event) {
      if (event) event.stopPropagation();
      const idx = wishlistIds.indexOf(productId);
      if (idx > -1) {
        wishlistIds.splice(idx, 1);
        showToast('Removed from saved pieces');
      } else {
        wishlistIds.push(productId);
        showToast('Saved to your wishlist ♥');
      }
      try {
        localStorage.setItem('atelier_wishlist', JSON.stringify(wishlistIds));
      } catch (e) {}
      renderCatalogFilters();
      renderCatalogGrid();
    }

    function renderCatalogFilters() {
      const categories = ['All', 'Saved', 'Hoodies', 'Sweatshirts', 'Outerwear', 'Essentials'];
      const container = document.getElementById('catalogFilterTabs');
      if (!container) return;
      container.innerHTML = categories
        .map(
          (cat) => `
          <button
            onclick="activeCatalogCategory='${cat}'; renderCatalogFilters(); renderCatalogGrid();"
            class="px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              activeCatalogCategory === cat
                ? 'bg-[#141413] text-[#F5F1EA]'
                : 'text-[#141413]/75 hover:bg-[#141413]/10'
            }"
          >
            ${cat === 'Saved' ? `Saved (${wishlistIds.length})` : cat}
          </button>
        `
        )
        .join('');
    }

    function handleCatalogImageError(image) {
      image.onerror = null;
      const fallbackSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750"><defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#EDE7DC"/><stop offset="1" stop-color="#DDD4C3"/></linearGradient></defs><rect width="600" height="750" fill="url(#bg)"/></svg>';
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fallbackSvg)}`;
      image.parentElement?.classList.add('catalog-image-fallback');
    }

    function toggleCatalogImageSwap(button, event) {
      event.stopPropagation();
      const card = button.closest('.catalog-card');
      if (!card) return;
      const isSwapped = card.classList.toggle('is-swapped');
      button.setAttribute('aria-pressed', String(isSwapped));
      button.setAttribute('aria-label', isSwapped ? 'Show front image' : 'Show secondary image');
    }

    function renderCatalogGrid() {
      const grid = document.getElementById('catalogProductsGrid');
      const sortVal = document.getElementById('catalogSortSelect')?.value || 'featured';
      if (!grid) return;

      let items = catalogProducts.filter((p) => {
        if (activeCatalogCategory === 'All') return true;
        if (activeCatalogCategory === 'Saved') return wishlistIds.includes(p.id);
        return p.category === activeCatalogCategory;
      });

      if (sortVal === 'price-asc') {
        items = [...items].sort((a, b) => a.price - b.price);
      } else if (sortVal === 'price-desc') {
        items = [...items].sort((a, b) => b.price - a.price);
      }

      if (items.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full py-16 text-center rounded-3xl bg-[#EDE7DC]/50 border border-[#141413]/10">
            <p class="font-serifLux italic text-2xl text-[#141413]">No saved pieces yet</p>
            <p class="text-xs text-[#6E6A63] mt-1">Tap the heart icon (♡) on any piece to keep it here.</p>
          </div>
        `;
        return;
      }

      grid.innerHTML = items
        .map((item) => {
          const isSaved = wishlistIds.includes(item.id);
          return `
            <article class="catalog-card group rounded-3xl bg-[#EDE7DC]/65 border border-[#141413]/12 overflow-hidden flex flex-col justify-between transition-shadow hover:shadow-xl">
              <div class="p-4">
                <!-- Hover Swap Visual Frame with Real/Configurable Product Photos -->
                <div class="relative w-full aspect-[4/5] rounded-2xl overflow-hidden border border-[#141413]/10" style="background-color: ${item.colorHex};">
                  <!-- Wishlist Heart Button -->
                  <button
                    type="button"
                    onclick="toggleWishlist('${item.id}', event)"
                    aria-label="Save to wishlist"
                    class="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-[#F5F1EA]/90 hover:bg-[#141413] text-[#141413] hover:text-[#F5F1EA] flex items-center justify-center text-xs font-bold shadow-xs transition cursor-pointer"
                  >
                    ${isSaved ? '♥' : '♡'}
                  </button>

                  <button
                    type="button"
                    onclick="toggleCatalogImageSwap(this, event)"
                    aria-label="Show secondary image"
                    aria-pressed="false"
                    class="catalog-swap-toggle absolute top-3 left-3 z-20 min-h-10 px-3 py-1.5 rounded-full bg-[#F5F1EA]/90 text-[#141413] text-[10px] font-bold shadow-sm transition hover:bg-white"
                  >
                    ↻ View
                  </button>

                  <!-- Front Photo -->
                  <img
                    src="${item.frontImage}"
                    alt="${item.name} front view"
                    loading="lazy"
                    decoding="async"
                    onerror="handleCatalogImageError(this)"
                    class="swap-front absolute inset-0 w-full h-full object-cover object-top"
                  />

                  <!-- Secondary Photo + Quick Actions (Revealed on Hover or Tap) -->
                  <div class="swap-back opacity-0 scale-105 absolute inset-0 w-full h-full">
                    <img
                      src="${item.backImage}"
                      alt="${item.name} secondary view"
                      loading="lazy"
                      decoding="async"
                      onerror="handleCatalogImageError(this)"
                      class="w-full h-full object-cover object-top"
                    />
                    <div class="absolute inset-0 bg-[#141413]/75 p-4 flex flex-col justify-end text-[#F5F1EA]">
                      <span class="text-[10px] uppercase tracking-[0.2em] text-[#F5F1EA]/70 font-bold mb-1">${item.frontTag}</span>
                      <p class="text-xs leading-snug mb-3 text-[#F5F1EA]/95">${item.backDetail}</p>
                      <div class="flex items-center justify-between gap-2">
                        ${
                          item.rackIndex !== null
                            ? `<button onclick="event.stopPropagation(); switchPage('home'); jumpToRackItem(${item.rackIndex});" class="px-3 py-1.5 rounded-full bg-[#F5F1EA] text-[#141413] text-[10px] font-bold cursor-pointer">View in 3D</button>`
                            : `<span class="text-[10px] uppercase tracking-wider text-[#F5F1EA]/75">Sizes M – XXL</span>`
                        }
                        <button
                          onclick="event.stopPropagation(); quickAddCatalogItem('${item.id}')"
                          class="px-3 py-1.5 rounded-full bg-[#EDE7DC] hover:bg-white text-[#141413] text-[10px] font-extrabold cursor-pointer"
                        >
                          + Add (L)
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="mt-4 flex items-start justify-between gap-2">
                  <div class="min-w-0 flex-1">
                    <span class="text-[10px] uppercase tracking-widest text-[#6E6A63] font-bold">${item.category}</span>
                    <h3 class="font-serifLux text-xl font-bold text-[#141413] leading-tight mt-0.5">${item.name}</h3>
                  </div>
                  <span class="shrink-0 text-sm font-extrabold text-[#141413] tabular-nums">$${item.price}</span>
                </div>
              </div>

              <div class="px-4 pb-4">
                <button
                  onclick="quickAddCatalogItem('${item.id}')"
                  class="w-full py-2.5 rounded-xl bg-[#141413] hover:bg-neutral-800 text-[#F5F1EA] text-xs font-bold tracking-wide transition cursor-pointer"
                >
                  Add to Bag • $${item.price}
                </button>
              </div>
            </article>
          `;
        })
        .join('');
    }

    function quickAddCatalogItem(productId) {
      const product = catalogProducts.find((p) => p.id === productId);
      if (!product) return;
      addItemToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        size: 'L',
        colorName: product.colorName,
        colorHex: product.colorHex,
      });
      showToast(`Added ${product.name} (L)`);
    }

    // =========================================================================

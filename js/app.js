// 2. PAGE NAVIGATION & SCROLL HELPERS
    // =========================================================================
    function switchPage(pageName, category = 'All') {
      const homeEl = document.getElementById('homePageView');
      const catalogEl = document.getElementById('catalogPageView');
      const checkoutEl = document.getElementById('checkoutPageView');
      const rackBtn = document.getElementById('navRackBtn');
      const shopAllBtn = document.getElementById('navShopAllBtn');

      if (homeEl) homeEl.classList.add('hidden');
      if (catalogEl) catalogEl.classList.add('hidden');
      if (checkoutEl) checkoutEl.classList.add('hidden');

      if (rackBtn) rackBtn.classList.remove('font-bold', 'text-[#141413]');
      if (shopAllBtn) shopAllBtn.classList.remove('font-bold', 'text-[#141413]');

      if (pageName === 'catalog') {
        if (catalogEl) catalogEl.classList.remove('hidden');
        if (shopAllBtn) shopAllBtn.classList.add('font-bold', 'text-[#141413]');
        activeCatalogCategory = category;
        renderCatalogFilters();
        renderCatalogGrid();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (pageName === 'checkout') {
        if (checkoutEl) checkoutEl.classList.remove('hidden');
        updateCheckoutSummary();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        if (homeEl) homeEl.classList.remove('hidden');
        if (rackBtn) rackBtn.classList.add('font-bold', 'text-[#141413]');
      }
    }

    function scrollToRackAndReset() {
      switchPage('home');
      const rackSec = document.getElementById('rackSection');
      if (rackSec) {
        rackSec.scrollIntoView({ behavior: 'smooth' });
      }
      if (isInspecting) {
        returnToRack();
      }
    }

    function jumpToRackItem(index) {
      switchPage('home');
      const rackSec = document.getElementById('rackSection');
      if (rackSec) {
        rackSec.scrollIntoView({ behavior: 'smooth' });
      }
      setTimeout(() => {
        if (rackItems[index]) {
          selectSweatshirt(index);
        }
      }, 320);
    }

    // =========================================================================
    // 4. SIZE GUIDE & TOAST UTILITIES
    // =========================================================================
    function openSizeGuide() {
      const modal = document.getElementById('sizeGuideModal');
      if (!modal) return;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeSizeGuide() {
      const modal = document.getElementById('sizeGuideModal');
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    let toastTimer = null;
    function showToast(message) {
      const toast = document.getElementById('toastBanner');
      const msgEl = document.getElementById('toastMessage');
      if (!toast || !msgEl) return;
      msgEl.textContent = message;
      toast.classList.remove('opacity-0', '-translate-y-4');
      toast.classList.add('opacity-100', 'translate-y-0');

      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', '-translate-y-4');
      }, 2400);
    }

    // =========================================================================
    // 8. INITIALIZATION
    // =========================================================================
    window.addEventListener('DOMContentLoaded', () => {
      ['cartDrawer', 'orderReceiptModal', 'sizeGuideModal'].forEach((overlayId) => {
        document.body.appendChild(document.getElementById(overlayId));
      });
      updateCartUI();
      updateCheckoutSummary();
      renderCatalogFilters();
      renderCatalogGrid();
      initThreeScene();
    });

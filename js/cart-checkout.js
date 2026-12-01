    let appliedDiscountRate = 0;

    function applyPromoCode() {
      const input = document.getElementById('promoCodeInput');
      const statusEl = document.getElementById('promoStatusMsg');
      if (!input || !statusEl) return;
      const code = input.value.trim().toUpperCase();

      if (code === 'ATELIER10') {
        appliedDiscountRate = 0.1;
        statusEl.textContent = 'Promo code ATELIER10 applied (10% off).';
        statusEl.classList.remove('hidden');
        statusEl.classList.remove('text-red-700');
        statusEl.classList.add('text-emerald-800');
        showToast('10% discount applied!');
      } else if (!code) {
        appliedDiscountRate = 0;
        statusEl.classList.add('hidden');
        showToast('Enter a promo code first');
      } else {
        appliedDiscountRate = 0;
        statusEl.textContent = 'Invalid code. Try ATELIER10 for 10% off.';
        statusEl.classList.remove('hidden');
        statusEl.classList.remove('text-emerald-800');
        statusEl.classList.add('text-red-700');
        showToast('Invalid promo code');
      }
      updateCheckoutSummary();
    }

// 3. CART, PERSISTENCE, CHECKOUT & RECEIPT STATE
    // =========================================================================
    let cartItems = [];
    try {
      cartItems = JSON.parse(localStorage.getItem('atelier_cart') || '[]');
    } catch (e) {
      cartItems = [];
    }

    function saveCart() {
      try {
        localStorage.setItem('atelier_cart', JSON.stringify(cartItems));
      } catch (e) {}
    }

    function getCartSubtotal() {
      return cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    }

    function addItemToCart(newItem) {
      const existing = cartItems.find(
        (i) => i.id === newItem.id && i.size === newItem.size && i.colorName === newItem.colorName
      );
      if (existing) {
        existing.qty += 1;
      } else {
        cartItems.push({ ...newItem, qty: 1 });
      }
      saveCart();
      updateCartUI();
    }

    function changeCartQty(index, delta) {
      if (!cartItems[index]) return;
      cartItems[index].qty += delta;
      if (cartItems[index].qty <= 0) {
        cartItems.splice(index, 1);
      }
      saveCart();
      updateCartUI();
      updateCheckoutSummary();
    }

    function updateCartUI() {
      const badge = document.getElementById('cartBadgeCount');
      const container = document.getElementById('cartItemsContainer');
      const subtotalEl = document.getElementById('cartSubtotal');
      const shippingText = document.getElementById('freeShippingText');
      const shippingPct = document.getElementById('freeShippingPct');
      const shippingBar = document.getElementById('freeShippingBar');

      const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
      const subtotal = getCartSubtotal();

      if (badge) badge.textContent = String(totalCount);
      if (subtotalEl) subtotalEl.textContent = `$${subtotal}`;

      const threshold = 250;
      const pct = Math.min(100, Math.round((subtotal / threshold) * 100));
      if (shippingPct) shippingPct.textContent = `${pct}%`;
      if (shippingBar) shippingBar.style.width = `${pct}%`;
      if (shippingText) {
        if (subtotal >= threshold) {
          shippingText.textContent = 'Complimentary shipping unlocked ✓';
        } else {
          const remaining = threshold - subtotal;
          shippingText.textContent = `Add $${remaining} more for complimentary shipping`;
        }
      }

      if (!container) return;
      if (cartItems.length === 0) {
        container.innerHTML = `
          <div class="h-64 flex flex-col items-center justify-center text-center px-4">
            <p class="font-serifLux italic text-2xl text-[#141413]">Your bag is empty</p>
            <p class="text-xs text-[#6E6A63] mt-1">Select any piece from the 3D rack or catalog to begin.</p>
          </div>
        `;
        return;
      }

      container.innerHTML = cartItems
        .map(
          (item, idx) => `
          <div class="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#EDE7DC]/75 border border-[#141413]/10">
            <div class="flex items-center gap-3 min-w-0">
              <span
                class="w-9 h-9 rounded-xl border border-[#141413]/20 shrink-0"
                style="background-color: ${item.colorHex};"
              ></span>
              <div class="min-w-0">
                <h4 class="text-xs font-bold text-[#141413] truncate">${item.name}</h4>
                <p class="text-[11px] text-[#6E6A63]">Size ${item.size} • ${item.colorName}</p>
                <p class="text-xs font-extrabold text-[#141413] mt-0.5 tabular-nums">$${item.price * item.qty}</p>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button
                onclick="changeCartQty(${idx}, -1)"
                class="w-7 h-7 rounded-lg bg-[#F5F1EA] hover:bg-[#141413] text-[#141413] hover:text-[#F5F1EA] text-xs font-bold flex items-center justify-center transition cursor-pointer"
              >
                −
              </button>
              <span class="w-5 text-center text-xs font-bold tabular-nums">${item.qty}</span>
              <button
                onclick="changeCartQty(${idx}, 1)"
                class="w-7 h-7 rounded-lg bg-[#F5F1EA] hover:bg-[#141413] text-[#141413] hover:text-[#F5F1EA] text-xs font-bold flex items-center justify-center transition cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        `
        )
        .join('');
    }

    function openCartDrawer() {
      const drawer = document.getElementById('cartDrawer');
      const backdrop = document.getElementById('cartBackdrop');
      const panel = document.getElementById('cartPanel');
      if (!drawer || !backdrop || !panel) return;
      drawer.classList.remove('hidden');
      requestAnimationFrame(() => {
        backdrop.classList.remove('opacity-0');
        panel.classList.remove('translate-x-full');
      });
    }

    function closeCartDrawer() {
      const drawer = document.getElementById('cartDrawer');
      const backdrop = document.getElementById('cartBackdrop');
      const panel = document.getElementById('cartPanel');
      if (!drawer || !backdrop || !panel) return;
      backdrop.classList.add('opacity-0');
      panel.classList.add('translate-x-full');
      setTimeout(() => {
        drawer.classList.add('hidden');
      }, 360);
    }

    function checkoutOrder() {
      if (cartItems.length === 0) {
        showToast('Your bag is empty');
        return;
      }
      closeCartDrawer();
      switchPage('checkout');
    }

    function updateCheckoutSummary() {
      const listEl = document.getElementById('checkoutItemsList');
      const subEl = document.getElementById('chkSubtotal');
      const discRow = document.getElementById('chkDiscountRow');
      const discEl = document.getElementById('chkDiscountAmount');
      const shipEl = document.getElementById('chkShippingFee');
      const totalEl = document.getElementById('chkGrandTotal');
      const govSelect = document.getElementById('chkGovernorate');

      const subtotal = getCartSubtotal();
      const discount = Math.round(subtotal * appliedDiscountRate);
      const afterDiscount = Math.max(0, subtotal - discount);
      const baseShipping = govSelect ? parseFloat(govSelect.value || '5') : 5;
      const shipping = subtotal === 0 || subtotal >= 250 ? 0 : baseShipping;
      const grandTotal = afterDiscount + shipping;

      if (listEl) {
        if (cartItems.length === 0) {
          listEl.innerHTML = `<p class="text-xs text-[#6E6A63]">No items in order summary.</p>`;
        } else {
          listEl.innerHTML = cartItems
            .map(
              (item) => `
              <div class="flex items-center justify-between text-xs py-2 border-b border-[#141413]/10">
                <div>
                  <span class="font-bold text-[#141413]">${item.name}</span>
                  <span class="text-[#6E6A63] block">Size ${item.size} • ${item.colorName} × ${item.qty}</span>
                </div>
                <span class="font-bold text-[#141413] tabular-nums">$${item.price * item.qty}</span>
              </div>
            `
            )
            .join('');
        }
      }

      if (subEl) subEl.textContent = `$${subtotal}`;
      if (discRow && discEl) {
        if (discount > 0) {
          discRow.classList.remove('hidden');
          discRow.classList.add('flex');
          discEl.textContent = `-$${discount}`;
        } else {
          discRow.classList.add('hidden');
          discRow.classList.remove('flex');
        }
      }
      if (shipEl) shipEl.textContent = shipping === 0 ? 'FREE' : `$${shipping}`;
      if (totalEl) totalEl.textContent = `$${grandTotal}`;
    }

    function submitRealCheckout(event) {
      event.preventDefault();
      if (cartItems.length === 0) {
        showToast('Add at least one item before ordering');
        return;
      }

      const fullName = document.getElementById('chkFullName')?.value.trim() || 'Client';
      const phone = document.getElementById('chkPhone')?.value.trim() || '';
      const city = document.getElementById('chkCity')?.value.trim() || '';
      const address = document.getElementById('chkAddress')?.value.trim() || '';
      const govSelect = document.getElementById('chkGovernorate');
      const govLabel = govSelect?.options[govSelect.selectedIndex]?.text || '';
      const paymentMethod =
        document.querySelector('input[name="paymentMethod"]:checked')?.value || 'COD';

      const subtotal = getCartSubtotal();
      const discount = Math.round(subtotal * appliedDiscountRate);
      const afterDiscount = Math.max(0, subtotal - discount);
      const baseShipping = govSelect ? parseFloat(govSelect.value || '5') : 5;
      const shipping = subtotal >= 250 ? 0 : baseShipping;
      const grandTotal = afterDiscount + shipping;
      const orderRef = `#AW-${Math.floor(1000 + Math.random() * 9000)}`;

      const receiptName = document.getElementById('receiptCustomerName');
      const receiptId = document.getElementById('receiptOrderId');
      const receiptItems = document.getElementById('receiptItemsSummary');
      const receiptAddr = document.getElementById('receiptAddress');
      const receiptPay = document.getElementById('receiptPayment');
      const receiptTotal = document.getElementById('receiptTotal');
      const waBtn = document.getElementById('receiptWhatsappBtn');

      if (receiptName) receiptName.textContent = fullName;
      if (receiptId) receiptId.textContent = orderRef;
      if (receiptItems) {
        receiptItems.innerHTML = cartItems
          .map(
            (i) => `
            <div class="flex justify-between py-1.5 border-b border-[#141413]/10">
              <span class="font-semibold text-[#141413]">${i.name} (${i.size}, ${i.colorName}) ×${i.qty}</span>
              <span class="font-bold text-[#141413] tabular-nums">$${i.price * i.qty}</span>
            </div>
          `
          )
          .join('');
      }
      if (receiptAddr) receiptAddr.textContent = `${address}, ${city} (${govLabel})`;
      if (receiptPay) receiptPay.textContent = paymentMethod;
      if (receiptTotal) receiptTotal.textContent = `$${grandTotal}`;

      if (waBtn) {
        const itemsText = cartItems
          .map((i) => `- ${i.name} [${i.size} / ${i.colorName}] x${i.qty} ($${i.price * i.qty})`)
          .join('%0A');
        const msg = `Hello ATELIER WARDROBE,%0AOrder: ${orderRef}%0AName: ${fullName}%0APhone: ${phone}%0AAddress: ${address}, ${city} (${govLabel})%0APayment: ${paymentMethod}%0ATotal: $${grandTotal}%0A%0AItems:%0A${itemsText}`;
        waBtn.href = `https://wa.me/201005550194?text=${msg}`;
      }

      const modal = document.getElementById('orderReceiptModal');
      if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
      }

      cartItems = [];
      appliedDiscountRate = 0;
      saveCart();
      updateCartUI();
      updateCheckoutSummary();
      document.getElementById('checkoutForm')?.reset();
      const promoInput = document.getElementById('promoCodeInput');
      const promoStatus = document.getElementById('promoStatusMsg');
      if (promoInput) promoInput.value = '';
      if (promoStatus) promoStatus.classList.add('hidden');
    }

    function closeOrderReceipt() {
      const modal = document.getElementById('orderReceiptModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
      switchPage('home');
    }

    // =========================================================================

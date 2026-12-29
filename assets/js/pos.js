(function () {
    "use strict";

    const app = document.getElementById("pos-app");
    if (!app) return;

    const csrfToken = window.PowerPOS.csrfToken;
    const currency = window.PowerPOS.currency || "฿";
    const shopId = app.dataset.shopId;
    const canDeletePending = app.dataset.canDeletePending === "1";
    const servicePercent = Number(app.dataset.servicePercent) || 0;
    const vatPercent = Number(app.dataset.vatPercent) || 0;
    const orderOnly = app.dataset.orderOnly === "1";
    const tier = app.dataset.priceTier;
    const userId = app.dataset.userId;
    const storageKey = `powerpos.cart.${userId}.${shopId}.${tier}`;
    const orderStartedKey = `powerpos.order_started.${userId}.${shopId}.${tier}`;
    let orderStartedAt = 0;
    try {
        orderStartedAt = Number(window.sessionStorage.getItem(orderStartedKey)) || 0;
    } catch (error) {
        orderStartedAt = 0;
    }
    const allowNegativeStock = app.dataset.allowNegativeStock === "1";

    const grid = document.getElementById("product-grid");
    const cards = Array.from(document.querySelectorAll(".product-card"));
    const searchInput = document.getElementById("pos-search");
    const clearSearch = document.getElementById("pos-clear-search");
    const noResults = document.getElementById("pos-no-results");
    const categoryTabs = Array.from(document.querySelectorAll(".category-tab"));
    const cartEl = document.getElementById("pos-cart");
    const cartItemsEl = document.getElementById("cart-items");
    const cartClear = document.getElementById("cart-clear");
    const cartCountLabel = document.getElementById("cart-count-label");
    const cartShortNote = document.getElementById("cart-short-note");
    const cartShortNoteText = document.getElementById("cart-short-note-text");
    const cartSubtotal = document.getElementById("cart-subtotal");
    const cartTotal = document.getElementById("cart-total");
    const checkoutTotal = document.getElementById("checkout-total");
    const discountRow = document.getElementById("discount-row");
    const cartDiscountTotal = document.getElementById("cart-discount-total");
    const serviceRow = document.getElementById("service-row");
    const vatRow = document.getElementById("vat-row");
    const cartServiceTotal = document.getElementById("cart-service-total");
    const cartVatTotal = document.getElementById("cart-vat-total");
    const serviceLabel = document.getElementById("service-label");
    const vatLabel = document.getElementById("vat-label");
    const discountInput = document.getElementById("cart-discount");
    const discountDetails = document.getElementById("discount-details");
    const discountLabel = document.getElementById("discount-label");
    const checkoutBtn = document.getElementById("checkout-btn");
    const mobileCartBtn = document.getElementById("mobile-cart-btn");
    const mobileCartCount = document.getElementById("mobile-cart-count");
    const mobileCartTotal = document.getElementById("mobile-cart-total");
    const cartMobileClose = document.getElementById("cart-mobile-close");
    const cartScrim = document.getElementById("cart-scrim");
    const barcodeModal = document.getElementById("barcode-modal");
    const barcodeLarge = document.getElementById("barcode-large");
    const barcodeLargeCode = document.getElementById("barcode-large-code");
    const barcodeModalClose = document.getElementById("barcode-modal-close");
    const barcodeModalDone = document.getElementById("barcode-modal-done");
    const cameraScanOpen = document.getElementById("camera-scan-open");
    const cameraScanModal = document.getElementById("camera-scan-modal");
    const cameraScanVideo = document.getElementById("camera-scan-video");
    const cameraScanClose = document.getElementById("camera-scan-close");
    const cameraScanCancel = document.getElementById("camera-scan-cancel");
    const cameraScanStatus = document.getElementById("camera-scan-status");
    const cameraScanError = document.getElementById("camera-scan-error");
    const cameraPhotoBtn = document.getElementById("camera-photo-btn");
    const cameraPhotoInput = document.getElementById("camera-photo-input");
    let cameraStream = null;
    let cameraControls = null;
    let cameraDetector = null;
    let cameraScanTimer = 0;
    let cameraActive = false;
    let cameraScanLocked = false;
    const modal = document.getElementById("checkout-modal");
    const modalClose = document.getElementById("modal-close");
    const modalCancel = document.getElementById("modal-cancel");
    const continueOrderBtn = document.getElementById("continue-order-btn");
    const checkoutForm = document.getElementById("checkout-form");
    const completeBtn = document.getElementById("complete-sale-btn");
    const checkoutError = document.getElementById("checkout-error");
    const paidInput = document.getElementById("paid-input");
    const cashFields = document.getElementById("cash-fields");
    const quickCash = document.getElementById("quick-cash");
    const changeBox = document.getElementById("change-box");
    const changeAmount = document.getElementById("change-amount");
    const modalTotal = document.getElementById("modal-total");
    const checkoutItemSummary = document.getElementById("checkout-item-summary");
    const saleNote = document.getElementById("sale-note");
    const receiptEmail = document.getElementById("receipt-email");
    const lastReceiptLink = document.getElementById("last-receipt-link");
    const holdBillBtn = document.getElementById("hold-bill-btn");
    const holdBillModal = document.getElementById("hold-bill-modal");
    const holdBillForm = document.getElementById("hold-bill-form");
    const holdNote = document.getElementById("hold-note");
    const holdBillClose = document.getElementById("hold-bill-close");
    const holdBillCancel = document.getElementById("hold-bill-cancel");
    const holdBillConfirm = document.getElementById("hold-bill-confirm");
    const printKitchenBtn = document.getElementById("print-kitchen-btn");
    const promptpayPanel = document.getElementById("promptpay-panel");
    const printBillBtn = document.getElementById("print-bill-btn");
    const printBillNativeBtn = document.getElementById("print-bill-native");
    const nativeInvoke = (window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === "function")
        ? window.__TAURI__.core.invoke.bind(window.__TAURI__.core)
        : (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === "function"
            ? window.__TAURI_INTERNALS__.invoke.bind(window.__TAURI_INTERNALS__)
            : (window.AndroidBridge && typeof window.AndroidBridge.invoke === "function"
                ? function (command, args) { window.AndroidBridge.invoke(command, JSON.stringify(args || {})); return Promise.resolve(); }
                : (window.__POWERPOS_CLIENT__ === "linux" || window.__POWERPOS_CLIENT__ === "windows" ? function () { return Promise.resolve(); } : null)));
    const prebillItems = document.getElementById("prebill-items");
    const prebillSubtotal = document.getElementById("prebill-subtotal");
    const prebillDiscountRow = document.getElementById("prebill-discount-row");
    const prebillDiscount = document.getElementById("prebill-discount");
    const prebillServiceRow = document.getElementById("prebill-service-row");
    const prebillService = document.getElementById("prebill-service");
    const prebillVatRow = document.getElementById("prebill-vat-row");
    const prebillVat = document.getElementById("prebill-vat");
    const prebillTotal = document.getElementById("prebill-total");
    const prebillDate = document.getElementById("prebill-date");
    const prebillPaper = document.getElementById("prebill-paper");
    const receiptPaper = document.getElementById("receipt-paper");
    const prebillPageStyle = document.getElementById("prebill-page-style");
    const prebillNote = document.getElementById("prebill-note");
    const prebillNoteText = document.getElementById("prebill-note-text");
    const prebillPromptpay = document.getElementById("prebill-promptpay");
    const prebillPromptpayQr = document.getElementById("prebill-promptpay-qr");
    const prebillPromptpayAmount = document.getElementById("prebill-promptpay-amount");
    const prebillPromptpayAccount = document.getElementById("prebill-promptpay-account");
    const promptpayQr = document.getElementById("promptpay-qr");
    const promptpayTotal = document.getElementById("promptpay-total");
    const promptpayName = document.getElementById("promptpay-name");
    const promptpayAccount = document.getElementById("promptpay-account");
    const promptpayStatus = document.getElementById("promptpay-status");
    const promptpayConfigured = app.dataset.promptpayConfigured === "1";
    let promptpayRequest = 0;
    const pendingBillsOpen = document.getElementById("pending-bills-open");
    const pendingBillsCount = document.getElementById("pending-bills-count");
    const pendingBillsModal = document.getElementById("pending-bills-modal");
    const pendingBillsList = document.getElementById("pending-bills-list");
    const pendingBillsClose = document.getElementById("pending-bills-close");
    const pendingBillsDone = document.getElementById("pending-bills-done");
    const pendingRail = document.getElementById("pending-rail");
    const pendingRailTrack = document.getElementById("pending-rail-track");
    const pendingRailCount = document.getElementById("pending-rail-count");
    const pendingRailPrev = document.getElementById("pending-rail-prev");
    const pendingRailNext = document.getElementById("pending-rail-next");
    const pendingRailAll = document.getElementById("pending-rail-all");
    const payMethods = Array.from(document.querySelectorAll(".pay-method"));
    let pendingCount = Number(app.dataset.pendingCount) || 0;

    const productMap = new Map();
    cards.forEach((card) => {
        productMap.set(card.dataset.productId, {
            id: card.dataset.productId,
            name: card.dataset.name,
            barcode: card.dataset.barcode,
            price: Number(card.dataset.price),
            unit: card.dataset.unit,
            stock: Number(card.dataset.stock),
            image: card.dataset.image,
            category: card.dataset.category
        });
    });

    /** @type {Map<string, {lineId:string,productId:string,name:string,price:number,unit:string,stock:number,image:string,qty:number,locked:boolean}>} */
    let cart = loadCart();
    try {
        const initialUrl = new URL(window.location.href);
        if (initialUrl.searchParams.get("clear") === "1") {
            cart.clear();
            resetOrderStartedAt();
            clearStoredCartKeys();
            try { window.sessionStorage.removeItem(storageKey); } catch (error) { /* noop */ }
            initialUrl.searchParams.delete("clear");
            window.history.replaceState({}, "", initialUrl.pathname + initialUrl.search + initialUrl.hash);
        }
    } catch (error) {
        /* noop */
    }
    if (cart.size > 0) {
        ensureOrderStartedAt();
    } else {
        resetOrderStartedAt();
    }
    let activeCategory = "all";
    let searchTerm = "";
    let currentTotal = 0;
    let paymentMethod = "cash";

    function ensureOrderStartedAt() {
        if (!orderStartedAt) {
            orderStartedAt = Math.floor(Date.now() / 1000);
            try {
                window.sessionStorage.setItem(orderStartedKey, String(orderStartedAt));
            } catch (error) {
                /* sessionStorage can be unavailable in private windows. */
            }
        }
        return orderStartedAt;
    }

    function resetOrderStartedAt() {
        orderStartedAt = 0;
        try {
            window.sessionStorage.removeItem(orderStartedKey);
        } catch (error) {
            /* noop */
        }
    }

    function newCartLineId() {
        if (window.crypto && typeof window.crypto.randomUUID === "function") {
            return "line-" + window.crypto.randomUUID();
        }
        return "line-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
    }

    function productQtyInCart(productId, excludeLineId = null) {
        let qty = 0;
        cart.forEach((item) => {
            if (item.productId === String(productId) && item.lineId !== excludeLineId) {
                qty += item.qty;
            }
        });
        return qty;
    }

    function loadCart() {
        const next = new Map();
        let raw = null;
        try {
            raw = JSON.parse(window.sessionStorage.getItem(storageKey) || "null");
        } catch (error) {
            raw = null;
        }
        if (!Array.isArray(raw)) return next;

        raw.forEach((item) => {
            const productId = String(item.productId ?? item.id ?? "");
            const product = productMap.get(productId);
            if (!product) return;
            if (!allowNegativeStock && product.stock <= 0 && !item.locked) return;
            const requestedQty = Math.max(1, Number(item.qty) || 1);
            const qty = allowNegativeStock || item.locked ? requestedQty : Math.min(requestedQty, Math.floor(product.stock));
            if (qty < 1) return;
            let lineId = String(item.lineId || newCartLineId());
            while (next.has(lineId)) lineId = newCartLineId();
            next.set(lineId, {
                lineId,
                productId,
                name: product.name,
                price: product.price,
                unit: product.unit,
                stock: product.stock,
                image: product.image,
                qty,
                locked: Boolean(item.locked),
                kitchenSent: Math.max(0, Math.min(qty, Number(item.kitchenSent ?? item.kitchen_sent_qty) || 0)),
                orderedAt: Number(item.orderedAt) || orderStartedAt || Math.floor(Date.now() / 1000)
            });
        });
        return next;
    }

    function persistCart() {
        try {
            window.sessionStorage.setItem(storageKey, JSON.stringify(Array.from(cart.values())));
        } catch (error) {
            /* sessionStorage can be unavailable in private windows. */
        }
    }

    function clearStoredCartKeys() {
        try {
            const cartPrefix = `powerpos.cart.${userId}.${shopId}.`;
            const orderPrefix = `powerpos.order_started.${userId}.${shopId}.`;
            const keys = [];
            for (let i = 0; i < window.sessionStorage.length; i++) {
                const key = window.sessionStorage.key(i);
                if (key && (key.startsWith(cartPrefix) || key.startsWith(orderPrefix))) keys.push(key);
            }
            keys.forEach((key) => window.sessionStorage.removeItem(key));
        } catch (error) {
            /* sessionStorage can be unavailable in private windows. */
        }
    }

    function formatMoney(value) {
        return (
            currency +
            Number(value || 0).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })
        );
    }

    function formatQty(value) {
        return Number(value || 0).toLocaleString("en-US", {
            maximumFractionDigits: 3
        });
    }

    function formatCartOrderTime(timestamp) {
        const date = new Date((Number(timestamp) || 0) * 1000);
        if (Number.isNaN(date.getTime())) return "";
        return date.toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        });
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function cartSubtotalValue() {
        let subtotal = 0;
        cart.forEach((item) => {
            subtotal += item.price * item.qty;
        });
        return Math.round(subtotal * 100) / 100;
    }

    function discountValue(subtotal) {
        if (!discountInput) return 0;
        const requested = Math.max(0, Number(discountInput.value) || 0);
        return Math.min(Math.round(requested * 100) / 100, Math.max(0, subtotal));
    }

    function hasNegativeNetQty() {
        const totalsByProduct = new Map();
        cart.forEach((item) => {
            totalsByProduct.set(item.productId, (totalsByProduct.get(item.productId) || 0) + item.qty);
        });
        return Array.from(totalsByProduct.values()).some((qty) => qty < 0);
    }

    function totals() {
        const subtotal = cartSubtotalValue();
        const discount = discountValue(subtotal);
        const net = Math.max(0, subtotal - discount);
        const service = Math.round(net * servicePercent) / 100;
        const vat = Math.round((net + service) * vatPercent) / 100;
        return { subtotal, discount, service, vat, total: Math.max(0, net + service + vat) };
    }

    function cartQty() {
        let count = 0;
        cart.forEach((item) => {
            count += item.qty;
        });
        return count;
    }

    function renderCartNote() {
        const note = saleNote ? saleNote.value.trim() : "";
        if (!cartShortNote || !cartShortNoteText) return;
        cartShortNote.hidden = note === "";
        cartShortNoteText.textContent = note;
    }

    function renderTotals() {
        const { subtotal, discount, service, vat, total } = totals();
        currentTotal = total;
        cartSubtotal.textContent = formatMoney(subtotal);
        cartTotal.textContent = formatMoney(total);
        checkoutTotal.textContent = formatMoney(total);
        cartDiscountTotal.textContent = "−" + formatMoney(discount);
        if (discountRow) discountRow.hidden = discount <= 0;
        if (serviceRow) serviceRow.hidden = service <= 0;
        if (vatRow) vatRow.hidden = vat <= 0;
        if (cartServiceTotal) cartServiceTotal.textContent = formatMoney(service);
        if (cartVatTotal) cartVatTotal.textContent = formatMoney(vat);
        if (serviceLabel) serviceLabel.textContent = servicePercent > 0 ? `(${servicePercent}%)` : "";
        if (vatLabel) vatLabel.textContent = vatPercent > 0 ? `(${vatPercent}%)` : "";
        if (discountLabel) discountLabel.textContent = discount > 0 ? "−" + formatMoney(discount) : "None";
        if (mobileCartTotal) mobileCartTotal.textContent = formatMoney(total);

        const count = cartQty();
        cartCountLabel.textContent =
            count === 0
                ? "No items yet"
                : `${cart.size} order line${cart.size === 1 ? "" : "s"} · ${count} item${count === 1 ? "" : "s"}`;
        mobileCartCount.textContent = String(count);
        checkoutBtn.disabled = cart.size === 0 || subtotal <= 0 || hasNegativeNetQty();
        if (holdBillBtn) holdBillBtn.disabled = cart.size === 0;
        if (printKitchenBtn) printKitchenBtn.disabled = cart.size === 0;
        cartClear.hidden = cart.size === 0;

        if (!modal.hidden) {
            modalTotal.textContent = formatMoney(total);
            updateChange();
        }
    }

    function renderCart() {
        renderCartNote();
        if (cart.size === 0) {
            cartItemsEl.innerHTML = `
                <div class="cart-empty">
                    <span class="cart-empty-icon"><svg class="icon" aria-hidden="true"><use href="#i-cart"></use></svg></span>
                    <h3>Your order is empty</h3>
                    <p>Click a product or its + to add it. Scan a barcode or search above.</p>
                </div>`;
            renderTotals();
            return;
        }

        const rows = [];
        cart.forEach((item) => {
            const image = item.image
                ? `<img class="thumb" src="${escapeHtml(item.image)}" alt="" loading="lazy">`
                : `<span class="thumb thumb-placeholder"><svg class="icon" aria-hidden="true"><use href="#i-image"></use></svg></span>`;
            const printControl = orderOnly ? "" : `<button class="cart-item-remove" type="button" data-cart-action="print-kitchen-line" aria-label="Reprint ${escapeHtml(item.name)} to kitchen" title="Reprint this item to kitchen"><svg class="icon" aria-hidden="true"><use href="#i-printer"></use></svg></button>`;
            const controls = item.locked
                ? `<span class="cart-ordered-at" title="Ordered ${escapeHtml(formatCartOrderTime(item.orderedAt))}"><svg class="icon" aria-hidden="true"><use href="#i-clock"></use></svg>${escapeHtml(formatCartOrderTime(item.orderedAt))}</span>${printControl}${canDeletePending ? `<button class="cart-item-remove" type="button" data-cart-action="delete-locked" aria-label="Delete held item ${escapeHtml(item.name)}" title="Delete held item"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>` : ""}`
                : `${printControl}<button class="cart-item-remove" type="button" data-cart-action="remove" aria-label="Remove ${escapeHtml(item.name)}">
                                <svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg>
                            </button>`;
            const qtyControl = item.locked
                ? `<span class="cart-line-qty">${item.qty}</span>`
                : `<div class="qty-stepper">
                                <button type="button" data-cart-action="decrease" aria-label="Decrease quantity"><svg class="icon" aria-hidden="true"><use href="#i-minus"></use></svg></button>
                                <input class="cart-qty-input" type="number" step="any" inputmode="decimal" value="${item.qty}" data-qty-input aria-label="Quantity for ${escapeHtml(item.name)}">
                                <button type="button" data-cart-action="increase" aria-label="Increase quantity"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg></button>
                            </div>`;
            rows.push(`
                <div class="cart-item${item.locked ? ' is-locked' : ''}" data-cart-id="${escapeHtml(item.lineId)}">
                    ${image}
                    <div class="cart-item-main">
                        <div class="cart-item-top">
                            <span class="cart-item-name">${escapeHtml(item.name)}</span>
                            ${controls}
                        </div>
                        <div class="cart-item-bottom">
                            ${qtyControl}
                            <div>
                                <span class="cart-item-price">${formatMoney(item.price * item.qty)}</span>
                                <span class="cart-item-unit">${formatMoney(item.price)}${item.unit ? ' / ' + escapeHtml(item.unit) : ''}</span>
                            </div>
                        </div>
                    </div>
                </div>`);
        });
        cartItemsEl.innerHTML = rows.join("");
        renderTotals();
    }

    function setPendingCount(count) {
        pendingCount = Math.max(0, Number(count) || 0);
        if (pendingBillsCount) pendingBillsCount.textContent = String(pendingCount);
        if (pendingRailCount) pendingRailCount.textContent = String(pendingCount);
        if (pendingBillsOpen) pendingBillsOpen.classList.toggle("has-bills", pendingCount > 0);
        if (pendingRail && pendingCount === 0) pendingRail.hidden = true;
    }

    function pendingDiningLabel(orderStartedTs) {
        const seconds = Math.max(0, Math.floor(Date.now() / 1000) - (Number(orderStartedTs) || 0));
        if (seconds < 60) return "Dining just now";
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `Dining ${minutes} min`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `Dining ${hours}h ${minutes % 60}m`;
        return `Dining ${Math.floor(hours / 24)}d ${hours % 24}h`;
    }

    function pendingDiningClass(orderStartedTs) {
        const seconds = Math.max(0, Math.floor(Date.now() / 1000) - (Number(orderStartedTs) || 0));
        if (seconds >= 90 * 60) return "is-long";
        if (seconds >= 45 * 60) return "is-medium";
        return "is-fresh";
    }

    function updatePendingDiningTimes() {
        if (!pendingBillsList) return;
        document.querySelectorAll("#pending-bills-list [data-order-started-ts], #pending-rail-track [data-order-started-ts]").forEach((element) => {
            const startedTs = element.dataset.orderStartedTs;
            element.textContent = pendingDiningLabel(startedTs);
            element.classList.remove("is-fresh", "is-medium", "is-long");
            element.classList.add(pendingDiningClass(startedTs));
        });
    }

    function pendingBillGroups(bill) {
        const rows = Array.isArray(bill.items) ? bill.items : [];
        const groups = new Map();
        rows.forEach((item) => {
            const product = productMap.get(String(item.product_id));
            const name = product ? product.name : `Product #${item.product_id}`;
            const qty = Number(item.qty) || 0;
            groups.set(name, (groups.get(name) || 0) + qty);
        });
        return Array.from(groups, ([name, qty]) => ({ name, qty }));
    }

    function pendingBillQty(bill) {
        const rows = Array.isArray(bill.items) ? bill.items : [];
        const qty = rows.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
        return qty > 0 ? qty : Number(bill.item_count) || 0;
    }

    function pendingBillSummary(bill) {
        const groups = pendingBillGroups(bill);
        const lines = groups.slice(0, 3).map((group) => `${formatQty(group.qty)}× ${group.name}`);
        if (groups.length > 3) lines.push(`+${groups.length - 3} more`);
        return lines.join(" · ");
    }

    function updatePendingRailArrows() {
        if (!pendingRailTrack || !pendingRailPrev || !pendingRailNext) return;
        const maxScroll = Math.max(0, pendingRailTrack.scrollWidth - pendingRailTrack.clientWidth);
        pendingRailPrev.disabled = pendingRailTrack.scrollLeft <= 2;
        pendingRailNext.disabled = pendingRailTrack.scrollLeft >= maxScroll - 2;
    }

    function scrollPendingRail(direction) {
        if (!pendingRailTrack) return;
        const amount = Math.max(220, Math.round(pendingRailTrack.clientWidth * 0.8));
        pendingRailTrack.scrollBy({ left: direction * amount, behavior: "smooth" });
    }

    function renderPendingRail(bills) {
        if (!pendingRail || !pendingRailTrack) return;
        if (!Array.isArray(bills) || bills.length === 0) {
            pendingRail.hidden = true;
            pendingRailTrack.innerHTML = "";
            if (pendingRailCount) pendingRailCount.textContent = "0";
            return;
        }
        pendingRail.hidden = false;
        if (pendingRailCount) pendingRailCount.textContent = String(bills.length);
        pendingRailTrack.innerHTML = bills.map((bill) => {
            const label = bill.note && bill.note.trim() !== "" ? bill.note : `Bill #${bill.id}`;
            return `
                <button class="pending-rail-card" type="button" data-pending-action="resume" data-id="${bill.id}" title="Resume ${escapeHtml(label)}">
                    <span class="pending-rail-card-head">
                        <strong>${escapeHtml(label)}</strong>
                        <span class="pending-rail-card-total">${formatMoney(bill.total)}</span>
                    </span>
                    <span class="pending-rail-card-line">
                        <span class="pending-wait ${pendingDiningClass(bill.order_started_ts)}" data-order-started-ts="${Number(bill.order_started_ts) || Number(bill.created_ts) || 0}">${escapeHtml(pendingDiningLabel(bill.order_started_ts))}</span>
                        <span>· Total qty ${escapeHtml(formatQty(pendingBillQty(bill)))}</span>
                    </span>
                    <span class="pending-rail-card-sub">Ordered ${escapeHtml(bill.order_started_label || bill.created_label)} · Held by ${escapeHtml(bill.cashier_name || 'Staff')}</span>
                </button>`;
        }).join("");
        window.requestAnimationFrame(updatePendingRailArrows);
    }

    function renderPendingBills(bills) {
        setPendingCount(Array.isArray(bills) ? bills.length : 0);
        renderPendingRail(bills);
        if (!pendingBillsList) return;
        if (!Array.isArray(bills) || bills.length === 0) {
            pendingBillsList.innerHTML = `
                <div class="pending-empty">
                    <span class="pending-empty-icon"><svg class="icon" aria-hidden="true"><use href="#i-clock"></use></svg></span>
                    <h3>No pending bills</h3>
                    <p>Add products to an order and use <strong>Hold</strong> to park it here for later.</p>
                </div>`;
            return;
        }
        pendingBillsList.innerHTML = bills.map((bill) => {
            const label = bill.note && bill.note.trim() !== "" ? bill.note : `Bill #${bill.id}`;
            return `
                <article class="pending-bill" data-bill-id="${bill.id}">
                    <div class="pending-bill-head">
                        <div>
                            <strong>${escapeHtml(label)}</strong>
                            <small>
                                <span class="pending-wait ${pendingDiningClass(bill.order_started_ts)}" data-order-started-ts="${Number(bill.order_started_ts) || Number(bill.created_ts) || 0}">${escapeHtml(pendingDiningLabel(bill.order_started_ts))}</span>
                                · Total qty ${escapeHtml(formatQty(pendingBillQty(bill)))}
                            </small>
                            <small class="pending-bill-timeline">Ordered ${escapeHtml(bill.order_started_label || bill.created_label)} · Held by ${escapeHtml(bill.cashier_name || 'Staff')}</small>
                        </div>
                        <span class="pending-bill-total">${formatMoney(bill.total)}</span>
                    </div>
                    <p class="pending-bill-summary">${escapeHtml(pendingBillSummary(bill))}</p>
                    <div class="pending-bill-actions">
                        <button class="btn btn-primary btn-sm" type="button" data-pending-action="resume" data-id="${bill.id}"><svg class="icon" aria-hidden="true"><use href="#i-arrow-left"></use></svg> Resume</button>
                        ${canDeletePending ? `<button class="btn btn-ghost btn-sm" type="button" data-pending-action="delete" data-id="${bill.id}"><svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg> Delete</button>` : ""}
                    </div>
                </article>`;
        }).join("");
    }

    let pendingClockTimer = null;

    function startPendingClock() {
        if (pendingClockTimer) window.clearInterval(pendingClockTimer);
        pendingClockTimer = window.setInterval(updatePendingDiningTimes, 15000);
    }

    function stopPendingClock() {
        if (pendingClockTimer) {
            window.clearInterval(pendingClockTimer);
            pendingClockTimer = null;
        }
    }

    async function loadPendingBills() {
        if (!pendingBillsList) return;
        try {
            const response = await fetch(`api/pending-bills.php?action=list&shop_id=${encodeURIComponent(shopId)}`, {
                credentials: "same-origin",
                headers: { Accept: "application/json" }
            });
            const payload = await response.json().catch(() => null);
            if (!response.ok || !payload || !payload.ok) {
                throw new Error((payload && payload.message) || "Could not load pending bills.");
            }
            renderPendingBills(payload.bills || []);
        } catch (error) {
            if (pendingBillsList) {
                pendingBillsList.innerHTML = `<div class="pending-loading is-error">${escapeHtml(error.message || "Could not load pending bills.")}</div>`;
            }
        }
    }

    function updatePendingDoneLabel() {
        if (!pendingBillsDone) return;
        pendingBillsDone.innerHTML = cart.size > 0
            ? '<svg class="icon" aria-hidden="true"><use href="#i-arrow-left"></use></svg> Back to order'
            : '<svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg> Start new order';
    }

    function clearPendingEntryFlag() {
        try {
            const url = new URL(window.location.href);
            if (!url.searchParams.has("pending")) return;
            url.searchParams.delete("pending");
            window.history.replaceState({}, "", url.pathname + (url.search ? url.search : "") + url.hash);
        } catch (error) {
            /* noop */
        }
    }

    function openPendingBills() {
        if (!pendingBillsModal) return;
        updatePendingDoneLabel();
        pendingBillsModal.hidden = false;
        document.body.style.overflow = "hidden";
        if (pendingBillsList) pendingBillsList.innerHTML = '<div class="pending-loading">Loading pending bills…</div>';
        startPendingClock();
        loadPendingBills();
    }

    function closePendingBills() {
        if (!pendingBillsModal || pendingBillsModal.hidden) return;
        pendingBillsModal.hidden = true;
        document.body.style.overflow = "";
    }

    function kitchenDeltaLines() {
        return Array.from(cart.values()).map((item) => {
            const sent = Math.max(0, Math.min(item.qty, Number(item.kitchenSent) || 0));
            const delta = item.qty - sent;
            return delta > 0 ? { item, qty: delta } : null;
        }).filter(Boolean);
    }

    function markKitchenSent(lines) {
        lines.forEach((line) => { line.item.kitchenSent = line.item.qty; });
        persistCart();
    }

    function sendLocalPrint(link) {
        if (window.__POWERPOS_CLIENT__ === "windows" && window.chrome && window.chrome.webview &&
            typeof window.chrome.webview.postMessage === "function") {
            window.chrome.webview.postMessage({type: "localprint", url: link});
            return;
        }
        window.location.href = link;
    }

    async function nativeKitchenPrint(lines) {
        if (!nativeInvoke) return false;
        const response = await fetch("api/native-kitchen.php", {
            method: "POST",
            credentials: "same-origin",
            headers: {"Content-Type": "application/json", "Accept": "application/json", "X-CSRF-Token": csrfToken},
            body: JSON.stringify({
                shop_id: Number(shopId),
                kind: "kitchen",
                items: lines.map((line) => ({description: line.item.name, qty: line.qty, unit: line.item.unit})),
                note: saleNote ? saleNote.value.trim() : ""
            })
        });
        const data = await response.json().catch(() => null);
        if (!response.ok || !data || !data.ok) throw new Error((data && data.message) || "Kitchen ticket could not be prepared.");
        const link = "localprint://print?data=" + encodeURIComponent(btoa(JSON.stringify({printers: data.printers, payload: data.payload})));
        sendLocalPrint(link);
        return true;
    }

    async function printKitchen() {
        if (orderOnly) { window.PowerPOSToast("Order-only accounts cannot print.", "info"); return; }
        if (cart.size === 0 || !printKitchenBtn) return;
        const delta = kitchenDeltaLines();
        if (delta.length === 0) {
            window.PowerPOSToast("No new items since the last kitchen print.", "info");
            return;
        }
        printKitchenBtn.disabled = true;
        printKitchenBtn.innerHTML = '<span class="btn-spinner"></span> Sending…';
        if (nativeInvoke) {
            try {
                await nativeKitchenPrint(delta);
                markKitchenSent(delta);
                window.PowerPOSToast("Kitchen ticket sent to the local printer.", "success");
            } catch (error) {
                window.PowerPOSToast(error.message || "The kitchen ticket could not be printed.", "error");
            } finally {
                printKitchenBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-printer"></use></svg> Kitchen';
                printKitchenBtn.disabled = cart.size === 0;
            }
            return;
        }
        try {
            const response = await fetch("api/print-kitchen.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-Token": csrfToken
                },
                body: JSON.stringify({
                    shop_id: Number(shopId),
                    items: delta.map((line) => ({ line_id: line.item.lineId, product_id: Number(line.item.productId), qty: line.qty, ordered_at: line.item.orderedAt })),
                    note: saleNote.value.trim()
                })
            });
            const payload = await response.json().catch(() => null);
            if (!response.ok || !payload || !payload.ok) {
                throw new Error((payload && payload.message) || "The kitchen ticket could not be printed.");
            }
            markKitchenSent(delta);
            window.PowerPOSToast(payload.message || "Kitchen ticket sent.", "success");
        } catch (error) {
            window.PowerPOSToast(error.message || "The kitchen ticket could not be printed.", "error");
        } finally {
            printKitchenBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-printer"></use></svg> Kitchen';
            printKitchenBtn.disabled = cart.size === 0;
        }
    }

    async function reprintKitchenItem(lineId) {
        if (orderOnly) { window.PowerPOSToast("Order-only accounts cannot print.", "info"); return; }
        const item = cart.get(lineId);
        if (!item) return;
        const line = { item, qty: item.qty };
        if (nativeInvoke) {
            try {
                await nativeKitchenPrint([line]);
                markKitchenSent([line]);
                window.PowerPOSToast("Item re-sent to the kitchen.", "success");
            } catch (error) {
                window.PowerPOSToast(error.message || "The kitchen ticket could not be printed.", "error");
            }
            return;
        }
        try {
            const response = await fetch("api/print-kitchen.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {"Content-Type":"application/json","Accept":"application/json","X-CSRF-Token":csrfToken},
                body: JSON.stringify({
                    shop_id: Number(shopId),
                    items: [{ line_id: item.lineId, product_id: Number(item.productId), qty: item.qty, ordered_at: item.orderedAt }],
                    note: saleNote ? saleNote.value.trim() : ""
                })
            });
            const payload = await response.json().catch(() => null);
            if (!response.ok || !payload || !payload.ok) throw new Error((payload && payload.message) || "The kitchen ticket could not be printed.");
            markKitchenSent([line]);
            window.PowerPOSToast("Item re-sent to the kitchen.", "success");
        } catch (error) {
            window.PowerPOSToast(error.message || "The kitchen ticket could not be printed.", "error");
        }
    }

    function openHoldBillModal() {
        if (cart.size === 0 || !holdBillModal) return;
        if (holdNote) holdNote.value = saleNote.value.trim();
        holdBillModal.hidden = false;
        document.body.style.overflow = "hidden";
        if (holdNote) {
            window.setTimeout(() => {
                holdNote.focus();
                holdNote.select();
            }, 40);
        }
    }

    function closeHoldBillModal() {
        if (!holdBillModal || holdBillModal.hidden) return;
        holdBillModal.hidden = true;
        document.body.style.overflow = "";
    }

    function requestCloseHoldBillModal() {
        if (!holdBillModal || holdBillModal.hidden) return;
        if (window.confirm("Discard this held-order note?")) closeHoldBillModal();
    }

    async function holdBill(note) {
        if (cart.size === 0) return;
        const { discount } = totals();
        const shortNote = String(note || "").trim().slice(0, 80);
        if (holdBillConfirm) {
            holdBillConfirm.disabled = true;
            holdBillConfirm.innerHTML = '<span class="btn-spinner"></span> Holding…';
        }
        try {
            const response = await fetch("api/pending-bills.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-Token": csrfToken
                },
                body: JSON.stringify({
                    action: "hold",
                    shop_id: Number(shopId),
                    items: Array.from(cart.values()).map((item) => ({ line_id: item.lineId, product_id: Number(item.productId), qty: item.qty, ordered_at: item.orderedAt, kitchen_sent_qty: item.kitchenSent || 0 })),
                    discount,
                    order_started_at: ensureOrderStartedAt(),
                    note: shortNote,
                    receipt_email: receiptEmail ? receiptEmail.value.trim() : ""
                })
            });
            const payload = await response.json().catch(() => null);
            if (!response.ok || !payload || !payload.ok) {
                throw new Error((payload && payload.message) || "The bill could not be held.");
            }
            cart.clear();
            resetOrderStartedAt();
            persistCart();
            if (discountInput) {
                discountInput.value = "";
                if (discountDetails) discountDetails.open = false;
            }
            saleNote.value = "";
            if (receiptEmail) receiptEmail.value = "";
            if (holdNote) holdNote.value = "";
            closeHoldBillModal();
            setPendingCount(payload.count);
            await loadPendingBills();
            renderCart();
            closeCart();
            window.PowerPOSToast(payload.message || "Bill held.", "success");
        } catch (error) {
            window.PowerPOSToast(error.message || "The bill could not be held.", "error");
        } finally {
            if (holdBillConfirm) {
                holdBillConfirm.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-clock"></use></svg> Hold bill';
                holdBillConfirm.disabled = false;
            }
        }
    }

    async function resumePendingBill(id) {
        if (!id) return;
        if (cart.size > 0) {
            if (!window.confirm("Hold the current order separately before resuming this bill?")) {
                return;
            }
            const { discount } = totals();
            try {
                const holdResponse = await fetch("api/pending-bills.php", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                        "X-CSRF-Token": csrfToken
                    },
                    body: JSON.stringify({
                        action: "hold",
                        shop_id: Number(shopId),
                        items: Array.from(cart.values()).map((item) => ({ line_id: item.lineId, product_id: Number(item.productId), qty: item.qty, ordered_at: item.orderedAt, kitchen_sent_qty: item.kitchenSent || 0 })),
                        discount,
                        order_started_at: ensureOrderStartedAt(),
                        note: (holdNote && holdNote.value.trim()) || saleNote.value.trim() || "Held before resuming",
                        receipt_email: receiptEmail ? receiptEmail.value.trim() : ""
                    })
                });
                const holdPayload = await holdResponse.json().catch(() => null);
                if (!holdResponse.ok || !holdPayload || !holdPayload.ok) {
                    throw new Error((holdPayload && holdPayload.message) || "The current order could not be held.");
                }
                cart.clear();
                resetOrderStartedAt();
                persistCart();
                if (discountInput) {
                    discountInput.value = "";
                    if (discountDetails) discountDetails.open = false;
                }
                saleNote.value = "";
                if (receiptEmail) receiptEmail.value = "";
                setPendingCount(holdPayload.count);
                await loadPendingBills();
                renderCart();
                window.PowerPOSToast("Current order held separately.", "info");
            } catch (holdError) {
                window.PowerPOSToast(holdError.message || "The current order could not be held.", "error");
                return;
            }
        }
        try {
            const response = await fetch("api/pending-bills.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-Token": csrfToken
                },
                body: JSON.stringify({ action: "resume", shop_id: Number(shopId), id: Number(id) })
            });
            const payload = await response.json().catch(() => null);
            if (!response.ok || !payload || !payload.ok) {
                throw new Error((payload && payload.message) || "The pending bill could not be resumed.");
            }
            const bill = payload.bill || {};
            const next = new Map();
            const rows = Array.isArray(bill.items) ? bill.items : [];
            for (const item of rows) {
                const product = productMap.get(String(item.product_id));
                if (!product) {
                    throw new Error("A product on this bill is not available on this page. Refresh and try again.");
                }
                const qty = Math.max(1, Number(item.qty) || 1);
                let lineId = String(item.line_id || newCartLineId());
                while (next.has(lineId)) lineId = newCartLineId();
                next.set(lineId, {
                    lineId,
                    productId: String(product.id),
                    name: product.name,
                    price: product.price,
                    unit: product.unit,
                    stock: product.stock,
                    image: product.image,
                    qty,
                    kitchenSent: qty,
                    locked: true,
                    orderedAt: Number(item.ordered_at_ts) || Number(bill.order_started_ts) || Math.floor(Date.now() / 1000)
                });
            }
            cart = next;
            orderStartedAt = Number(bill.order_started_ts) || Math.floor(Date.now() / 1000);
            try {
                window.sessionStorage.setItem(orderStartedKey, String(orderStartedAt));
            } catch (error) {
                /* noop */
            }
            persistCart();
            if (discountInput) {
                discountInput.value = Number(bill.discount) > 0 ? String(Number(bill.discount).toFixed(2)) : "";
                if (discountDetails) discountDetails.open = Number(bill.discount) > 0;
            }
            saleNote.value = bill.note || "";
            if (holdNote) holdNote.value = "";
            if (receiptEmail) receiptEmail.value = bill.customer_email || "";
            setPendingCount(payload.count);
            closePendingBills();
            await loadPendingBills();
            renderCart();
            openCart();
            window.requestAnimationFrame(() => {
                const last = cartItemsEl ? cartItemsEl.lastElementChild : null;
                if (last) {
                    last.scrollIntoView({ block: "nearest", behavior: "smooth" });
                    last.classList.add("is-focused");
                    window.setTimeout(() => last.classList.remove("is-focused"), 1800);
                }
            });
            window.PowerPOSToast(payload.message || "Pending bill resumed.", "success");
        } catch (error) {
            window.PowerPOSToast(error.message || "The pending bill could not be resumed.", "error");
        }
    }

    async function deletePendingBill(id) {
        if (!canDeletePending) {
            window.PowerPOSToast("Only an Administrator or Manager can delete a held bill.", "error");
            return;
        }
        if (!id || !window.confirm("Delete this pending bill? This cannot be undone.")) return;
        try {
            const response = await fetch("api/pending-bills.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-Token": csrfToken
                },
                body: JSON.stringify({ action: "delete", shop_id: Number(shopId), id: Number(id) })
            });
            const payload = await response.json().catch(() => null);
            if (!response.ok || !payload || !payload.ok) {
                throw new Error((payload && payload.message) || "The pending bill could not be deleted.");
            }
            setPendingCount(payload.count);
            await loadPendingBills();
            window.PowerPOSToast(payload.message || "Pending bill deleted.", "success");
        } catch (error) {
            window.PowerPOSToast(error.message || "The pending bill could not be deleted.", "error");
        }
    }

    function addToCart(card) {
        if (!card || card.disabled) return;
        if (cart.size === 0) resetOrderStartedAt();
        ensureOrderStartedAt();
        const id = card.dataset.productId;
        const product = productMap.get(id);
        if (!product) return;
        if (!allowNegativeStock && product.stock <= 0) {
            window.PowerPOSToast(`${product.name} is out of stock.`, "error");
            return;
        }

        if (!allowNegativeStock && productQtyInCart(id) + 1 > Math.floor(product.stock)) {
            window.PowerPOSToast(`Only ${formatQty(product.stock)}${product.unit ? ' ' + product.unit : ''} of ${product.name} available.`, "error");
            return;
        }

        const lineId = newCartLineId();
        cart.set(lineId, {
            lineId,
            productId: String(id),
            name: product.name,
            price: product.price,
            unit: product.unit,
            stock: product.stock,
            image: product.image,
            qty: 1,
            kitchenSent: 0,
            locked: false,
            orderedAt: Math.floor(Date.now() / 1000)
        });
        persistCart();
        renderCart();
    }

    function updateLineQty(lineId, rawValue) {
        const item = cart.get(lineId);
        if (!item || item.locked) return;
        const qty = Number(rawValue);
        if (!Number.isFinite(qty)) {
            renderCart();
            return;
        }
        const next = Math.round(qty * 1000) / 1000;
        if (next === 0) {
            cart.delete(lineId);
        } else if (next > 0 && !allowNegativeStock && productQtyInCart(item.productId, lineId) + next > Math.floor(item.stock)) {
            window.PowerPOSToast(`Only ${formatQty(item.stock)}${item.unit ? ' ' + item.unit : ''} available.`, "error");
            renderCart();
            return;
        } else if (Math.abs(next) > 100000) {
            window.PowerPOSToast("Quantity is out of range.", "error");
            renderCart();
            return;
        } else {
            item.qty = next;
        }
        if (cart.size === 0) resetOrderStartedAt();
        persistCart();
        renderCart();
    }

    function changeQty(lineId, direction) {
        const item = cart.get(lineId);
        if (!item) return;
        if (item.locked && direction !== "delete-locked") {
            window.PowerPOSToast("Held items are locked. Add the same menu again as a new line.", "info");
            return;
        }
        if (direction === "delete-locked") {
            if (!canDeletePending) {
                window.PowerPOSToast("Only an Administrator or Manager can delete a held item.", "error");
                return;
            }
            if (!window.confirm(`Delete ${item.name} from this held bill?`)) return;
            cart.delete(lineId);
        } else if (direction === "remove") {
            cart.delete(lineId);
        } else {
            const next = item.qty + (direction === "increase" ? 1 : -1);
            if (next === 0) {
                cart.delete(lineId);
            } else if (next > 0 && !allowNegativeStock && productQtyInCart(item.productId, lineId) + next > Math.floor(item.stock)) {
                window.PowerPOSToast(`Only ${formatQty(item.stock)}${item.unit ? ' ' + item.unit : ''} available.`, "error");
                return;
            } else {
                item.qty = next;
            }
        }
        if (cart.size === 0) resetOrderStartedAt();
        persistCart();
        renderCart();
    }

    function filterProducts() {
        const query = searchTerm.trim().toLowerCase();
        let visible = 0;
        cards.forEach((card) => {
            const categoryMatch =
                activeCategory === "all" || String(card.dataset.category) === String(activeCategory);
            const haystack = `${card.dataset.name} ${card.dataset.barcode}`.toLowerCase();
            const searchMatch = query === "" || haystack.includes(query);
            const show = categoryMatch && searchMatch;
            card.classList.toggle("is-hidden", !show);
            if (show) visible++;
        });
        if (noResults) noResults.classList.toggle("is-hidden", visible !== 0);
        if (grid) grid.classList.toggle("is-hidden", visible === 0);
    }

    function setCategory(tab) {
        activeCategory = tab.dataset.category;
        categoryTabs.forEach((item) => item.classList.toggle("is-active", item === tab));
        filterProducts();
    }

    function openCart() {
        cartEl.classList.add("is-open");
        if (cartScrim) cartScrim.classList.add("is-visible");
        document.body.classList.add("cart-open");
    }

    function closeCart() {
        cartEl.classList.remove("is-open");
        if (cartScrim) cartScrim.classList.remove("is-visible");
        document.body.classList.remove("cart-open");
    }

    function cashPaid() {
        if (paymentMethod !== "cash") return currentTotal;
        return Math.max(0, Number(paidInput.value) || 0);
    }

    function updateChange() {
        const paid = cashPaid();
        const change = paid - currentTotal;
        changeAmount.textContent = formatMoney(Math.max(0, change));
        changeBox.classList.toggle("is-short", change < 0);
        changeBox.querySelector("span").textContent = change < 0 ? "Still due" : "Change";
        if (change < 0) {
            changeAmount.textContent = formatMoney(Math.abs(change));
        }
        completeBtn.disabled = currentTotal > 0 && paid < currentTotal;
    }

    function renderQuickCash() {
        if (!quickCash) return;
        const values = [];
        const add = (value) => {
            const rounded = Math.round(value * 100) / 100;
            if (rounded >= currentTotal && !values.includes(rounded)) values.push(rounded);
        };
        add(currentTotal);
        add(Math.ceil(currentTotal / 50) * 50);
        add(Math.ceil(currentTotal / 100) * 100);
        add(Math.ceil(currentTotal / 500) * 500);
        while (values.length < 4) {
            add(values[values.length - 1] + 100);
        }
        quickCash.innerHTML = values
            .slice(0, 4)
            .map(
                (value, index) =>
                    `<button type="button" data-cash-amount="${value}">${index === 0 ? "Exact" : formatMoney(value)}</button>`
            )
            .join("");
    }

    async function renderPromptPay() {
        if (!promptpayPanel) return;
        promptpayPanel.hidden = false;
        if (promptpayTotal) promptpayTotal.textContent = formatMoney(currentTotal);
        if (promptpayQr) promptpayQr.innerHTML = "";
        if (!promptpayConfigured) {
            if (promptpayStatus) promptpayStatus.textContent = "PromptPay is not configured for this shop. Set it in Shop settings.";
            if (promptpayAccount) promptpayAccount.textContent = "";
            return;
        }
        if (!window.qrcode) {
            if (promptpayStatus) promptpayStatus.textContent = "QR generator is unavailable.";
            return;
        }
        const requestId = ++promptpayRequest;
        if (promptpayStatus) promptpayStatus.textContent = "Generating PromptPay QR…";
        try {
            const response = await fetch("api/promptpay.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-Token": csrfToken
                },
                body: JSON.stringify({ shop_id: Number(shopId), amount: currentTotal })
            });
            const payload = await response.json().catch(() => null);
            if (requestId !== promptpayRequest) return;
            if (!response.ok || !payload || !payload.ok) {
                throw new Error((payload && payload.message) || "PromptPay QR could not be generated.");
            }
            const qr = qrcode(0, "M");
            qr.addData(payload.payload);
            qr.make();
            if (promptpayQr) {
                promptpayQr.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 4, alt: { text: "PromptPay QR" } });
            }
            if (promptpayName) promptpayName.textContent = payload.account_name || "PromptPay";
            if (promptpayAccount) promptpayAccount.textContent = payload.account ? "PromptPay · " + payload.account : "PromptPay";
            if (promptpayStatus) promptpayStatus.textContent = "Scan with a Thai banking app to pay " + formatMoney(payload.amount) + ".";
        } catch (error) {
            if (requestId !== promptpayRequest) return;
            if (promptpayStatus) promptpayStatus.textContent = error.message || "PromptPay QR could not be generated.";
        }
    }

    function selectPaymentMethod(method) {
        paymentMethod = method;
        payMethods.forEach((label) => {
            const active = label.dataset.payMethod === method;
            label.classList.toggle("is-active", active);
            const radio = label.querySelector("input");
            if (radio) radio.checked = active;
        });
        cashFields.hidden = method !== "cash";
        if (promptpayPanel) {
            if (method === "qr") {
                renderPromptPay();
            } else {
                promptpayPanel.hidden = true;
                promptpayRequest++;
            }
        }
        updateChange();
    }

    async function printPrebill() {
        if (cart.size === 0) return;
        const { subtotal, discount, service, vat, total } = totals();
        const groups = new Map();
        cart.forEach((item) => {
            const key = String(item.productId);
            const group = groups.get(key) || { name: item.name, qty: 0, total: 0, unit: item.unit };
            group.qty += item.qty;
            group.total += item.price * item.qty;
            groups.set(key, group);
        });
        const rows = Array.from(groups.values()).filter((group) => group.qty !== 0).map((group) => `
            <div class="prebill-item">
                <span class="prebill-qty">${escapeHtml(formatQty(group.qty))}×</span>
                <span class="prebill-name">${escapeHtml(group.name)}${group.unit ? ' <small>/ ' + escapeHtml(group.unit) + '</small>' : ''}</span>
                <span class="prebill-amount">${formatMoney(group.total)}</span>
            </div>`).join("");
        if (prebillItems) prebillItems.innerHTML = rows;
        if (prebillSubtotal) prebillSubtotal.textContent = formatMoney(subtotal);
        if (prebillDiscount) prebillDiscount.textContent = "−" + formatMoney(discount);
        if (prebillDiscountRow) prebillDiscountRow.hidden = discount <= 0;
        if (prebillServiceRow) prebillServiceRow.hidden = service <= 0;
        if (prebillService) prebillService.textContent = formatMoney(service);
        if (prebillVatRow) prebillVatRow.hidden = vat <= 0;
        if (prebillVat) prebillVat.textContent = formatMoney(vat);
        if (prebillTotal) prebillTotal.textContent = formatMoney(total);
        if (prebillDate) prebillDate.textContent = new Date().toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
        const note = saleNote.value.trim();
        if (prebillNote) prebillNote.hidden = note === "";
        if (prebillNoteText) prebillNoteText.textContent = note;

        if (prebillPromptpay) prebillPromptpay.hidden = true;
        if (prebillPromptpayQr) prebillPromptpayQr.innerHTML = "";
        if (window.qrcode && prebillPromptpayQr) {
            try {
                const response = await fetch("api/promptpay.php", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                        "X-CSRF-Token": csrfToken
                    },
                    body: JSON.stringify({ shop_id: Number(shopId), amount: total })
                });
                const payload = await response.json().catch(() => null);
                if (response.ok && payload && payload.ok) {
                    const qr = qrcode(0, "M");
                    qr.addData(payload.payload);
                    qr.make();
                    prebillPromptpayQr.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 3, alt: { text: "PromptPay QR" } });
                    if (prebillPromptpayAmount) prebillPromptpayAmount.textContent = formatMoney(payload.amount);
                    if (prebillPromptpayAccount) prebillPromptpayAccount.textContent = payload.account ? "PromptPay · " + payload.account : "PromptPay";
                    if (prebillPromptpay) prebillPromptpay.hidden = false;
                }
            } catch (error) {
                if (prebillPromptpay) prebillPromptpay.hidden = true;
            }
        }

        const paper = prebillPaper ? prebillPaper.value : "thermal";
        document.body.classList.toggle("prebill-a4", paper === "a4");
        if (prebillPageStyle) {
            prebillPageStyle.textContent = paper === "a4"
                ? "@media print { @page { size: A4 portrait; margin: 12mm; } }"
                : "@media print { @page { size: 80mm auto; margin: 4mm; } }";
        }
        document.body.classList.add("printing-prebill");
        const cleanup = () => {
            document.body.classList.remove("printing-prebill");
            document.body.classList.remove("prebill-a4");
        };
        window.addEventListener("afterprint", cleanup, { once: true });
        window.print();
        window.setTimeout(cleanup, 60000);
    }

    async function sendNativeBill(kind, saleId = 0) {
        if (orderOnly) { window.PowerPOSToast("Order-only accounts cannot print.", "info"); return false; }
        if (!nativeInvoke) {
            window.PowerPOSToast("Native printing is not available in this browser.", "error");
            return false;
        }
        const { discount } = totals();
        const payload = {
            shop_id: Number(shopId),
            kind,
            discount,
            note: saleNote ? saleNote.value.trim() : ""
        };
        if (kind === "prebill") {
            payload.items = Array.from(cart.values()).map((item) => ({
                product_id: Number(item.productId),
                qty: item.qty
            }));
            if (printBillNativeBtn) printBillNativeBtn.disabled = true;
        } else if (saleId) {
            payload.sale_id = Number(saleId);
        }
        try {
            const response = await fetch("api/native-print.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-Token": csrfToken
                },
                body: JSON.stringify(payload)
            });
            const data = await response.json().catch(() => null);
            if (!response.ok || !data || !data.ok) {
                throw new Error((data && data.message) || "The bill could not be prepared for the printer.");
            }
            const job = btoa(JSON.stringify({ printers: data.printers || [], payload: data.payload }));
            sendLocalPrint("localprint://print?data=" + encodeURIComponent(job));
            window.PowerPOSToast((kind === "receipt" ? "Receipt" : "Bill") + " sent to " + (data.printers || []).length + " printer(s).", "success");
            return true;
        } catch (error) {
            window.PowerPOSToast(error.message || "The bill could not be printed.", "error");
            return false;
        } finally {
            if (kind === "prebill" && printBillNativeBtn) printBillNativeBtn.disabled = false;
        }
    }

    async function nativePrintPrebill() {
        const printed = await sendNativeBill("prebill");
        if (!printed) printPrebill();
    }

    function renderCheckoutItemSummary() {
        if (!checkoutItemSummary) return;
        const groups = new Map();
        cart.forEach((item) => {
            const key = String(item.productId);
            const group = groups.get(key) || { name: item.name, qty: 0, total: 0, unit: item.unit };
            group.qty += item.qty;
            group.total += item.price * item.qty;
            groups.set(key, group);
        });
        if (groups.size === 0) {
            checkoutItemSummary.innerHTML = "";
            checkoutItemSummary.hidden = true;
            return;
        }
        const totalQty = cartQty();
        const rows = Array.from(groups.values()).map((group) => `
            <div class="checkout-summary-row">
                <span class="checkout-summary-qty">${escapeHtml(formatQty(group.qty))}×</span>
                <span class="checkout-summary-name">${escapeHtml(group.name)}${group.unit ? ' <small>/ ' + escapeHtml(group.unit) + '</small>' : ''}</span>
                <span class="checkout-summary-total">${formatMoney(group.total)}</span>
            </div>`).join("");
        checkoutItemSummary.innerHTML = `
            <div class="checkout-summary-head">
                <span>Order summary</span>
                <span>${formatQty(totalQty)} item${Number(totalQty) === 1 ? "" : "s"} · ${groups.size} menu${groups.size === 1 ? "" : "s"}</span>
            </div>
            ${rows}`;
        checkoutItemSummary.hidden = false;
    }

    function openCheckout() {
        if (orderOnly) {
            window.PowerPOSToast("Order-only accounts can add items but cannot charge.", "info");
            return;
        }
        if (cart.size === 0) return;
        const { subtotal, total } = totals();
        if (subtotal <= 0) {
            window.PowerPOSToast("Add items or correct the order before taking payment.", "error");
            return;
        }
        if (hasNegativeNetQty()) {
            window.PowerPOSToast("A quantity correction is larger than the original quantity.", "error");
            return;
        }
        renderCheckoutItemSummary();
        currentTotal = total;
        modalTotal.textContent = formatMoney(total);
        checkoutError.classList.add("is-hidden");
        checkoutError.querySelector("span").textContent = "";
        paidInput.value = total.toFixed(2);
        saleNote.value = "";
        if (receiptEmail) receiptEmail.value = "";
        completeBtn.disabled = false;
        completeBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg> Complete sale';
        if (continueOrderBtn) continueOrderBtn.disabled = false;
        selectPaymentMethod("cash");
        renderQuickCash();
        updateChange();
        modal.hidden = false;
        document.body.style.overflow = "hidden";
        window.setTimeout(() => {
            const firstMethod = modal.querySelector(".pay-method");
            if (firstMethod) firstMethod.focus();
            else paidInput.focus();
        }, 60);
    }

    function closeModal() {
        modal.hidden = true;
        document.body.style.overflow = "";
        checkoutBtn.focus();
    }

    function requestCloseModal() {
        if (!modal || modal.hidden) return;
        if (window.confirm("Cancel this payment? The order will stay in the cart.")) closeModal();
    }

    function openBarcodeModal(card) {
        if (!barcodeModal || !card) return;
        const sourceSvg = card.querySelector(".product-barcode .barcode-svg");
        if (!sourceSvg) return;
        barcodeLarge.innerHTML = "";
        barcodeLarge.appendChild(sourceSvg.cloneNode(true));
        barcodeLargeCode.textContent = card.dataset.barcode || "";
        barcodeModal.hidden = false;
        document.body.style.overflow = "hidden";
    }

    function closeBarcodeModal() {
        if (!barcodeModal || barcodeModal.hidden) return;
        barcodeModal.hidden = true;
        document.body.style.overflow = "";
    }

    function showCheckoutError(message) {
        checkoutError.querySelector("span").textContent = message;
        checkoutError.classList.remove("is-hidden");
        checkoutError.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function updateStockFromSoldItems(items) {
        if (!Array.isArray(items)) return;
        items.forEach((sold) => {
            const id = String(sold.product_id);
            const remaining = Number(sold.remaining_qty);
            const product = productMap.get(id);
            if (product) product.stock = remaining;

            const card = grid ? grid.querySelector(`.product-card[data-product-id="${id}"]`) : null;
            if (!card) return;
            card.dataset.stock = String(remaining);
            const lowStock = Number(card.dataset.lowStock || 0);
            const isOut = remaining <= 0 && !allowNegativeStock;

            card.classList.toggle("is-out", isOut);
            card.disabled = isOut;
            if (isOut) {
                card.setAttribute("aria-disabled", "true");
                card.setAttribute("title", "Out of stock");
            } else {
                card.removeAttribute("aria-disabled");
                card.removeAttribute("title");
            }

            const badge = card.querySelector(".product-stock");
            if (!badge) return;
            const unitSuffix = product && product.unit ? " " + product.unit : "";
            let label = formatQty(remaining) + unitSuffix;
            let classes = "product-stock";
            if (isOut) {
                classes += " is-out";
                label = "Out of stock";
            } else if (remaining <= 0) {
                classes += " is-negative";
            } else if (remaining <= lowStock) {
                classes += " is-low";
                label = formatQty(remaining) + " left";
            }
            badge.className = classes;
            badge.textContent = label;
        });
    }

    async function submitCheckout() {
        const { subtotal, discount, total } = totals();
        if (cart.size === 0) {
            closeModal();
            return;
        }
        if (paymentMethod === "cash" && cashPaid() < total) {
            showCheckoutError("The cash received is less than the amount due.");
            return;
        }
        const receiptEmailValue = receiptEmail ? receiptEmail.value.trim() : "";
        if (receiptEmailValue !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(receiptEmailValue)) {
            showCheckoutError("Enter a valid email address for the receipt, or leave it blank.");
            if (receiptEmail) receiptEmail.focus();
            return;
        }

        const items = Array.from(cart.values()).map((item) => ({
            product_id: Number(item.productId),
            qty: item.qty
        }));
        // Keep the whole checkout flow in one tab. After the sale succeeds,
        // the receipt replaces the register page.
        completeBtn.disabled = true;
        completeBtn.innerHTML = '<span class="btn-spinner"></span> Processing…';
        if (continueOrderBtn) continueOrderBtn.disabled = true;

        try {
            const response = await fetch("api/checkout.php", {
                method: "POST",
                credentials: "same-origin",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-Token": csrfToken
                },
                body: JSON.stringify({
                    shop_id: Number(shopId),
                    items,
                    discount,
                    payment_method: paymentMethod,
                    paid: paymentMethod === "cash" ? cashPaid() : total,
                    note: saleNote.value.trim(),
                    receipt_email: receiptEmailValue
                })
            });

            let payload = null;
            try {
                payload = await response.json();
            } catch (error) {
                payload = null;
            }

            if (!response.ok || !payload || !payload.ok) {
                const message =
                    (payload && payload.message) ||
                    "We could not complete this sale. Please check the order and try again.";
                showCheckoutError(message);
                completeBtn.disabled = false;
                completeBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg> Complete sale';
                if (continueOrderBtn) continueOrderBtn.disabled = false;
                if (response.status === 401) {
                    window.setTimeout(() => (window.location.href = "login.php"), 1200);
                }
                return;
            }

            const receiptHref = new URL(payload.receipt_url || "sales.php", window.location.href);
            receiptHref.searchParams.set("paper", receiptPaper && receiptPaper.value === "a4" ? "a4" : "thermal");
            const receiptUrl = receiptHref.href;

            // The sale is committed. Clear the persisted order before any
            // optional UI work so a receipt/printer failure cannot leave the
            // paid order in the register.
            cart.clear();
            resetOrderStartedAt();
            persistCart();
            clearStoredCartKeys();
            renderCart();

            // The sale is already committed. Keep a UI problem from being
            // reported as a failed checkout; fall back to opening the receipt.
            try {
                try {
                    window.sessionStorage.removeItem(storageKey);
                } catch (error) {
                    /* noop */
                }
                if (lastReceiptLink) {
                    lastReceiptLink.href = receiptUrl;
                    lastReceiptLink.hidden = false;
                }
                updateStockFromSoldItems(payload.items);
                cart.clear();
                resetOrderStartedAt();
                persistCart();
                if (discountInput) {
                    discountInput.value = "";
                    if (discountDetails) discountDetails.open = false;
                }
                saleNote.value = "";
                if (receiptEmail) receiptEmail.value = "";
                closeModal();
                closeCart();
                renderCart();

                if (nativeInvoke) {
                    const printed = await sendNativeBill("receipt", payload.sale_id);
                    if (printed) {
                        const previewHref = new URL(receiptUrl);
                        previewHref.searchParams.delete("print");
                        window.PowerPOSToast("Receipt printed. Opening the receipt page…", "success");
                        window.setTimeout(function () {
                            window.location.href = previewHref.href;
                        }, 250);
                        return;
                    }
                }

                window.PowerPOSToast("Sale completed. Opening receipt…", "success");
                window.setTimeout(() => {
                    window.location.href = receiptUrl;
                }, 250);
            } catch (uiError) {
                console.error("PowerPOS completed the sale but could not reset the register UI", uiError);
                window.location.href = receiptUrl;
            }
        } catch (error) {
            console.error("PowerPOS checkout failed", error);
            showCheckoutError("Network error. Check the server connection and try again.");
            completeBtn.disabled = false;
            completeBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"></use></svg> Complete sale';
            if (continueOrderBtn) continueOrderBtn.disabled = false;
        }
    }

    // Catalog events
    if (grid) {
        grid.addEventListener("click", (event) => {
            const barcodeArea = event.target.closest(".product-barcode");
            const card = event.target.closest(".product-card");
            if (barcodeArea && card) {
                event.preventDefault();
                event.stopPropagation();
                openBarcodeModal(card);
                return;
            }
            if (!card || card.disabled || event.detail > 1) return;
            event.preventDefault();
            addToCart(card);
        });
    }

    categoryTabs.forEach((tab, index) => {
        tab.addEventListener("click", () => setCategory(tab));
        tab.addEventListener("keydown", (event) => {
            if (event.key === "ArrowUp") {
                event.preventDefault();
                if (searchInput) {
                    searchInput.focus();
                    searchInput.select();
                }
                return;
            }
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                const direction = event.key === "ArrowRight" ? 1 : -1;
                const next = categoryTabs[(index + direction + categoryTabs.length) % categoryTabs.length];
                if (next) next.focus();
            } else if (event.key === "Home" || event.key === "End") {
                event.preventDefault();
                const target = event.key === "Home" ? categoryTabs[0] : categoryTabs[categoryTabs.length - 1];
                if (target) target.focus();
            }
        });
    });

    if (searchInput) {
        searchInput.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowDown") return;
            const activeCategory = document.querySelector(".category-tab.is-active");
            if (activeCategory) {
                event.preventDefault();
                activeCategory.focus();
            }
        });
    }

    const CAMERA_BARCODE_FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "itf", "codabar"];

    function showCameraError(message) {
        if (cameraScanStatus) cameraScanStatus.textContent = "Camera unavailable";
        if (cameraScanError) {
            cameraScanError.textContent = message;
            cameraScanError.hidden = false;
        }
    }

    function stopCameraScanner() {
        cameraActive = false;
        cameraScanLocked = false;
        if (cameraScanTimer) {
            window.clearTimeout(cameraScanTimer);
            cameraScanTimer = 0;
        }
        if (cameraControls) {
            try { cameraControls.stop(); } catch (error) { /* noop */ }
            cameraControls = null;
        }
        if (cameraStream) {
            cameraStream.getTracks().forEach((track) => track.stop());
            cameraStream = null;
        }
        if (cameraScanVideo) {
            try { cameraScanVideo.pause(); } catch (error) { /* noop */ }
            cameraScanVideo.srcObject = null;
        }
        cameraDetector = null;
    }

    function closeCameraScanner() {
        stopCameraScanner();
        if (cameraScanModal) cameraScanModal.hidden = true;
        if (cameraPhotoInput) cameraPhotoInput.value = "";
    }

    function requestCloseCameraScanner() {
        if (!cameraScanModal || cameraScanModal.hidden) return;
        if (window.confirm("Stop the camera scanner?")) closeCameraScanner();
    }

    async function cameraNativeFormats() {
        if (!("BarcodeDetector" in window)) return [];
        try {
            const supported = await window.BarcodeDetector.getSupportedFormats();
            return CAMERA_BARCODE_FORMATS.filter((format) => supported.includes(format));
        } catch (error) {
            return [];
        }
    }

    async function loadZXingBrowser() {
        if (window.ZXingBrowser) return window.ZXingBrowser;
        await new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "assets/js/zxing-browser.js";
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
        return window.ZXingBrowser || null;
    }

    async function decodeBarcodePhoto(file) {
        const imageUrl = URL.createObjectURL(file);
        try {
            const image = await new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = reject;
                img.src = imageUrl;
            });
            const maxSide = 1600;
            const scale = Math.min(1, maxSide / Math.max(image.naturalWidth || 1, image.naturalHeight || 1));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round((image.naturalWidth || 1) * scale));
            canvas.height = Math.max(1, Math.round((image.naturalHeight || 1) * scale));
            const context = canvas.getContext("2d");
            if (!context) throw new Error("The photo could not be read.");
            context.drawImage(image, 0, 0, canvas.width, canvas.height);

            const formats = await cameraNativeFormats();
            if (formats.length) {
                try {
                    const detector = new window.BarcodeDetector({ formats });
                    const results = await detector.detect(canvas);
                    if (results.length && results[0].rawValue) return String(results[0].rawValue);
                } catch (error) {
                    /* fall through to ZXing */
                }
            }

            const zxing = await loadZXingBrowser();
            if (!zxing) throw new Error("Barcode scanner is unavailable.");
            const reader = new zxing.BrowserMultiFormatReader();
            const result = await reader.decodeFromCanvas(canvas);
            return result && typeof result.getText === "function" ? result.getText() : "";
        } finally {
            URL.revokeObjectURL(imageUrl);
        }
    }

    function handleCameraScan(rawCode) {
        if (cameraScanLocked) return;
        const code = String(rawCode || "").trim();
        if (!code) return;
        cameraScanLocked = true;
        closeCameraScanner();
        searchInput.value = code;
        searchTerm = code;
        filterProducts();
        const exactMatches = cards.filter(
            (card) => card.dataset.barcode.toLowerCase() === code.toLowerCase() && !card.disabled
        );
        if (exactMatches.length === 1) {
            addToCart(exactMatches[0]);
            searchInput.select();
        } else if (exactMatches.length > 1) {
            window.PowerPOSToast(`Barcode ${code} matches ${exactMatches.length} products. Choose the variant below.`, "info");
        } else {
            window.PowerPOSToast(`No product found for barcode ${code}.`, "error");
        }
    }

    async function startCameraScanner() {
        cameraScanLocked = false;
        if (cameraScanModal) cameraScanModal.hidden = false;
        if (cameraScanError) {
            cameraScanError.hidden = true;
            cameraScanError.textContent = "";
        }
        if (cameraScanStatus) cameraScanStatus.textContent = "Starting camera…";
        if (cameraScanVideo) cameraScanVideo.srcObject = null;

        if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
            showCameraError("Camera access needs HTTPS or localhost. You can still use Take a photo instead.");
            return;
        }

        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: { ideal: "environment" } },
                audio: false
            });
            if (!cameraScanVideo) throw new Error("Camera preview is unavailable.");
            cameraScanVideo.srcObject = cameraStream;
            await cameraScanVideo.play();
            cameraActive = true;
            if (cameraScanStatus) cameraScanStatus.textContent = "Point the barcode inside the frame.";

            const formats = await cameraNativeFormats();
            if (formats.length) {
                cameraDetector = new window.BarcodeDetector({ formats });
                const scan = async () => {
                    if (!cameraActive || !cameraDetector) return;
                    try {
                        const results = await cameraDetector.detect(cameraScanVideo);
                        if (results.length && results[0].rawValue) {
                            handleCameraScan(results[0].rawValue);
                            return;
                        }
                    } catch (error) {
                        /* keep scanning */
                    }
                    if (cameraActive) cameraScanTimer = window.setTimeout(scan, 180);
                };
                scan();
                return;
            }

            const zxing = await loadZXingBrowser();
            if (!zxing) throw new Error("Barcode scanner is unavailable.");
            const reader = new zxing.BrowserMultiFormatReader();
            cameraControls = await reader.decodeFromStream(cameraStream, cameraScanVideo, (result) => {
                if (result) handleCameraScan(result.getText());
            });
        } catch (error) {
            const message = error && error.name === "NotAllowedError"
                ? "Camera permission was denied. Allow camera access or use Take a photo instead."
                : error && error.name === "NotFoundError"
                    ? "No camera was found. Use Take a photo instead or enter the barcode."
                    : (error && error.message) || "The camera could not be started.";
            showCameraError(message);
        }
    }

    if (cameraScanOpen) {
        cameraScanOpen.addEventListener("click", startCameraScanner);
    }
    if (cameraScanClose) cameraScanClose.addEventListener("click", requestCloseCameraScanner);
    if (cameraScanCancel) cameraScanCancel.addEventListener("click", requestCloseCameraScanner);
    if (cameraScanModal) {
        cameraScanModal.addEventListener("click", (event) => {
            if (event.target === cameraScanModal) requestCloseCameraScanner();
        });
    }
    if (cameraPhotoBtn) {
        cameraPhotoBtn.addEventListener("click", () => {
            if (cameraPhotoInput) {
                cameraPhotoInput.value = "";
                cameraPhotoInput.click();
            }
        });
    }
    if (cameraPhotoInput) {
        cameraPhotoInput.addEventListener("change", async () => {
            const file = cameraPhotoInput.files && cameraPhotoInput.files[0];
            if (!file) return;
            if (cameraScanStatus) cameraScanStatus.textContent = "Reading barcode from photo…";
            if (cameraScanError) cameraScanError.hidden = true;
            try {
                const code = await decodeBarcodePhoto(file);
                if (code) {
                    handleCameraScan(code);
                } else {
                    showCameraError("No barcode was found in the photo. Try again or enter it manually.");
                }
            } catch (error) {
                showCameraError(error && error.message ? error.message : "The barcode could not be read from that photo.");
            } finally {
                cameraPhotoInput.value = "";
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", () => {
            searchTerm = searchInput.value;
            filterProducts();
        });
        searchInput.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                const query = searchInput.value.trim().toLowerCase();
                const exactMatches = cards.filter(
                    (card) => card.dataset.barcode.toLowerCase() === query && !card.disabled
                );
                const visibleCards = cards.filter(
                    (card) => !card.classList.contains("is-hidden") && !card.disabled
                );
                if (exactMatches.length === 1) {
                    addToCart(exactMatches[0]);
                    searchInput.select();
                } else if (exactMatches.length > 1) {
                    window.PowerPOSToast(
                        `Barcode ${searchInput.value.trim()} matches ${exactMatches.length} products. Choose the variant below.`,
                        "info"
                    );
                } else if (visibleCards.length === 1) {
                    addToCart(visibleCards[0]);
                    searchInput.select();
                }
            }
            if (event.key === "Escape") {
                searchInput.value = "";
                searchTerm = "";
                filterProducts();
                searchInput.blur();
            }
        });
    }

    if (clearSearch) {
        clearSearch.addEventListener("click", () => {
            searchInput.value = "";
            searchTerm = "";
            filterProducts();
            searchInput.focus();
        });
    }

    // Cart events
    cartItemsEl.addEventListener("click", (event) => {
        const button = event.target.closest("[data-cart-action]");
        if (!button) return;
        const row = button.closest("[data-cart-id]");
        if (!row) return;
        if (button.dataset.cartAction === "print-kitchen-line") {
            reprintKitchenItem(row.dataset.cartId);
            return;
        }
        changeQty(row.dataset.cartId, button.dataset.cartAction);
    });
    cartItemsEl.addEventListener("change", (event) => {
        const input = event.target.closest("[data-qty-input]");
        if (!input) return;
        const row = input.closest("[data-cart-id]");
        if (row) updateLineQty(row.dataset.cartId, input.value);
    });
    cartItemsEl.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && event.target.matches("[data-qty-input]")) {
            event.preventDefault();
            event.target.blur();
        }
    });

    cartClear.addEventListener("click", () => {
        if (cart.size === 0) return;
        if (!canDeletePending && Array.from(cart.values()).some((item) => item.locked)) {
            window.PowerPOSToast("Only an Administrator or Manager can delete held items.", "error");
            return;
        }
        if (!window.confirm("Clear all items from this order?")) return;
        cart.clear();
        resetOrderStartedAt();
        persistCart();
        renderCart();
    });

    if (discountInput) {
        discountInput.addEventListener("input", renderTotals);
    }
    if (saleNote) {
        saleNote.addEventListener("input", renderCartNote);
    }

    checkoutBtn.addEventListener("click", openCheckout);
    if (holdBillBtn) holdBillBtn.addEventListener("click", openHoldBillModal);
    if (printKitchenBtn) printKitchenBtn.addEventListener("click", printKitchen);
    if (printBillBtn) printBillBtn.addEventListener("click", () => {
        if (nativeInvoke) nativePrintPrebill();
        else printPrebill();
    });
    if (printBillNativeBtn) {
        if (nativeInvoke) printBillNativeBtn.hidden = false;
        printBillNativeBtn.addEventListener("click", nativePrintPrebill);
    }
    if (holdBillForm) {
        holdBillForm.addEventListener("submit", (event) => {
            event.preventDefault();
            holdBill(holdNote ? holdNote.value : "");
        });
    }
    if (holdBillClose) holdBillClose.addEventListener("click", requestCloseHoldBillModal);
    if (holdBillCancel) holdBillCancel.addEventListener("click", requestCloseHoldBillModal);
    if (holdBillModal) {
        holdBillModal.addEventListener("click", (event) => {
            if (event.target === holdBillModal) requestCloseHoldBillModal();
        });
    }
    if (pendingBillsOpen) pendingBillsOpen.addEventListener("click", openPendingBills);
    if (pendingRailAll) pendingRailAll.addEventListener("click", openPendingBills);
    if (pendingRailPrev) pendingRailPrev.addEventListener("click", () => scrollPendingRail(-1));
    if (pendingRailNext) pendingRailNext.addEventListener("click", () => scrollPendingRail(1));
    if (pendingRailTrack) {
        pendingRailTrack.addEventListener("click", (event) => {
            const card = event.target.closest("[data-pending-action=resume]");
            if (card) resumePendingBill(Number(card.dataset.id));
        });
        pendingRailTrack.addEventListener("scroll", updatePendingRailArrows, { passive: true });
    }
    if (pendingRail) {
        window.addEventListener("resize", updatePendingRailArrows);
    }
    if (pendingBillsClose) pendingBillsClose.addEventListener("click", closePendingBills);
    if (pendingBillsDone) pendingBillsDone.addEventListener("click", () => {
        closePendingBills();
        if (cart.size === 0) searchInput.focus();
    });
    if (pendingBillsModal) {
        pendingBillsModal.addEventListener("click", (event) => {
            if (event.target === pendingBillsModal) closePendingBills();
        });
    }
    if (pendingBillsList) {
        pendingBillsList.addEventListener("click", (event) => {
            const button = event.target.closest("[data-pending-action]");
            if (!button) return;
            const id = Number(button.dataset.id);
            if (button.dataset.pendingAction === "resume") {
                resumePendingBill(id);
            } else if (button.dataset.pendingAction === "delete") {
                deletePendingBill(id);
            }
        });
    }
    mobileCartBtn.addEventListener("click", openCart);
    cartMobileClose.addEventListener("click", closeCart);
    if (cartScrim) cartScrim.addEventListener("click", closeCart);

    modalClose.addEventListener("click", requestCloseModal);
    modalCancel.addEventListener("click", requestCloseModal);
    if (continueOrderBtn) {
        continueOrderBtn.addEventListener("click", () => {
            closeModal();
            searchInput.focus();
        });
    }
    modal.addEventListener("click", (event) => {
        if (event.target === modal) requestCloseModal();
    });

    if (barcodeModal) {
        barcodeModalClose.addEventListener("click", closeBarcodeModal);
        barcodeModalDone.addEventListener("click", closeBarcodeModal);
        barcodeModal.addEventListener("click", (event) => {
            if (event.target === barcodeModal) closeBarcodeModal();
        });
    }

    payMethods.forEach((label) => {
        label.addEventListener("click", () => {
            const radio = label.querySelector("input");
            if (radio) {
                radio.checked = true;
                selectPaymentMethod(radio.value);
            }
        });
    });

    paidInput.addEventListener("input", updateChange);
    quickCash.addEventListener("click", (event) => {
        const button = event.target.closest("[data-cash-amount]");
        if (!button) return;
        paidInput.value = Number(button.dataset.cashAmount).toFixed(2);
        updateChange();
    });

    checkoutForm.addEventListener("submit", (event) => {
        event.preventDefault();
        submitCheckout();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            if (cameraScanModal && !cameraScanModal.hidden) {
                requestCloseCameraScanner();
                return;
            }
            if (barcodeModal && !barcodeModal.hidden) {
                closeBarcodeModal();
                return;
            }
            if (holdBillModal && !holdBillModal.hidden) {
                requestCloseHoldBillModal();
                return;
            }
            if (pendingBillsModal && !pendingBillsModal.hidden) {
                closePendingBills();
                return;
            }
            if (!modal.hidden) {
                requestCloseModal();
                return;
            }
            if (cartEl.classList.contains("is-open")) {
                closeCart();
                return;
            }
        }

        const tag = (document.activeElement && document.activeElement.tagName) || "";
        if (
            event.key === "/" &&
            !["INPUT", "TEXTAREA", "SELECT"].includes(tag) &&
            !(document.activeElement && document.activeElement.isContentEditable)
        ) {
            event.preventDefault();
            searchInput.focus();
        }
    });

    // Restore the saved cart and apply the initial view.
    setPendingCount(pendingCount);
    renderCart();
    filterProducts();
    startPendingClock();
    if (pendingCount > 0) {
        loadPendingBills();
    }

    // A completed sale clears session storage before the receipt opens. If
    // the browser restores this page from its back-forward cache, reload the
    // cart from storage so the paid order cannot reappear.
    window.addEventListener("pageshow", (event) => {
        if (!event.persisted) return;
        const stored = loadCart();
        cart.clear();
        stored.forEach((item, key) => cart.set(key, item));
        if (stored.size === 0) {
            resetOrderStartedAt();
            if (discountInput) discountInput.value = "";
        }
        renderCart();
    });

    if (app.dataset.autoPending === "1") {
        clearPendingEntryFlag();
        if (pendingRail) {
            pendingRail.classList.remove("is-highlight");
            void pendingRail.offsetWidth;
            pendingRail.classList.add("is-highlight");
            window.setTimeout(() => pendingRail.classList.remove("is-highlight"), 1400);
        }
    }
    if (cart.size > 0) {
        window.setTimeout(() => window.PowerPOSToast("Your saved order was restored.", "info"), 400);
    }
    if (orderOnly) {
        [checkoutBtn, printKitchenBtn, printBillBtn, printBillNativeBtn].forEach(function (button) {
            if (button) button.hidden = true;
        });
    }
})();


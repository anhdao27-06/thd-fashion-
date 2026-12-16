/* --- HỆ THỐNG ĐĂNG KÝ / ĐĂNG NHẬP, MENU TÀI KHOẢN, LỊCH SỬ ĐƠN HÀNG & RESET DỮ LIỆU --- */
(function () {
  const USERS_KEY = "thd_users_db";
  const CURRENT_USER_KEY = "thd_current_user";
  const ORDERS_KEY = "thd_orders_history";

  const ORDER_STATUSES = ["Đã đặt", "Chờ lấy hàng", "Đang giao", "Đã giao"];
  let activeOrderFilter = "ALL";

  const EYE_OPEN_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;

  const EYE_OFF_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

  const ICON_RECEIPT = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"></path><path d="M8 7h8"></path><path d="M8 11h8"></path><path d="M8 15h5"></path></svg>`;

  const ICON_RESET = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>`;

  const ICON_LOGOUT = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>`;

  const STATUS_ICON_PLACED = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M16 12h5v4h-5a2 2 0 0 1 0-4z"></path><path d="M7 5V3h9v2"></path></svg>`;

  const STATUS_ICON_PACKING = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`;

  const STATUS_ICON_SHIPPING = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13" rx="1"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>`;

  const STATUS_ICON_DELIVERED = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><polygon points="12 7.5 13.4 10.3 16.5 10.8 14.2 13 14.8 16.1 12 14.6 9.2 16.1 9.8 13 7.5 10.8 10.6 10.3 12 7.5"></polygon></svg>`;

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)) || null;
    } catch (e) {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }

  function getOrders() {
    try {
      return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveOrders(orders) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }

  function formatVND(amount) {
    const num = Number(amount) || 0;
    return num.toLocaleString("vi-VN") + "đ";
  }

  function parseCurrencyNumber(text) {
    if (!text) return 0;
    const digits = String(text).replace(/[^\d]/g, "");
    return Number(digits) || 0;
  }

  function isValidVietnamesePhone(phone) {
    const cleaned = (phone || "").replace(/[\s.-]/g, "");
    return /^(0|\+84)(3|5|7|8|9)\d{8}$/.test(cleaned);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((email || "").trim());
  }

  function isValidIdentity(identity) {
    const val = (identity || "").trim();
    if (!val) return false;
    if (val.includes("@")) {
      return isValidEmail(val);
    }
    return isValidVietnamesePhone(val);
  }

  function bindIdentityInputFilter() {
    ["reg-identity", "login-identity"].forEach((id) => {
      const inputEl = document.getElementById(id);
      if (!inputEl) return;

      inputEl.addEventListener("input", function () {
        const trimmedStart = this.value.replace(/^\s+/, "");
        if (/^[+\d]/.test(trimmedStart)) {
          this.value = trimmedStart.replace(/(?!^\+)[^\d]/g, "");
        }
        const errId = id === "reg-identity" ? "reg-error" : "login-error";
        const errEl = document.getElementById(errId);
        if (errEl && isValidIdentity(this.value)) {
          errEl.textContent = "";
        }
      });
    });
  }

  function normalizeOrderStatus(status) {
    if (ORDER_STATUSES.includes(status)) return status;
    return "Đã đặt";
  }

  function getNextOrderStatus(currentStatus) {
    const normalized = normalizeOrderStatus(currentStatus);
    const idx = ORDER_STATUSES.indexOf(normalized);
    if (idx === -1 || idx >= ORDER_STATUSES.length - 1) {
      return ORDER_STATUSES[0];
    }
    return ORDER_STATUSES[idx + 1];
  }

  window.cycleOrderStatus = function (orderCode) {
    const orders = getOrders();
    const target = orders.find((o) => o.code === orderCode);
    if (!target) return;
    target.status = getNextOrderStatus(target.status);
    saveOrders(orders);
    renderOrdersModal();
  };

  window.filterOrdersByStatus = function (status) {
    activeOrderFilter = status;
    renderOrdersModal();
  };

  function initAuthUI() {
    const navLinks = document.querySelector(".nav-links");
    if (navLinks && !document.getElementById("auth-nav-area")) {
      const li = document.createElement("li");
      li.id = "auth-nav-area";
      li.className = "auth-nav-box";
      navLinks.appendChild(li);
    }

    if (!document.getElementById("thd-auth-modal")) {
      const modalHTML = `
        <div id="thd-auth-modal" class="auth-modal-overlay" style="display:none;">
          <div class="auth-modal-card">
            <button type="button" class="auth-modal-close" id="close-auth-modal">&times;</button>
            <div class="auth-tabs">
              <button type="button" class="auth-tab active" data-tab="login">Đăng nhập</button>
              <button type="button" class="auth-tab" data-tab="register">Đăng ký</button>
            </div>
            <p id="auth-notice-msg" class="auth-notice" style="display:none;"></p>

            <form id="thd-login-form" class="auth-form">
              <div class="form-group">
                <label>Số điện thoại hoặc Email</label>
                <input type="text" id="login-identity" placeholder="Nhập SĐT hoặc Email..." required>
              </div>
              <div class="form-group">
                <label>Mật khẩu</label>
                <div class="password-input-wrap">
                  <input type="password" id="login-password" placeholder="Nhập mật khẩu..." required>
                  <button type="button" class="toggle-password-btn" data-target="login-password" aria-label="Hiện hoặc ẩn mật khẩu" title="Hiện/ẩn mật khẩu">${EYE_OPEN_SVG}</button>
                </div>
              </div>
              <span class="error-msg" id="login-error"></span>
              <button type="submit" class="btn btn-primary" style="width:100%; margin-top:8px;">Đăng nhập</button>
            </form>

            <form id="thd-register-form" class="auth-form" style="display:none;">
              <div class="form-group">
                <label>Họ và tên</label>
                <input type="text" id="reg-name" placeholder="Ví dụ: Nguyễn Minh Anh" required>
              </div>
              <div class="form-group">
                <label>Số điện thoại hoặc Email</label>
                <input type="text" id="reg-identity" placeholder="Nhập SĐT hoặc Email..." required>
              </div>
              <div class="form-group">
                <label>Mật khẩu</label>
                <div class="password-input-wrap">
                  <input type="password" id="reg-password" placeholder="Tối thiểu 6 ký tự" required>
                  <button type="button" class="toggle-password-btn" data-target="reg-password" aria-label="Hiện hoặc ẩn mật khẩu" title="Hiện/ẩn mật khẩu">${EYE_OPEN_SVG}</button>
                </div>
              </div>
              <div class="form-group">
                <label>Xác nhận mật khẩu</label>
                <div class="password-input-wrap">
                  <input type="password" id="reg-confirm-password" placeholder="Nhập lại mật khẩu" required>
                  <button type="button" class="toggle-password-btn" data-target="reg-confirm-password" aria-label="Hiện hoặc ẩn mật khẩu" title="Hiện/ẩn mật khẩu">${EYE_OPEN_SVG}</button>
                </div>
              </div>
              <span class="error-msg" id="reg-error"></span>
              <button type="submit" class="btn btn-primary" style="width:100%; margin-top:8px;">Tạo tài khoản</button>
            </form>
          </div>
        </div>

        <div id="thd-orders-modal" class="auth-modal-overlay" style="display:none;">
          <div class="auth-modal-card auth-orders-card">
            <button type="button" class="auth-modal-close" id="close-orders-modal">&times;</button>
            <h3 style="color: var(--primary); margin-bottom: 12px;">Lịch sử đơn hàng</h3>
            <div id="thd-orders-list" class="orders-list-box"></div>
          </div>
        </div>

        <div id="thd-confirm-dialog" class="auth-modal-overlay confirm-overlay" style="display:none;">
          <div class="auth-modal-card confirm-card">
            <div class="confirm-badge">XÁC NHẬN RESET DỮ LIỆU</div>
            <h3 class="confirm-title">Xóa toàn bộ dữ liệu & đơn hàng?</h3>
            <p class="confirm-desc">
              Thao tác này sẽ xóa sạch lịch sử đơn hàng, giỏ hàng, mã giảm giá và các thông tin đặt hàng đang hiển thị trên trình duyệt.
            </p>
            <div class="confirm-btn-group">
              <button type="button" id="cancel-reset-btn" class="confirm-btn-cancel">Để sau</button>
              <button type="button" id="confirm-reset-btn" class="confirm-btn-ok">Xác nhận Reset</button>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML("beforeend", modalHTML);
    }

    renderAuthNav();
    bindAuthEvents();
  }

  function resetPasswordVisibility() {
    document.querySelectorAll(".toggle-password-btn").forEach((btn) => {
      const inputEl = document.getElementById(btn.dataset.target);
      if (inputEl) {
        inputEl.type = "password";
      }
      btn.innerHTML = EYE_OPEN_SVG;
    });
  }

  function renderAuthNav() {
    const box = document.getElementById("auth-nav-area");
    if (!box) return;
    const user = getCurrentUser();

    if (user) {
      box.innerHTML = `
        <div class="auth-popover-wrap">
          <button type="button" id="btn-user-popover-toggle" class="auth-user-logged" aria-expanded="false">
            <span class="auth-user-name">👤 ${user.name}</span>
          </button>
          <div id="thd-account-popover" class="account-popover-card" style="display:none;">
            <div class="account-popover-header">
              <div class="account-popover-name">${user.name}</div>
              <div class="account-popover-sub">${user.identity}</div>
            </div>
            <div class="account-popover-section">
              <button type="button" id="popover-btn-orders" class="account-popover-item">
                ${ICON_RECEIPT}
                <span>Lịch sử đơn hàng</span>
              </button>
              <button type="button" id="popover-btn-reset" class="account-popover-item">
                ${ICON_RESET}
                <span>Reset dữ liệu</span>
              </button>
            </div>
            <div class="account-popover-divider"></div>
            <div class="account-popover-section">
              <button type="button" id="popover-btn-logout" class="account-popover-item danger">
                ${ICON_LOGOUT}
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        </div>
      `;
    } else {
      box.innerHTML = `
        <div class="auth-guest-btns">
          <button type="button" id="open-login-btn" class="btn-auth-login">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            Đăng nhập
          </button>
          <button type="button" id="open-register-btn" class="btn-auth-register">Đăng ký</button>
        </div>
      `;
    }
  }

  function closeAccountPopover() {
    const popover = document.getElementById("thd-account-popover");
    const toggle = document.getElementById("btn-user-popover-toggle");
    if (popover) popover.style.display = "none";
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  function renderOrdersModal() {
    const listEl = document.getElementById("thd-orders-list");
    const modal = document.getElementById("thd-orders-modal");
    const user = getCurrentUser();
    if (!listEl || !modal) return;

    if (!user) {
      window.openAuthModal(
        "login",
        "⚠️ Vui lòng đăng nhập để xem lịch sử đơn hàng.",
      );
      return;
    }

    const userOrders = getOrders().filter(
      (o) => o.ownerIdentity === user.identity,
    );
    const countByStatus = (st) =>
      userOrders.filter((o) => normalizeOrderStatus(o.status) === st).length;

    const filteredOrders =
      activeOrderFilter === "ALL"
        ? userOrders
        : userOrders.filter(
            (o) => normalizeOrderStatus(o.status) === activeOrderFilter,
          );

    const statusBarHTML = `
      <div class="order-status-bar">
        <div class="order-status-bar-top">
          <span class="order-status-heading">Đơn mua</span>
          <button type="button" class="order-status-all-btn ${activeOrderFilter === "ALL" ? "active" : ""}" onclick="filterOrdersByStatus('ALL')">
            Xem lịch sử mua hàng (${userOrders.length}) &gt;
          </button>
        </div>
        <div class="order-status-grid">
          <button type="button" class="order-status-tile ${activeOrderFilter === "Đã đặt" ? "active" : ""}" onclick="filterOrdersByStatus('Đã đặt')">
            <span class="order-status-icon-wrap">
              ${STATUS_ICON_PLACED}
              ${countByStatus("Đã đặt") > 0 ? `<span class="order-tile-badge">${countByStatus("Đã đặt")}</span>` : ""}
            </span>
            <span class="order-status-label">Đã đặt</span>
          </button>
          <button type="button" class="order-status-tile ${activeOrderFilter === "Chờ lấy hàng" ? "active" : ""}" onclick="filterOrdersByStatus('Chờ lấy hàng')">
            <span class="order-status-icon-wrap">
              ${STATUS_ICON_PACKING}
              ${countByStatus("Chờ lấy hàng") > 0 ? `<span class="order-tile-badge">${countByStatus("Chờ lấy hàng")}</span>` : ""}
            </span>
            <span class="order-status-label">Chờ lấy hàng</span>
          </button>
          <button type="button" class="order-status-tile ${activeOrderFilter === "Đang giao" ? "active" : ""}" onclick="filterOrdersByStatus('Đang giao')">
            <span class="order-status-icon-wrap">
              ${STATUS_ICON_SHIPPING}
              ${countByStatus("Đang giao") > 0 ? `<span class="order-tile-badge">${countByStatus("Đang giao")}</span>` : ""}
            </span>
            <span class="order-status-label">Đang giao</span>
          </button>
          <button type="button" class="order-status-tile ${activeOrderFilter === "Đã giao" ? "active" : ""}" onclick="filterOrdersByStatus('Đã giao')">
            <span class="order-status-icon-wrap">
              ${STATUS_ICON_DELIVERED}
              ${countByStatus("Đã giao") > 0 ? `<span class="order-tile-badge">${countByStatus("Đã giao")}</span>` : ""}
            </span>
            <span class="order-status-label">Đã giao</span>
          </button>
        </div>
      </div>
    `;

    const ordersListHTML =
      filteredOrders.length === 0
        ? `
          <div style="text-align:center; padding: 20px 10px; color: #757575;">
            <p style="margin-bottom: 12px;">
              ${
                activeOrderFilter === "ALL"
                  ? "Chưa có đơn hàng nào được ghi nhận."
                  : `Chưa có đơn hàng nào ở mục "${activeOrderFilter}".`
              }
            </p>
            <a href="collection.html" class="btn btn-primary">Đi mua sắm</a>
          </div>
        `
        : filteredOrders
            .slice()
            .reverse()
            .map((order) => {
              const statusText = normalizeOrderStatus(order.status);
              const statusClass =
                statusText === "Đã giao"
                  ? "status-done"
                  : statusText === "Đang giao"
                    ? "status-shipping"
                    : "status-pending";
              return `
                <div class="order-history-item">
                  <div class="order-item-top">
                    <b>Mã đơn: ${order.code}</b>
                    <button type="button" class="order-status-badge ${statusClass}" onclick="cycleOrderStatus('${order.code}')" title="Bấm để đổi trạng thái đơn hàng">
                      ${statusText} ↻
                    </button>
                  </div>
                  <div class="order-item-meta">Thời gian: ${order.createdAt} • PT: ${order.paymentMethod || "COD"}</div>
                  <div class="order-item-meta">Người nhận: ${order.customerName} — ${order.phone}</div>
                  <div class="order-item-meta">Địa chỉ: ${order.address}</div>
                  <div class="order-item-total">Tổng tiền: <b>${formatVND(order.total)}</b></div>
                </div>
              `;
            })
            .join("");

    listEl.innerHTML = statusBarHTML + ordersListHTML;
    modal.style.display = "flex";
  }

  function closeOrdersModal() {
    const modal = document.getElementById("thd-orders-modal");
    if (modal) modal.style.display = "none";
  }

  function openConfirmResetDialog() {
    const confirmDialog = document.getElementById("thd-confirm-dialog");
    if (confirmDialog) confirmDialog.style.display = "flex";
  }

  function closeConfirmResetDialog() {
    const confirmDialog = document.getElementById("thd-confirm-dialog");
    if (confirmDialog) confirmDialog.style.display = "none";
  }

  function clearDisplayedOrderAndCartUI() {
    Object.keys(localStorage).forEach((key) => {
      const lower = key.toLowerCase();
      if (
        lower.includes("order") ||
        lower.includes("cart") ||
        lower.includes("voucher") ||
        lower.includes("checkout")
      ) {
        localStorage.removeItem(key);
      }
    });
    sessionStorage.clear();

    const checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) checkoutForm.reset();

    document.querySelectorAll(".error-msg").forEach((el) => {
      el.textContent = "";
    });

    const summaryList = document.getElementById("order-summary-list");
    if (summaryList) summaryList.innerHTML = "";

    const checkoutDiscount = document.getElementById("checkout-discount");
    if (checkoutDiscount) checkoutDiscount.textContent = "-0đ";

    const checkoutVat = document.getElementById("checkout-vat");
    if (checkoutVat) checkoutVat.textContent = "0đ";

    const checkoutTotal = document.getElementById("checkout-total");
    if (checkoutTotal) checkoutTotal.textContent = "0đ";

    const cartBody = document.getElementById("cart-items-body");
    if (cartBody) cartBody.innerHTML = "";

    document.querySelectorAll(".cart-badge").forEach((badge) => {
      badge.textContent = "0";
    });
  }

  function executeResetAllData() {
    closeConfirmResetDialog();
    clearDisplayedOrderAndCartUI();
    window.location.reload();
  }

  window.openAuthModal = function (tab = "login", noticeText = "") {
    const modal = document.getElementById("thd-auth-modal");
    const notice = document.getElementById("auth-notice-msg");
    if (!modal) return;

    closeAccountPopover();
    closeConfirmResetDialog();
    resetPasswordVisibility();
    switchAuthTab(tab);
    if (noticeText) {
      notice.textContent = noticeText;
      notice.style.display = "block";
    } else {
      notice.style.display = "none";
    }
    modal.style.display = "flex";
  };

  function closeAuthModal() {
    const modal = document.getElementById("thd-auth-modal");
    if (modal) modal.style.display = "none";
    resetPasswordVisibility();
  }

  function switchAuthTab(tab) {
    document.querySelectorAll(".auth-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });
    document.getElementById("thd-login-form").style.display =
      tab === "login" ? "block" : "none";
    document.getElementById("thd-register-form").style.display =
      tab === "register" ? "block" : "none";
    document.getElementById("login-error").textContent = "";
    document.getElementById("reg-error").textContent = "";
  }

  function bindAuthEvents() {
    document.addEventListener("click", function (e) {
      const toggleBtn = e.target.closest(".toggle-password-btn");
      if (toggleBtn) {
        const inputEl = document.getElementById(toggleBtn.dataset.target);
        if (inputEl) {
          const isHidden = inputEl.type === "password";
          inputEl.type = isHidden ? "text" : "password";
          toggleBtn.innerHTML = isHidden ? EYE_OFF_SVG : EYE_OPEN_SVG;
        }
        return;
      }

      if (e.target.closest("#btn-user-popover-toggle")) {
        const popover = document.getElementById("thd-account-popover");
        const toggle = document.getElementById("btn-user-popover-toggle");
        if (popover) {
          const isOpen = popover.style.display === "block";
          popover.style.display = isOpen ? "none" : "block";
          if (toggle) toggle.setAttribute("aria-expanded", String(!isOpen));
        }
        return;
      }

      if (e.target.closest("#popover-btn-orders")) {
        closeAccountPopover();
        activeOrderFilter = "ALL";
        renderOrdersModal();
        return;
      }

      if (e.target.closest("#popover-btn-reset")) {
        closeAccountPopover();
        openConfirmResetDialog();
        return;
      }

      if (e.target.closest("#popover-btn-logout")) {
        closeAccountPopover();
        closeConfirmResetDialog();
        setCurrentUser(null);
        renderAuthNav();
        if (window.location.pathname.includes("checkout.html")) {
          window.location.href = "index.html";
        }
        return;
      }

      if (
        e.target.id === "close-orders-modal" ||
        e.target.id === "thd-orders-modal"
      ) {
        closeOrdersModal();
        return;
      }

      if (
        e.target.id === "cancel-reset-btn" ||
        e.target.id === "thd-confirm-dialog"
      ) {
        closeConfirmResetDialog();
        return;
      }

      if (e.target.closest("#confirm-reset-btn")) {
        executeResetAllData();
        return;
      }

      if (e.target.closest("#open-login-btn")) {
        window.openAuthModal("login");
      } else if (e.target.closest("#open-register-btn")) {
        window.openAuthModal("register");
      } else if (
        e.target.id === "close-auth-modal" ||
        e.target.id === "thd-auth-modal"
      ) {
        closeAuthModal();
      } else if (e.target.classList.contains("auth-tab")) {
        resetPasswordVisibility();
        switchAuthTab(e.target.dataset.tab);
      } else if (!e.target.closest(".auth-popover-wrap")) {
        closeAccountPopover();
      }
    });

    const regForm = document.getElementById("thd-register-form");
    if (regForm) {
      regForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const name = document.getElementById("reg-name").value.trim();
        const identity = document
          .getElementById("reg-identity")
          .value.trim()
          .toLowerCase();
        const password = document.getElementById("reg-password").value;
        const confirmPassword = document.getElementById(
          "reg-confirm-password",
        ).value;
        const errEl = document.getElementById("reg-error");

        if (name.length < 2) {
          errEl.textContent = "Vui lòng nhập họ tên hợp lệ.";
          return;
        }
        if (!isValidIdentity(identity)) {
          errEl.textContent =
            "Vui lòng nhập SĐT hợp lệ (10 số bắt đầu bằng 0 hoặc +84) hoặc Email hợp lệ!";
          return;
        }
        if (password.length < 6) {
          errEl.textContent = "Mật khẩu phải có ít nhất 6 ký tự.";
          return;
        }
        if (password !== confirmPassword) {
          errEl.textContent = "Mật khẩu xác nhận không khớp!";
          return;
        }

        const users = getUsers();
        if (users.some((u) => u.identity === identity)) {
          errEl.textContent = "Tài khoản (SĐT/Email) này đã tồn tại!";
          return;
        }

        const newUser = { name, identity, password };
        users.push(newUser);
        saveUsers(users);
        setCurrentUser({ name, identity });
        regForm.reset();
        closeAuthModal();
        renderAuthNav();
        autoFillCheckoutInfo();
      });
    }

    const loginForm = document.getElementById("thd-login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const identity = document
          .getElementById("login-identity")
          .value.trim()
          .toLowerCase();
        const password = document.getElementById("login-password").value;
        const errEl = document.getElementById("login-error");

        if (!isValidIdentity(identity)) {
          errEl.textContent = "Vui lòng nhập SĐT hoặc Email hợp lệ!";
          return;
        }

        const users = getUsers();
        const found = users.find(
          (u) => u.identity === identity && u.password === password,
        );

        if (!found) {
          errEl.textContent = "Sai tài khoản hoặc mật khẩu!";
          return;
        }

        setCurrentUser({ name: found.name, identity: found.identity });
        loginForm.reset();
        closeAuthModal();
        renderAuthNav();
        autoFillCheckoutInfo();
      });
    }
  }

  function autoFillCheckoutInfo() {
    const user = getCurrentUser();
    if (!user) return;
    const nameInput = document.getElementById("cus-name");
    if (nameInput && !nameInput.value) {
      nameInput.value = user.name;
    }
  }

  function bindPhoneInputFilter() {
    const phoneInput = document.getElementById("cus-phone");
    if (!phoneInput) return;

    phoneInput.addEventListener("input", function () {
      this.value = this.value.replace(/(?!^\+)[^\d]/g, "");
      const errPhone = document.getElementById("err-phone");
      if (errPhone && isValidVietnamesePhone(this.value)) {
        errPhone.textContent = "";
      }
    });
  }

  function recordOrderFromCheckout() {
    const user = getCurrentUser();
    if (!user) return;

    const nameEl = document.getElementById("cus-name");
    const phoneEl = document.getElementById("cus-phone");
    const addressEl = document.getElementById("cus-address");
    const paymentEl = document.getElementById("payment-method");
    const totalEl = document.getElementById("checkout-total");

    const customerName = (nameEl && nameEl.value.trim()) || user.name;
    const phone = (phoneEl && phoneEl.value.trim()) || "";
    const address = (addressEl && addressEl.value.trim()) || "";
    const paymentMethod = paymentEl ? paymentEl.value : "COD";
    const total = parseCurrencyNumber(totalEl && totalEl.textContent);

    const order = {
      code: "THD" + String(Date.now()).slice(-6),
      ownerIdentity: user.identity,
      customerName,
      phone,
      address,
      paymentMethod,
      total,
      status: "Đã đặt",
      createdAt: new Date().toLocaleString("vi-VN"),
    };

    const orders = getOrders();
    orders.push(order);
    saveOrders(orders);
  }

  function protectPurchaseActions() {
    document.addEventListener(
      "click",
      function (e) {
        if (getCurrentUser()) return;

        const targetBtn = e.target.closest("button, a");
        if (!targetBtn) return;

        const text = (targetBtn.textContent || "").toLowerCase();
        const href = (targetBtn.getAttribute("href") || "").toLowerCase();

        const isBuyAction =
          text.includes("thêm vào giỏ") ||
          text.includes("mua ngay") ||
          text.includes("tiến hành đặt hàng") ||
          text.includes("thanh toán") ||
          text.includes("xác nhận đặt") ||
          href.includes("checkout.html");

        if (isBuyAction) {
          e.preventDefault();
          e.stopImmediatePropagation();
          window.openAuthModal(
            "login",
            "⚠️ Bạn cần đăng nhập hoặc đăng ký tài khoản để mua hàng!",
          );
        }
      },
      true,
    );

    document.addEventListener(
      "submit",
      function (e) {
        if (
          e.target.id === "thd-login-form" ||
          e.target.id === "thd-register-form"
        )
          return;

        if (!getCurrentUser()) {
          e.preventDefault();
          e.stopImmediatePropagation();
          window.openAuthModal(
            "login",
            "⚠️ Vui lòng đăng nhập tài khoản trước khi đặt hàng!",
          );
          return;
        }

        if (e.target.id === "checkout-form") {
          const phoneInput = document.getElementById("cus-phone");
          const errPhone = document.getElementById("err-phone");
          const phoneVal = phoneInput ? phoneInput.value.trim() : "";

          if (!isValidVietnamesePhone(phoneVal)) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (errPhone) {
              errPhone.textContent =
                "Số điện thoại không hợp lệ (chỉ nhập chữ số, 10 số bắt đầu bằng 0 hoặc +84).";
            }
            if (phoneInput) phoneInput.focus();
            return;
          }

          if (errPhone) errPhone.textContent = "";
          recordOrderFromCheckout();
        }
      },
      true,
    );

    if (
      window.location.pathname.includes("checkout.html") &&
      !getCurrentUser()
    ) {
      window.openAuthModal(
        "login",
        "⚠️ Bạn chưa đăng nhập! Hãy đăng nhập hoặc đăng ký để tiếp tục đặt hàng.",
      );
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initAuthUI();
    bindPhoneInputFilter();
    bindIdentityInputFilter();
    protectPurchaseActions();
    autoFillCheckoutInfo();
  });
})();

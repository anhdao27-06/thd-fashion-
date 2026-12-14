/* --- HỆ THỐNG ĐĂNG KÝ / ĐĂNG NHẬP, HỘP THOẠI TÀI KHOẢN, LỊCH SỬ ĐƠN HÀNG & RESET DỮ LIỆU --- */
(function () {
  const USERS_KEY = "thd_users_db";
  const CURRENT_USER_KEY = "thd_current_user";
  const ORDERS_KEY = "thd_orders_history";

  const EYE_OPEN_SVG = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  `;

  const EYE_OFF_SVG = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
      <line x1="1" y1="1" x2="23" y2="23"></line>
    </svg>
  `;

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

            <!-- Form Đăng nhập -->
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

            <!-- Form Đăng ký -->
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

        <!-- Hộp thoại Tài khoản (Lịch sử đơn hàng & Reset dữ liệu) -->
        <div id="thd-account-dialog" class="auth-modal-overlay" style="display:none;">
          <div class="auth-modal-card auth-account-card">
            <button type="button" class="auth-modal-close" id="close-account-dialog">&times;</button>
            <div class="account-dialog-header">
              <div class="account-dialog-title" id="account-dialog-name">Tài khoản</div>
              <div class="account-dialog-sub" id="account-dialog-identity"></div>
            </div>

            <div class="account-dialog-actions">
              <button type="button" id="dialog-btn-orders" class="account-action-btn active">
                <span>🧾</span>
                <span>Lịch sử đơn hàng</span>
              </button>
              <button type="button" id="dialog-btn-reset" class="account-action-btn reset-btn">
                <span>🔄</span>
                <span>Reset dữ liệu</span>
              </button>
            </div>

            <div id="account-orders-panel" class="orders-list-box"></div>

            <div class="account-dialog-footer">
              <button type="button" id="dialog-btn-logout" class="btn btn-outline" style="width:100%;">Đăng xuất</button>
            </div>
          </div>
        </div>

        <!-- Hộp thoại xác nhận Reset dữ liệu chuyên nghiệp -->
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
        <button type="button" id="btn-open-account-dialog" class="auth-user-logged">
          <span class="auth-user-name">👤 ${user.name}</span>
        </button>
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

  function renderOrdersInsideDialog() {
    const panel = document.getElementById("account-orders-panel");
    const user = getCurrentUser();
    if (!panel) return;

    if (!user) {
      panel.innerHTML = `<p style="text-align:center; color:#757575; padding:16px;">Vui lòng đăng nhập để xem đơn hàng.</p>`;
      return;
    }

    const userOrders = getOrders().filter((o) => o.ownerIdentity === user.identity);

    if (userOrders.length === 0) {
      panel.innerHTML = `
        <div style="text-align:center; padding: 20px 10px; color: #757575;">
          <p style="margin-bottom: 12px;">Chưa có đơn hàng nào được ghi nhận.</p>
          <a href="collection.html" class="btn btn-primary">Đi mua sắm</a>
        </div>
      `;
      return;
    }

    panel.innerHTML = userOrders
      .slice()
      .reverse()
      .map(
        (order) => `
        <div class="order-history-item">
          <div class="order-item-top">
            <b>Mã đơn: ${order.code}</b>
            <span class="order-status-badge">${order.status || "Đã đặt"}</span>
          </div>
          <div class="order-item-meta">Thời gian: ${order.createdAt} • PT: ${order.paymentMethod || "COD"}</div>
          <div class="order-item-meta">Người nhận: ${order.customerName} — ${order.phone}</div>
          <div class="order-item-meta">Địa chỉ: ${order.address}</div>
          <div class="order-item-total">Tổng tiền: <b>${formatVND(order.total)}</b></div>
        </div>
      `,
      )
      .join("");
  }

  function openAccountDialog() {
    const user = getCurrentUser();
    const dialog = document.getElementById("thd-account-dialog");
    if (!dialog) return;

    if (!user) {
      window.openAuthModal("login", "⚠️ Vui lòng đăng nhập tài khoản trước.");
      return;
    }

    const nameEl = document.getElementById("account-dialog-name");
    const idEl = document.getElementById("account-dialog-identity");
    if (nameEl) nameEl.textContent = user.name;
    if (idEl) idEl.textContent = user.identity;

    renderOrdersInsideDialog();
    dialog.style.display = "flex";
  }

  function closeAccountDialog() {
    const dialog = document.getElementById("thd-account-dialog");
    if (dialog) dialog.style.display = "none";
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

    closeAccountDialog();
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

      if (e.target.closest("#btn-open-account-dialog")) {
        openAccountDialog();
        return;
      }

      if (
        e.target.id === "close-account-dialog" ||
        e.target.id === "thd-account-dialog"
      ) {
        closeAccountDialog();
        return;
      }

      if (e.target.closest("#dialog-btn-orders")) {
        renderOrdersInsideDialog();
        return;
      }

      if (e.target.closest("#dialog-btn-reset")) {
        openConfirmResetDialog();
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

      if (e.target.closest("#dialog-btn-logout")) {
        closeAccountDialog();
        closeConfirmResetDialog();
        setCurrentUser(null);
        renderAuthNav();
        if (window.location.pathname.includes("checkout.html")) {
          window.location.href = "index.html";
        }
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
      }
    });

    // Xử lý Đăng ký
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

    // Xử lý Đăng nhập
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
      status: "Đã tạo đơn",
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
    protectPurchaseActions();
    autoFillCheckoutInfo();
  });
})(); e dán nguyên đoạn này vào mà

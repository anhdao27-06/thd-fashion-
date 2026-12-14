/* --- HỆ THỐNG ĐĂNG KÝ / ĐĂNG NHẬP & CHẶN MUA HÀNG KHI CHƯA ĐĂNG NHẬP --- */
(function () {
  const USERS_KEY = "thd_users_db";
  const CURRENT_USER_KEY = "thd_current_user";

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

  function isValidVietnamesePhone(phone) {
    const cleaned = (phone || "").replace(/[\s.-]/g, "");
    return /^(0|\+84)(3|5|7|8|9)\d{8}$/.test(cleaned);
  }

  // 1. Tạo giao diện nút trên Navbar & Modal Đăng nhập / Đăng ký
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
      `;
      document.body.insertAdjacentHTML("beforeend", modalHTML);
    }

    renderAuthNav();
    bindAuthEvents();
  }

  function resetPasswordVisibility() {
    document.querySelectorAll(".toggle-password-btn").forEach((btn) => {
      const inputId = btn.dataset.target;
      const inputEl = document.getElementById(inputId);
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
        <div class="auth-user-logged">
          <span class="auth-user-name">👤 ${user.name}</span>
          <button type="button" id="btn-logout" class="btn-auth-logout">Đăng xuất</button>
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

  window.openAuthModal = function (tab = "login", noticeText = "") {
    const modal = document.getElementById("thd-auth-modal");
    const notice = document.getElementById("auth-notice-msg");
    if (!modal) return;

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
      } else if (e.target.id === "btn-logout") {
        setCurrentUser(null);
        renderAuthNav();
        if (window.location.pathname.includes("checkout.html")) {
          window.location.href = "index.html";
        }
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

  // Tự điền tên vào form đặt hàng nếu có
  function autoFillCheckoutInfo() {
    const user = getCurrentUser();
    if (!user) return;
    const nameInput = document.querySelector(
      '#checkout-form input[type="text"], #customer-name',
    );
    if (nameInput && !nameInput.value) {
      nameInput.value = user.name;
    }
  }

  // Lọc chữ cái khi gõ số điện thoại ở trang đặt hàng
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

  // 2. CHẶN MUA HÀNG / THÊM GIỎ / ĐẶT HÀNG KHI CHƯA ĐĂNG NHẬP & KIỂM TRA SĐT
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
          } else if (errPhone) {
            errPhone.textContent = "";
          }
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
})();

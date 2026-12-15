// Định dạng tiền tệ VNĐ
function formatMoney(amount) {
  return amount.toLocaleString("vi-VN") + "đ";
}

const VAT_RATE = 0.08;

function calculateOrderTotals(subtotal, discountAmount) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  const safeDiscount = Math.min(
    Math.max(0, Number(discountAmount) || 0),
    safeSubtotal,
  );
  const afterDiscount = safeSubtotal - safeDiscount;
  const vatAmount = Math.round(afterDiscount * VAT_RATE);
  const total = afterDiscount + vatAmount;
  return {
    subtotal: safeSubtotal,
    discount: safeDiscount,
    vat: vatAmount,
    total,
  };
}

// Hiển thị thông báo Toast chuyên nghiệp
function showToast(title, message, showCartLink = true, isSuccess = true) {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast-box";
  if (!isSuccess) {
    toast.style.borderLeftColor = "#ff7a45";
  }

  toast.innerHTML = `
    <div class="toast-icon" style="${!isSuccess ? "background:#ff7a45;" : ""}">${isSuccess ? "✓" : "!"}</div>
    <div class="toast-content">
      <div class="toast-title">${title}</div>
      <div>${message}</div>
      ${showCartLink ? `<div class="toast-actions"><a href="cart.html" class="toast-link">Xem giỏ hàng →</a></div>` : ""}
    </div>
    <button type="button" class="toast-close" aria-label="Đóng">×</button>
  `;

  const closeToast = () => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 250);
  };

  toast.querySelector(".toast-close").addEventListener("click", closeToast);
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(closeToast, 3200);
}

// Quản lý Giỏ hàng bằng LocalStorage
function getCart() {
  return JSON.parse(localStorage.getItem("fashion_cart")) || [];
}

function saveCart(cart) {
  localStorage.setItem("fashion_cart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll(".cart-badge").forEach((el) => {
    el.textContent = totalQty;
  });
}

// Xóa toàn bộ lịch sử đơn hàng mô phỏng
function clearOrderHistory() {
  localStorage.removeItem("fashion_orders");
  const historyBox = document.getElementById("order-history-section");
  if (historyBox) {
    historyBox.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #eee; padding-bottom:8px;">
        <h3 style="font-size:16px; margin:0;">LỊCH SỬ ĐƠN HÀNG ĐÃ ĐẶT (0)</h3>
      </div>
      <p style="font-size:13px; color:#757575; margin-top:10px;">Chưa có đơn hàng nào được lưu.</p>
    `;
  }
  showToast(
    "Đã xóa lịch sử",
    "Toàn bộ lịch sử đơn hàng mô phỏng đã được xóa.",
    false,
    true,
  );
}
window.clearOrderHistory = clearOrderHistory;

// Tạo HTML thẻ sản phẩm chuẩn giao diện mẫu
function createProductCard(p) {
  return `
        <a href="product-detail.html?id=${p.id}" class="product-card">
            <div class="product-img-wrap">
                <img src="${p.image}" alt="${p.name}">
                <span class="badge-discount">${p.discount}</span>
               
            </div>
            <div class="product-info">
                <div class="product-title">${p.name}</div>
                <div>
                    <div class="price-row">
                        <span class="price-current">${formatMoney(p.price)}</span>
                        <span class="price-old">${formatMoney(p.oldPrice)}</span>
                    </div>
                    <div class="meta-row">
                        <span class="rating-tag">★ ${p.rating}</span>
                        <span>Đã bán ${p.sold}</span>
                    </div>
                    <div class="meta-row" style="margin-top:4px;">
                        <span>📍 ${p.location}</span>
                    </div>
                </div>
            </div>
        </a>
    `;
}

// Khởi chạy chung khi tải trang
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();

  // 1. TRANG CHỦ: Hiển thị sản phẩm nổi bật
  const homeGrid = document.getElementById("home-products");
  if (homeGrid) {
    homeGrid.innerHTML = PRODUCTS.slice(0, 8).map(createProductCard).join("");
  }

  // 2. TRANG BỘ SƯU TẬP: Lọc & Sắp xếp
  const collectionGrid = document.getElementById("collection-products");
  if (collectionGrid) {
    let currentSort = "default";

    function renderCollection() {
      const cat = document.getElementById("filter-category").value;
      const color = document.getElementById("filter-color").value;
      const size = document.getElementById("filter-size").value;
      const keyword = document
        .getElementById("filter-search")
        .value.toLowerCase()
        .trim();

      let filtered = PRODUCTS.filter((p) => {
        const matchCat =
          cat === "all" ||
          (Array.isArray(p.category)
            ? p.category.includes(cat)
            : p.category === cat);
        const matchColor = color === "all" || p.colors.includes(color);
        const matchSize = size === "all" || p.sizes.includes(size);
        const matchKey = p.name.toLowerCase().includes(keyword);
        return matchCat && matchColor && matchSize && matchKey;
      });

      if (currentSort === "asc") filtered.sort((a, b) => a.price - b.price);
      if (currentSort === "desc") filtered.sort((a, b) => b.price - a.price);
      if (currentSort === "rating")
        filtered.sort((a, b) => b.rating - a.rating);

      document.getElementById("result-count").textContent =
        `Hiển thị ${filtered.length} sản phẩm`;
      collectionGrid.innerHTML = filtered.length
        ? filtered.map(createProductCard).join("")
        : `<p style="grid-column: 1/-1; text-align:center; padding:30px; background:#fff;">Không tìm thấy trang phục phù hợp với bộ lọc.</p>`;
    }

    ["filter-category", "filter-color", "filter-size"].forEach((id) => {
      document.getElementById(id).addEventListener("change", renderCollection);
    });
    document
      .getElementById("filter-search")
      .addEventListener("input", renderCollection);

    document.querySelectorAll(".sort-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".sort-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentSort = btn.dataset.sort;
        renderCollection();
      });
    });

    renderCollection();
  }

  // 3. TRANG CHI TIẾT SẢN PHẨM: Chọn màu, cỡ, mô tả, thêm giỏ hàng
  const detailContainer = document.getElementById("product-detail-container");
  if (detailContainer) {
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get("id")) || 1;
    const product = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];

    let selectedColor = product.colors[0];
    let selectedSize = product.sizes[0];
    const categoryText = Array.isArray(product.category)
      ? product.category.join(" & ")
      : product.category;

    detailContainer.innerHTML = `
            <div class="detail-box">
                <div>
                    <img src="${product.image}" alt="${product.name}" class="detail-img">
                </div>
                <div>
                    <h1 style="font-size:22px; margin:10px 0;">${product.name}</h1>
                    <div style="color:#757575; font-size:14px; margin-bottom:15px;">
                        <span style="color:#ee4d2d; font-weight:bold;">★ ${product.rating}</span> | Đã bán ${product.sold} | Kho hàng: ${product.location}
                    </div>
                    <div style="background:#fafafa; padding:15px 20px; display:flex; align-items:center; gap:15px;">
                        <span style="text-decoration:line-through; color:#999; font-size:16px;">${formatMoney(product.oldPrice)}</span>
                        <span style="color:#ee4d2d; font-size:28px; font-weight:bold;">${formatMoney(product.price)}</span>
                        <span style="background:#ee4d2d; color:#fff; padding:2px 6px; font-size:12px; font-weight:bold;">GIẢM ${product.discount}</span>
                    </div>

                    <div class="option-group">
                        <span class="option-label">Màu sắc:</span>
                        <div id="color-options">
                            ${product.colors.map((c, idx) => `<button type="button" class="option-btn ${idx === 0 ? "selected" : ""}" data-val="${c}">${c}</button>`).join("")}
                        </div>
                    </div>

                    <div class="option-group">
                        <span class="option-label">Kích cỡ (Size):</span>
                        <div id="size-options">
                            ${product.sizes.map((s, idx) => `<button type="button" class="option-btn ${idx === 0 ? "selected" : ""}" data-val="${s}">${s}</button>`).join("")}
                        </div>
                    </div>

                    <div class="option-group">
                        <span class="option-label">Số lượng:</span>
                        <input type="number" id="detail-qty" value="1" min="1" max="50" style="width:80px; padding:8px; border:1px solid #ccc; border-radius:4px;">
                    </div>

                    <div style="display:flex; gap:15px; margin-top:24px;">
                        <button id="add-to-cart-btn" class="btn btn-outline" style="padding:12px 24px;">🛒 Thêm Vào Giỏ Hàng</button>
                        <button id="buy-now-btn" class="btn btn-primary" style="padding:12px 32px;">Mua Ngay</button>
                    </div>
                </div>
            </div>

            <div class="desc-box">
                <h3>CHI TIẾT & MÔ TẢ SẢN PHẨM</h3>
                <table class="spec-table">
                    <tr><td>Danh mục</td><td>Thời trang ${categoryText}</td></tr>
                    <tr><td>Chất liệu</td><td>${product.material}</td></tr>
                    <tr><td>Kích cỡ có sẵn</td><td>${product.sizes.join(", ")}</td></tr>
                    <tr><td>Màu sắc</td><td>${product.colors.join(", ")}</td></tr>
                    <tr><td>Xuất xứ</td><td>${product.origin}</td></tr>
                    <tr><td>Gửi từ</td><td>${product.location}</td></tr>
                </table>
                <p style="font-size:14px; color:#333; line-height:1.7;">${product.description}</p>
            </div>
        `;

    // Chọn màu & cỡ
    document.querySelectorAll("#color-options .option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll("#color-options .option-btn")
          .forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedColor = btn.dataset.val;
      });
    });

    document.querySelectorAll("#size-options .option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll("#size-options .option-btn")
          .forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedSize = btn.dataset.val;
      });
    });

    function handleAdd(redirectToCart = false) {
      const rawQty =
        parseInt(document.getElementById("detail-qty").value, 10) || 1;
      const qty = Math.min(50, Math.max(1, rawQty));
      document.getElementById("detail-qty").value = qty;

      const cart = getCart();
      const existingIndex = cart.findIndex(
        (item) =>
          item.id === product.id &&
          item.color === selectedColor &&
          item.size === selectedSize,
      );

      if (existingIndex > -1) {
        cart[existingIndex].qty = Math.min(50, cart[existingIndex].qty + qty);
      } else {
        cart.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          color: selectedColor,
          size: selectedSize,
          qty: qty,
        });
      }
      saveCart(cart);
      if (redirectToCart) {
        window.location.href = "cart.html";
      } else {
        showToast(
          "Đã thêm vào giỏ hàng",
          `<b>${product.name}</b> — Màu: <b>${selectedColor}</b>, Cỡ: <b>${selectedSize}</b> (x${qty}) — Tối đa 50/sản phẩm`,
          true,
          true,
        );
      }
    }

    document
      .getElementById("add-to-cart-btn")
      .addEventListener("click", () => handleAdd(false));
    document
      .getElementById("buy-now-btn")
      .addEventListener("click", () => handleAdd(true));
  }

  // 4. TRANG GIỎ HÀNG: Cập nhật biến thể, số lượng, áp mã giảm giá
  const cartBody = document.getElementById("cart-items-body");
  if (cartBody) {
    let appliedVoucher =
      JSON.parse(localStorage.getItem("applied_voucher")) || null;

    function renderCart() {
      const cart = getCart();
      const emptyMsg = document.getElementById("empty-cart-msg");
      const cartContent = document.getElementById("cart-content");

      if (cart.length === 0) {
        emptyMsg.style.display = "block";
        cartContent.style.display = "none";
        return;
      }

      emptyMsg.style.display = "none";
      cartContent.style.display = "block";

      cartBody.innerHTML = cart
        .map((item, idx) => {
          const prodInfo = PRODUCTS.find((p) => p.id === item.id) || {
            colors: [item.color],
            sizes: [item.size],
          };
          return `
                    <tr>
                        <td style="display:flex; align-items:center; gap:10px;">
                            <img src="${item.image}" style="width:60px; height:60px; object-fit:cover; border-radius:4px;">
                            <span style="font-weight:500;">${item.name}</span>
                        </td>
                        <td>
                            <select onchange="updateVariant(${idx}, 'color', this.value)" style="padding:4px;">
                                ${prodInfo.colors.map((c) => `<option value="${c}" ${c === item.color ? "selected" : ""}>${c}</option>`).join("")}
                            </select>
                            <select onchange="updateVariant(${idx}, 'size', this.value)" style="padding:4px;">
                                ${prodInfo.sizes.map((s) => `<option value="${s}" ${s === item.size ? "selected" : ""}>${s}</option>`).join("")}
                            </select>
                        </td>
                        <td>${formatMoney(item.price)}</td>
                        <td>
                            <input type="number" min="1" max="50" value="${item.qty}" onchange="updateQty(${idx}, this.value)" style="width:60px; padding:5px;">
                        </td>
                        <td style="color:#ee4d2d; font-weight:bold;">${formatMoney(item.price * item.qty)}</td>
                        <td><button onclick="removeCartItem(${idx})" style="color:red; background:none; border:none; cursor:pointer;">Xóa</button></td>
                    </tr>
                `;
        })
        .join("");

      // Tính tiền, Voucher & Thuế GTGT (8%)
      const rawSubtotal = cart.reduce(
        (sum, item) => sum + item.price * item.qty,
        0,
      );
      let rawDiscount = 0;

      const voucherStatus = document.getElementById("voucher-status");
      if (appliedVoucher && VOUCHERS[appliedVoucher]) {
        const v = VOUCHERS[appliedVoucher];
        rawDiscount =
          v.type === "percent"
            ? Math.round((rawSubtotal * v.value) / 100)
            : v.value;
        rawDiscount = Math.min(rawDiscount, rawSubtotal);
        voucherStatus.innerHTML = `<span style="color:green;">✔ Đã áp dụng mã <b>${appliedVoucher}</b> (${v.desc}): -${formatMoney(rawDiscount)}</span>`;
      } else {
        voucherStatus.innerHTML = "";
      }

      const { subtotal, discount, vat, total } = calculateOrderTotals(
        rawSubtotal,
        rawDiscount,
      );
      document.getElementById("cart-subtotal").textContent =
        formatMoney(subtotal);
      document.getElementById("cart-discount").textContent =
        "-" + formatMoney(discount);
      const cartVatEl = document.getElementById("cart-vat");
      if (cartVatEl) {
        cartVatEl.textContent = formatMoney(vat);
      }
      document.getElementById("cart-total").textContent = formatMoney(total);
    }

    window.updateVariant = (idx, field, val) => {
      const cart = getCart();
      cart[idx][field] = val;
      saveCart(cart);
      renderCart();
    };

    window.updateQty = (idx, val) => {
      const cart = getCart();
      cart[idx].qty = Math.min(50, Math.max(1, parseInt(val, 10) || 1));
      saveCart(cart);
      renderCart();
    };

    window.removeCartItem = (idx) => {
      const cart = getCart();
      cart.splice(idx, 1);
      saveCart(cart);
      renderCart();
    };

    document
      .getElementById("apply-voucher-btn")
      .addEventListener("click", () => {
        const code = document
          .getElementById("voucher-input")
          .value.trim()
          .toUpperCase();
        if (VOUCHERS[code]) {
          appliedVoucher = code;
          localStorage.setItem("applied_voucher", JSON.stringify(code));
          renderCart();
          showToast(
            "Áp dụng mã thành công",
            `Mã <b>${code}</b> đã được áp dụng cho đơn hàng.`,
            false,
            true,
          );
        } else {
          showToast(
            "Mã giảm giá không hợp lệ",
            "Thử nhập: <b>WELCOME10</b>, <b>SALE10</b>, <b>GIAM20K</b> hoặc <b>SINHVIEN</b>.",
            false,
            false,
          );
        }
      });

    renderCart();
  }

  // 5. TRANG ĐẶT HÀNG: Tóm tắt đơn & Kiểm tra dữ liệu Form
  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    const cart = getCart();
    const appliedVoucher =
      JSON.parse(localStorage.getItem("applied_voucher")) || null;
    const rawSubtotal = cart.reduce(
      (sum, item) => sum + item.price * item.qty,
      0,
    );
    let rawDiscount = 0;
    if (appliedVoucher && VOUCHERS[appliedVoucher]) {
      const v = VOUCHERS[appliedVoucher];
      rawDiscount =
        v.type === "percent"
          ? Math.round((rawSubtotal * v.value) / 100)
          : v.value;
      rawDiscount = Math.min(rawDiscount, rawSubtotal);
    }
    const { discount, vat, total } = calculateOrderTotals(
      rawSubtotal,
      rawDiscount,
    );

    document.getElementById("order-summary-list").innerHTML = cart.length
      ? cart
          .map(
            (
              i,
            ) => `<div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px dashed #eee; font-size:14px;">
                <span>${i.name} (${i.color}, ${i.size}) x${i.qty}</span>
                <b>${formatMoney(i.price * i.qty)}</b>
            </div>`,
          )
          .join("")
      : "<p>Giỏ hàng đang trống.</p>";

    document.getElementById("checkout-discount").textContent =
      "-" + formatMoney(discount);
    const checkoutVatEl = document.getElementById("checkout-vat");
    if (checkoutVatEl) {
      checkoutVatEl.textContent = formatMoney(vat);
    }
    document.getElementById("checkout-total").textContent = formatMoney(total);

    const paymentSelect = document.getElementById("payment-method");
    const qrBox = document.getElementById("qr-payment-box");
    const qrAmountText = document.getElementById("qr-amount-text");

    if (paymentSelect && qrBox) {
      const toggleQrBox = () => {
        const showQr = paymentSelect.value === "BANK";
        qrBox.style.display = showQr ? "block" : "none";
        if (showQr && qrAmountText) {
          qrAmountText.textContent = "Số tiền mô phỏng: " + formatMoney(total);
        }
      };
      paymentSelect.addEventListener("change", toggleQrBox);
      toggleQrBox();
    }

    checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (cart.length === 0) {
        showToast(
          "Giỏ hàng đang trống",
          "Vui lòng chọn sản phẩm trước khi đặt hàng.",
          true,
          false,
        );
        return;
      }

      // Kiểm tra dữ liệu (Validation)
      let isValid = true;
      const name = document.getElementById("cus-name").value.trim();
      const phone = document.getElementById("cus-phone").value.trim();
      const address = document.getElementById("cus-address").value.trim();

      document
        .querySelectorAll(".error-msg")
        .forEach((el) => (el.textContent = ""));

      if (name.length < 2) {
        document.getElementById("err-name").textContent =
          "Vui lòng nhập họ tên hợp lệ (ít nhất 2 ký tự).";
        isValid = false;
      }
      if (!/^(0[3|5|7|8|9])+([0-9]{8})$/.test(phone)) {
        document.getElementById("err-phone").textContent =
          "Số điện thoại Việt Nam phải gồm 10 chữ số (VD: 0987654321).";
        isValid = false;
      }
      if (address.length < 10) {
        document.getElementById("err-address").textContent =
          "Vui lòng nhập địa chỉ giao hàng chi tiết (số nhà, đường, quận/huyện).";
        isValid = false;
      }

      if (isValid) {
        const orderCode = "DH" + Math.floor(100000 + Math.random() * 900000);
        const newOrder = {
          code: orderCode,
          date: new Date().toLocaleString("vi-VN"),
          name,
          phone,
          address,
          total,
          items: cart.map((i) => ({
            name: i.name,
            color: i.color,
            size: i.size,
            qty: i.qty,
            price: i.price,
          })),
        };

        const orders = JSON.parse(localStorage.getItem("fashion_orders")) || [];
        orders.unshift(newOrder);
        localStorage.setItem("fashion_orders", JSON.stringify(orders));

        const historyHtml = orders
          .map(
            (o) => `
            <div style="text-align:left; border:1px solid #eee; border-radius:6px; padding:12px 16px; margin-top:12px; background:#fafafa;">
              <div style="display:flex; justify-content:space-between; font-size:14px;">
                <b>Mã đơn: #${o.code}</b>
                <span style="color:#757575;">${o.date}</span>
              </div>
              <div style="font-size:13px; color:#333; margin:6px 0;">
                Người nhận: <b>${o.name}</b> (${o.phone}) — ${o.address}
              </div>
              <div style="font-size:13px; color:#555;">
                ${o.items.map((it) => `${it.name} (${it.color}, ${it.size}) x${it.qty}`).join("; ")}
              </div>
              <div style="margin-top:6px; font-size:14px;">
                Tổng tiền: <b style="color:#ee4d2d;">${formatMoney(o.total)}</b>
              </div>
            </div>
          `,
          )
          .join("");

        document.getElementById("checkout-wrapper").innerHTML = `
                    <div class="card-panel" style="text-align:center; padding:40px 20px;">
                        <div style="font-size:48px; color:#28a745;">✔</div>
                        <h2 style="color:#ee4d2d; margin:10px 0;">ĐẶT HÀNG THÀNH CÔNG!</h2>
                        <p>Mã đơn hàng mô phỏng: <b>#${orderCode}</b></p>
                        <p style="margin:8px 0;">Người nhận: <b>${name}</b> - SĐT: <b>${phone}</b></p>
                        <p>Địa chỉ: ${address}</p>
                        <p style="margin:12px 0; font-size:18px;">Tổng thanh toán: <b style="color:#ee4d2d;">${formatMoney(total)}</b></p>
                        <a href="index.html" class="btn btn-primary" style="margin-top:15px;">Tiếp tục mua sắm</a>

                        <div id="order-history-section" style="margin-top:32px; text-align:left;">
                          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #eee; padding-bottom:8px;">
                            <h3 style="font-size:16px; margin:0;">LỊCH SỬ ĐƠN HÀNG ĐÃ ĐẶT (${orders.length})</h3>
                            <button type="button" onclick="clearOrderHistory()" style="background:none; border:1px solid #ddd; color:#666; padding:4px 10px; border-radius:4px; cursor:pointer; font-size:12px;">Xóa lịch sử</button>
                          </div>
                          ${historyHtml}
                        </div>
                    </div>
                `;
        localStorage.removeItem("fashion_cart");
        localStorage.removeItem("applied_voucher");
        updateCartBadge();
      }
    });
  }
});

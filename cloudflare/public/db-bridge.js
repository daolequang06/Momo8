/* Connect the browser workspace to the local SQLite API. */
(() => {
  const API = `${(window.PRIVACY_FIRST_AI_API_BASE || `${location.protocol}//${location.host}`).replace(/\/$/, "")}/api`;
  let token = null;
  let saveTimer = null;
  let saving = Promise.resolve();
  let publishedProductsSnapshot = null;
  let siteChatHistory = [];
  const passwordIterations = 210000;

  function bytesToBase64(bytes) {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }
  function base64ToBytes(value) {
    return Uint8Array.from(atob(value), char => char.charCodeAt(0));
  }
  async function derivePasswordKey(password, salt, iterations = passwordIterations) {
    const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, material, 256));
  }
  async function passwordProof(password, challenge) {
    const derived = await derivePasswordKey(password, base64ToBytes(challenge.salt), challenge.iterations);
    const key = await crypto.subtle.importKey("raw", derived, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const signature = await crypto.subtle.sign("HMAC", key, base64ToBytes(challenge.challenge));
    return bytesToBase64(new Uint8Array(signature));
  }

  function recentAssistantHistory(messages) {
    return (Array.isArray(messages) ? messages : []).slice(-16).flatMap(message => {
      if (message?.from === "user" && message.text) return [{ role: "user", content: message.text }];
      if (message?.modelReply) return [{ role: "assistant", content: message.modelReply }];
      return [];
    }).slice(-8);
  }

  function addPasswordVisibilityControls(root = document) {
    const inputs = [];
    if (root instanceof Element && root.matches('input[type="password"]')) inputs.push(root);
    if (root.querySelectorAll) inputs.push(...root.querySelectorAll('input[type="password"]'));
    inputs.forEach(input => {
      if (input.matches("[data-money-input]")) return;
      if (input.dataset.visibilityReady) return;
      input.dataset.visibilityReady = "true";
      const wrapper = document.createElement("span");
      wrapper.className = "password-field";
      input.parentNode.insertBefore(wrapper, input);
      wrapper.append(input);

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "password-visibility-toggle";
      const eyeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
      const eyeOffIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"></path><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a16 16 0 0 1-3 3.8M6.2 6.3C3.5 8.1 2 12 2 12s3.6 7 10 7a10 10 0 0 0 3-.5"></path></svg>';
      toggle.innerHTML = eyeIcon;
      toggle.setAttribute("aria-label", "Hiện mật khẩu");
      toggle.setAttribute("aria-pressed", "false");
      toggle.addEventListener("click", () => {
        const showPassword = input.type === "password";
        input.type = showPassword ? "text" : "password";
        toggle.innerHTML = showPassword ? eyeOffIcon : eyeIcon;
        toggle.setAttribute("aria-label", showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu");
        toggle.setAttribute("aria-pressed", String(showPassword));
        input.focus();
      });
      wrapper.append(toggle);
    });
  }

  addPasswordVisibilityControls();
  new MutationObserver(records => {
    records.forEach(record => record.addedNodes.forEach(node => {
      if (node instanceof Element) addPasswordVisibilityControls(node);
    }));
  }).observe(document.body, { childList: true, subtree: true });

  function publicSupportReply(message) {
    const question = String(message || "").toLocaleLowerCase("vi");
    if (/người mua|mua hàng|shop|sản phẩm|giỏ hàng|đơn mua/.test(question)) {
      return "Bạn có thể vào Shop để xem danh mục minh họa, hoặc mở Trợ lý mua sắm AI để tìm gợi ý và kiểm tra link. Shop hiện chưa kết nối API sản phẩm hay thanh toán thật.";
    }
    if (/người bán|bán hàng|cửa hàng|kho|tồn kho|doanh thu|đơn hàng/.test(question)) {
      return "Người bán có thể dùng Tổng quan, Quản lý hàng hóa, Đơn hàng và Tài chính cửa hàng sau khi đăng nhập tài khoản người bán. Số liệu hiện là dữ liệu demo.";
    }
    if (/link|lừa đảo|an toàn|rủi ro|tin nhắn|quét/.test(question)) {
      return "Mở Trợ lý mua sắm AI → Quét rủi ro lừa đảo để kiểm tra link hoặc tin nhắn. Kết quả chỉ hỗ trợ sàng lọc, không bảo đảm website an toàn tuyệt đối.";
    }
    if (/đăng nhập|đăng ký|tài khoản|mật khẩu|hồ sơ|cài đặt/.test(question)) {
      return "Bạn có thể tạo tài khoản hoặc đăng nhập từ nút trên trang giới thiệu. Sau khi vào workspace, Cài đặt có lối tắt đến hồ sơ cá nhân, bảo mật và các tùy chọn giao diện.";
    }
    if (/ví|ngân hàng|thanh toán|momo|zalopay|otp/.test(question)) {
      return "Mục ví/ngân hàng trong bản thi chỉ là mô phỏng giao diện; chưa kết nối giao dịch thật. Không nhập mật khẩu, mã OTP hay số tài khoản đầy đủ.";
    }
    return "Mình có thể hướng dẫn về tài khoản, Shop, trợ lý mua sắm, kiểm tra rủi ro hoặc workspace người bán. Bạn muốn hỏi mục nào?";
  }

  function appendSiteChatMessage(sender, text) {
    const list = document.getElementById("siteChatMessages");
    if (!list) return null;
    const message = document.createElement("div");
    message.className = `site-chat-message ${sender}`;
    const body = document.createElement("p");
    body.textContent = text;
    const label = document.createElement("small");
    label.textContent = sender === "user" ? "Bạn" : "Mèo hỗ trợ";
    message.append(body, label);
    list.append(message);
    list.scrollTop = list.scrollHeight;
    return body;
  }

  async function sendSellerInsightToAi(message) {
    const question = String(message || "").trim();
    if (!question) return;
    if (!Array.isArray(state.seller.insightMessages)) state.seller.insightMessages = [];
    const history = recentAssistantHistory(state.seller.insightMessages);
    state.seller.insightMessages.push({ from: "user", text: question });
    const pendingReply = { from: "ai", text: "AI đang phân tích dữ liệu cửa hàng…" };
    state.seller.insightMessages.push(pendingReply);
    saveState();
    render();
    try {
      const result = await request("/ai/assistant", {
        method: "POST",
        body: JSON.stringify({ message: question, workspaceState: state, assistantType: "seller", history })
      });
      pendingReply.text = result.llm_fallback && typeof window.sellerInsightReply === "function"
        ? window.sellerInsightReply(question)
        : result.reply;
      if (result.llm_fallback === false) pendingReply.modelReply = result.reply;
    } catch (error) {
      pendingReply.text = error.message || "Trợ lý AI tạm thời chưa khả dụng.";
    }
    saveState();
    render();
    const messages = document.getElementById("sellerInsightMessages");
    if (messages) messages.scrollTop = messages.scrollHeight;
  }

  async function sendShoppingAssistantMessage(message) {
    const question = String(message || "").trim();
    if (!question) return;
    const input = document.getElementById("shoppingChatInput");
    if (input) input.value = "";
    const history = recentAssistantHistory(state.chatMessages);
    state.chatMessages.push({ from: "user", text: question });
    const pendingReply = { from: "ai", text: "Đang xử lý…" };
    state.chatMessages.push(pendingReply);
    saveState();
    render();
    try {
      const result = await request("/ai/assistant", { method: "POST", body: JSON.stringify({ message: question, workspaceState: state, assistantType: "buyer", history }) });
      pendingReply.text = result.reply;
      if (result.llm_fallback === false) pendingReply.modelReply = result.reply;
      if (result.tool === "product_search" && typeof window.getShoppingProductRecommendations === "function") {
        pendingReply.products = typeof window.getShoppingProductRecommendationsForQuery === "function"
          ? await window.getShoppingProductRecommendationsForQuery(question)
          : window.getShoppingProductRecommendations(question);
        if (pendingReply.products.length) {
          const platforms = new Set(pendingReply.products.map(product => product.platform));
          const lazadaReady = Boolean(window.marketplaceProductSources?.lazada?.connected);
          pendingReply.text = platforms.has("lazada")
            ? "Mình tìm thấy sản phẩm thật phù hợp trên Tiki và Lazada:"
            : lazadaReady
              ? "Mình tìm thấy sản phẩm thật trên Tiki. Feed Lazada hiện chưa có món nào khớp với yêu cầu này."
              : "Mình tìm thấy sản phẩm thật phù hợp trên Tiki. Lazada chưa có affiliate datafeed được kết nối nên mình không đưa hàng mẫu vào gợi ý.";
        } else {
          const tikiIsLive = Boolean(window.marketplaceProductSources?.tiki?.live);
          const lazadaIsConnected = Boolean(window.marketplaceProductSources?.lazada?.connected);
          pendingReply.text = `M\u00ecnh ch\u01b0a t\u00ecm th\u1ea5y s\u1ea3n ph\u1ea9m kh\u1edbp v\u1edbi y\u00eau c\u1ea7u trong ngu\u1ed3n hi\u1ec7n c\u00f3. ${tikiIsLive ? "Tiki \u0111\u00e3 \u0111\u01b0\u1ee3c t\u00ecm tr\u1ef1c ti\u1ebfp." : "Tiki hi\u1ec7n d\u00f9ng feed \u0111\u00e3 l\u01b0u, ch\u01b0a truy c\u1eadp tr\u1ef1c ti\u1ebfp \u0111\u01b0\u1ee3c."} ${lazadaIsConnected ? "\u0110\u00e3 t\u00ecm trong feed Lazada." : "Lazada ch\u01b0a c\u00f3 affiliate feed."} M\u00ecnh kh\u00f4ng hi\u1ec3n th\u1ecb s\u1ea3n ph\u1ea9m m\u1eabu thay th\u1ebf.`;
        }
      }
    } catch (error) {
      pendingReply.text = error.message || "Trợ lý tạm thời chưa khả dụng.";
    }
    saveState();
    render();
    const messages = document.getElementById("shoppingMessages");
    if (messages) messages.scrollTop = messages.scrollHeight;
  }
  window.sendShoppingAssistantMessage = sendShoppingAssistantMessage;

  document.addEventListener("click", event => {
    const promptButton = event.target.closest("[data-insight-prompt]");
    if (!promptButton) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    sendSellerInsightToAi(promptButton.dataset.insightPrompt);
  }, true);

  document.addEventListener("submit", async event => {
    const form = event.target;
    if (form.id === "simulatedCheckoutForm") {
      event.preventDefault();
      event.stopImmediatePropagation();
      const pending = window.pendingSimulatedCheckout;
      const details = new FormData(form);
      const shippingName = String(details.get("shippingName") || "").trim();
      const shippingPhone = String(details.get("shippingPhone") || "").trim();
      const phoneDigits = shippingPhone.replace(/\D/g, "");
      const shippingStreet = String(details.get("shippingStreet") || "").trim();
      const shippingWard = String(details.get("shippingWard") || "").trim();
      const shippingProvince = String(details.get("shippingProvince") || "").trim();
      const shippingAddress = [shippingStreet, shippingWard, shippingProvince].filter(Boolean).join(", ");
      const paymentMethod = String(details.get("paymentMethod") || "");
      const itemIds = new Set(Array.isArray(pending?.itemIds) ? pending.itemIds.map(String) : []);
      const items = state.cart.filter(item => itemIds.has(String(item.id)));
      if (!items.length || !shippingName || phoneDigits.length < 9 || phoneDigits.length > 15 || !shippingStreet || !shippingWard || !shippingProvince || shippingAddress.length > 300 || !["MoMo demo", "Thẻ ngân hàng demo", "Thanh toán khi nhận hàng demo"].includes(paymentMethod)) {
        toast("Kiểm tra sản phẩm, tên, số điện thoại, địa chỉ và phương thức thanh toán.", true);
        return;
      }
      const internal = items.every(item => item.sellerProductId && item.sellerId);
      const marketplace = items.every(item => !item.sellerProductId && !item.sellerId);
      if ((pending.type === "internal" && !internal) || (pending.type === "marketplace" && !marketplace)) {
        toast("Danh sách sản phẩm thay đổi. Hãy chọn lại sản phẩm trong giỏ.", true);
        closeModal();
        return;
      }
      const submit = form.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
      const before = structuredClone(state);
      try {
        clearTimeout(saveTimer);
        saveTimer = null;
        await saving;
        if (internal) {
          await request("/state", { method: "PUT", body: JSON.stringify(state) });
          const result = await request("/commerce/demo-checkout", {
            method: "POST",
            body: JSON.stringify({
              items: items.map(item => ({ productId: Number(item.sellerProductId), sellerId: item.sellerId, quantity: Number(item.qty) })),
              shippingName, shippingPhone, shippingAddress, paymentMethod
            })
          });
          if (!result.state || !result.orderId) throw new Error("Không nhận được trạng thái đơn hàng từ máy chủ.");
          state = result.state;
          const selectedIds = new Set(items.map(item => String(item.id)));
          const unselectedItems = before.cart.filter(item => !selectedIds.has(String(item.id)));
          if (!state.cart?.length && unselectedItems.length) state.cart = unselectedItems;
          const buyerOrder = (state.buyer?.orders || []).find(order => order.id === result.orderId);
          if (buyerOrder) Object.assign(buyerOrder, { shippingName, shippingPhone, shippingAddress, paymentMethod });
          await request("/state", { method: "PUT", body: JSON.stringify(state) });
          await refreshSellerCatalog().catch(error => console.warn("Không cập nhật được danh mục người bán:", error));
          closeModal();
          render();
          toast(`Đã đặt ${result.orderId}. Thanh toán được mô phỏng bằng ${paymentMethod}; không trừ tiền thật.`);
        } else {
          const pricing = window.getSimulatedCartPricing?.(items, pending.voucherId) || {
            subtotal: items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0),
            discount: 0,
            total: items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0),
            itemDiscounts: [],
            voucher: null
          };
          const total = pricing.total;
          const orderId = `WEB-${Date.now().toString(36).toUpperCase()}`;
          const date = new Date().toLocaleString("vi-VN");
          const order = {
            id: orderId,
            items: items.map(item => `${item.name} × ${Number(item.qty) || 1}`).join(", "),
            total,
            subtotal: pricing.subtotal,
            voucherDiscount: pricing.discount,
            voucherCode: pricing.discount ? pricing.voucher?.code || "" : "",
            date,
            status: "Chờ xử lý",
            paymentStatus: "Thanh toán mô phỏng",
            paymentMethod,
            shippingName,
            shippingPhone,
            shippingAddress,
            marketplaceItems: items.map((item, index) => ({ name: item.name, platform: item.platform, productUrl: item.productUrl || "", qty: Number(item.qty) || 1, price: Number(item.price) || 0, voucherDiscount: pricing.itemDiscounts[index] || 0 }))
          };
          state.buyer.orders = [order, ...(state.buyer.orders || [])];
          state.buyer.monthlySpend = Number(state.buyer.monthlySpend || 0) + total;
          state.buyer.transactions = [{ id: Date.now(), name: `Đơn mô phỏng ${orderId}`, category: "Mua sắm", amount: total, date }, ...(state.buyer.transactions || [])];
          state.cart = state.cart.filter(item => !itemIds.has(String(item.id)));
          if (pricing.discount && pricing.voucher) {
            state.savedVouchers = (state.savedVouchers || []).filter(id => id !== pricing.voucher.id);
            if (state.appliedVoucherId === pricing.voucher.id) state.appliedVoucherId = "";
          }
          await request("/state", { method: "PUT", body: JSON.stringify(state) });
          closeModal();
          render();
          toast(`Đã lưu đơn ${orderId}${pricing.discount ? ` với voucher ${pricing.voucher.code}, giảm ${money(pricing.discount)}` : ""}. Thanh toán mô phỏng; đơn chưa gửi sang sàn.`);
        }
        window.pendingSimulatedCheckout = null;
      } catch (error) {
        state = before;
        render();
        toast(error.message || "Không thể hoàn tất đơn mô phỏng.", true);
      } finally {
        if (submit?.isConnected) submit.disabled = false;
      }
      return;
    }
    if (form.id === "sellerInsightChatForm") {
      event.preventDefault(); event.stopImmediatePropagation();
      const input = document.getElementById("sellerInsightChatInput");
      const message = input?.value.trim();
      if (!message) return;
      input.value = "";
      await sendSellerInsightToAi(message);
      return;
    }
    if (form.id === "siteChatForm") {
      event.preventDefault(); event.stopImmediatePropagation();
      const input = document.getElementById("siteChatInput");
      const message = input?.value.trim();
      if (!message) return;
      input.value = "";
      appendSiteChatMessage("user", message);
      const reply = appendSiteChatMessage("assistant", "Mèo đang nghĩ…");
      const submit = form.querySelector("button[type=submit]");
      if (submit) submit.disabled = true;
      try {
        if (authSession.authenticated) {
          const result = await request("/ai/assistant", { method: "POST", body: JSON.stringify({ message, workspaceState: state, assistantType: "support", history: siteChatHistory }) });
          if (result.llm_fallback === false) {
            siteChatHistory.push({ role: "user", content: message }, { role: "assistant", content: result.reply });
            siteChatHistory = siteChatHistory.slice(-8);
          }
          if (reply) reply.textContent = result.reply;
        } else if (reply) {
          reply.textContent = publicSupportReply(message);
        }
      } catch (error) {
        if (reply) reply.textContent = error.message || "Mèo hỗ trợ chưa kết nối được. Hãy thử lại.";
      } finally {
        if (submit) submit.disabled = false;
        document.getElementById("siteChatMessages").scrollTop = document.getElementById("siteChatMessages").scrollHeight;
      }
      return;
    }
    if (form.id === "linkCheckForm") {
      event.preventDefault(); event.stopImmediatePropagation();
      const mode = document.getElementById("scanInputMode")?.value || "url";
      const url = document.getElementById("productLinkInput")?.value.trim() || "";
      const text = mode === "image"
        ? document.getElementById("scanImageTextInput")?.value.trim() || ""
        : document.getElementById("scanTextInput")?.value.trim() || "";
      const resultNode = document.getElementById("linkCheckResult");
      if ((mode === "url" && !url) || (mode !== "url" && !text)) {
        if (resultNode) { resultNode.className = "link-result visible warning"; resultNode.textContent = mode === "image" ? "Hãy dán phần chữ đã trích xuất từ ảnh để phân tích." : "Hãy nhập nội dung cần phân tích."; }
        return;
      }
      const submit = form.querySelector("button[type=submit]");
      if (submit) submit.disabled = true;
      if (resultNode) { resultNode.className = "link-result visible warning"; resultNode.textContent = "Đang phân tích nội dung…"; }
      try {
        const result = await request("/ai/scan", { method: "POST", body: JSON.stringify(mode === "url" ? { url } : { text }) });
        if (resultNode) {
          resultNode.className = `link-result visible ${result.risk_score >= 60 ? "high" : result.risk_score >= 25 ? "warning" : "normal"}`;
          resultNode.innerHTML = `<div class="risk-score-row"><div><span class="risk-score-label">MỨC ĐỘ RỦI RO</span><strong>${result.risk_score}<small>/100</small></strong></div><span class="risk-label">${esc(result.label)}</span></div><div class="risk-score-track"><i style="width:${Math.max(0, Math.min(100, Number(result.risk_score) || 0))}%"></i></div><p class="risk-notice">${esc(result.notice || "")}</p><h3>Vì sao có điểm này?</h3><ul>${(result.reasons || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul><h3>Nên làm gì?</h3><ul>${(result.recommended_actions || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>${result.llm_fallback ? '<small class="scan-fallback-note">Đánh giá hiện dùng bộ quy tắc trên máy chủ.</small>' : ''}`;
        }
        await loadAiHistory();
      } catch (error) { if (resultNode) { resultNode.className = "link-result visible high"; resultNode.textContent = error.message || "Không thể phân tích."; } }
      finally { if (submit) submit.disabled = false; }
      return;
    }
    if (form.id === "shoppingChatForm") {
      event.preventDefault(); event.stopImmediatePropagation();
      const field = document.getElementById("shoppingChatInput");
      const message = field?.value.trim(); if (!message) return;
      await sendShoppingAssistantMessage(message);
      return;
    }
  }, true);

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }
    });
    const payload = await response.json().catch(() => ({}));
    if (response.status === 401 && token && payload.error === "Phiên đăng nhập không hợp lệ.") {
      token = null;
      logoutAndRequireLogin("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
    }
    if (!response.ok) throw new Error(payload.error || `Lỗi máy chủ (${response.status}).`);
    return payload;
  }

  async function refreshSellerCatalog() {
    const result = await request("/commerce/catalog");
    if (!Array.isArray(result.products)) throw new Error("Máy chủ chưa trả về danh mục cửa hàng hợp lệ.");
    window.setSharedSellerCatalog(result.products);
    return result.products;
  }

  window.fetchLiveMarketplaceProducts = async function fetchLiveMarketplaceProducts(force = false, query = "") {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (force) params.set("refresh", "1");
    const result = await request(`/marketplace/products${params.size ? `?${params}` : ""}`, { cache: "no-store" });
    if (!Array.isArray(result.products)) throw new Error("Danh mục marketplace không hợp lệ.");
    return result;
  };

  window.fetchMarketplaceProductDetails = async function fetchMarketplaceProductDetails(product) {
    const platform = encodeURIComponent(String(product?.platform || ""));
    const id = encodeURIComponent(String(product?.externalId || ""));
    if (!platform || !id) throw new Error("Thiếu mã sản phẩm từ sàn.");
    return request(`/marketplace/details/${platform}/${id}`, { cache: "no-store" });
  };

  window.lookupMarketplaceProduct = async function lookupMarketplaceProduct(url, category = "Khác") {
    return request("/marketplace/lookup", { method: "POST", body: JSON.stringify({ url, category }) });
  };

  window.switchWorkspaceRole = async function switchWorkspaceRole(role) {
    if (!token || !authSession.account) throw new Error("Vui lòng đăng nhập lại để đổi giao diện.");
    if (!["buyer", "seller"].includes(role)) throw new Error("Giao diện được chọn không hợp lệ.");
    if (role === state.role) return;

    const previousRole = state.role;
    const previousPage = state.page;
    clearTimeout(saveTimer);
    saveTimer = null;
    await saving;
    await request("/state", { method: "PUT", body: JSON.stringify(state) });
    await request("/role", { method: "PUT", body: JSON.stringify({ role }) });

    state.role = role;
    state.page = "overview";
    authSession.account = { ...authSession.account, role };
    try {
      await request("/state", { method: "PUT", body: JSON.stringify(state) });
    } catch (error) {
      state.role = previousRole;
      state.page = previousPage;
      authSession.account = { ...authSession.account, role: previousRole };
      await request("/role", { method: "PUT", body: JSON.stringify({ role: previousRole }) }).catch(() => {});
      throw error;
    }

    publishedProductsSnapshot = role === "seller" ? JSON.stringify(state.seller?.products || []) : null;
    try { await refreshSellerCatalog(); }
    catch (error) { console.warn("Không làm mới được danh mục cửa hàng sau khi đổi giao diện:", error); }
    render();
  };

  window.acceptPersistedDemoOrder = async function acceptPersistedDemoOrder(orderId) {
    try {
      const result = await request(`/commerce/orders/${encodeURIComponent(orderId)}/accept`, { method: "POST" });
      if (!result.state) throw new Error("Máy chủ chưa trả lại trạng thái đơn hàng hợp lệ.");
      state = result.state;
      render();
      toast(`Đã xác nhận đơn ${orderId}.`);
    } catch (error) {
      toast(error.message || "Không thể cập nhật đơn hàng.", true);
    }
  };

  window.cancelBuyerDemoOrder = async function cancelBuyerDemoOrder(orderId) {
    const order = (state.buyer?.orders || []).find(item => String(item.id) === String(orderId));
    if (!order || !String(order.status || "").startsWith("Chờ xử lý")) {
      toast("Chỉ có thể hủy đơn trước khi người bán xác nhận.", true);
      return;
    }
    if (!window.confirm(`Bạn muốn hủy đơn ${orderId}? Chỉ hủy được trước khi người bán xác nhận.`)) return;
    try {
      if (String(orderId).startsWith("WEB-")) {
        const total = Number(order.total) || 0;
        order.status = "Đã hủy";
        order.paymentStatus = "Đã hủy · thanh toán mô phỏng";
        state.buyer.monthlySpend = Math.max(0, Number(state.buyer.monthlySpend || 0) - total);
        state.buyer.transactions = (state.buyer.transactions || []).filter(item => item.name !== `Đơn mô phỏng ${orderId}`);
        await request("/state", { method: "PUT", body: JSON.stringify(state) });
      } else {
        const result = await request(`/commerce/orders/${encodeURIComponent(orderId)}/cancel`, { method: "POST" });
        if (!result.state) throw new Error("Máy chủ chưa trả lại trạng thái đơn hàng.");
        state = result.state;
        await refreshSellerCatalog().catch(error => console.warn("Không cập nhật được danh mục sau khi hủy đơn:", error));
      }
      render();
      toast(`Đã hủy đơn ${orderId} trước khi người bán xác nhận.`);
    } catch (error) {
      toast(error.message || "Không thể hủy đơn. Có thể người bán đã xác nhận đơn.", true);
    }
  };

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-cancel-buyer-order]");
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.cancelBuyerDemoOrder(button.dataset.cancelBuyerOrder);
  }, true);

  document.addEventListener("click", async event => {
    const actionButton = event.target.closest("[data-order-action]");
    const reviewButton = event.target.closest("[data-review-order]");
    if (!actionButton && !reviewButton) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const orderId = actionButton?.dataset.orderId || reviewButton?.dataset.reviewOrder;
    if (reviewButton) {
      const ratingText = window.prompt("Đánh giá từ 1 đến 5 sao:", "5");
      if (ratingText === null) return;
      const rating = Number(ratingText);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        toast("Số sao cần từ 1 đến 5.", true);
        return;
      }
      const review = window.prompt("Nhận xét sản phẩm (không bắt buộc, tối đa 1.000 ký tự):", "");
      if (review === null) return;
      try {
        await request(`/commerce/orders/${encodeURIComponent(orderId)}/review`, {
          method: "POST",
          body: JSON.stringify({ rating, review })
        });
        const order = (state.buyer?.orders || []).find(item => String(item.id) === String(orderId));
        if (order) { order.rating = rating; order.review = review.trim(); }
        render();
        toast("Đã lưu đánh giá sản phẩm.");
      } catch (error) {
        toast(error.message || "Không thể lưu đánh giá.", true);
      }
      return;
    }
    const action = actionButton.dataset.orderAction;
    const labels = {
      complete: "xác nhận đã nhận hàng",
      "refund-request": "gửi yêu cầu hoàn tiền mô phỏng",
      refund: "duyệt hoàn tiền mô phỏng",
      ship: "bàn giao vận chuyển"
    };
    if (!window.confirm(`Xác nhận ${labels[action] || "cập nhật đơn"} ${orderId}?`)) return;
    try {
      const result = await request(`/commerce/orders/${encodeURIComponent(orderId)}/transition`, {
        method: "POST",
        body: JSON.stringify({ action })
      });
      if (!result.state) throw new Error("Máy chủ chưa trả về workspace đã cập nhật.");
      state = result.state;
      render();
      if (authSession.account?.role === "seller") await refreshSellerCatalog();
      toast(`Đã cập nhật đơn ${orderId}: ${result.status}.`);
    } catch (error) {
      toast(error.message || "Không thể cập nhật đơn.", true);
    }
  }, true);

  window.loadPrivacyProfile = async function loadPrivacyProfile(force = false) {
    const ui = window.profileUiState;
    const account = authSession.account;
    if (!ui || !token || !account || ui.loading) return;
    if (!force && ui.loaded && ui.loadedEmail === account.email) return;
    ui.loading = true;
    ui.error = "";
    render();
    try {
      const result = await request("/profile");
      ui.profile = result.profile || {};
      ui.loaded = true;
      ui.loadedEmail = account.email;
      authSession.account = { ...authSession.account, ...(result.account || {}) };
      updateAccountUi();
    } catch (error) {
      // Keep the profile page usable with the current in-memory session and app state.
      ui.profile ||= {};
      ui.loaded = true;
      ui.loadedEmail = account.email;
      ui.error = error.message || "Profile service unavailable.";
    } finally {
      ui.loading = false;
      if (state.page === "profile") render();
    }
  };

  document.addEventListener("submit", async event => {
    const form = event.target;
    if (form.id !== "profileEditForm") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const data = new FormData(form);
    const payload = {
      fullName: String(data.get("fullName") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      shippingAddress: String(data.get("shippingAddress") || "").trim(),
      avatarData: String(data.get("avatarData") || ""),
      storeName: String(data.get("storeName") || "").trim(),
      storeDescription: String(data.get("storeDescription") || "").trim(),
      contactName: String(data.get("contactName") || "").trim(),
      warehouseAddress: String(data.get("warehouseAddress") || "").trim(),
      mainCategory: String(data.get("mainCategory") || "").trim(),
      openedAt: String(data.get("openedAt") || "").trim()
    };
    const button = form.querySelector("button[type=submit]");
    const message = document.getElementById("profileFormMessage");
    if (button) button.disabled = true;
    if (message) { message.textContent = state.preferences?.language === "en" ? "Saving profile…" : "Đang lưu hồ sơ…"; message.className = "profile-form-message"; message.hidden = false; }
    try {
      await request("/profile", { method: "PUT", body: JSON.stringify(payload) });
      const ui = window.profileUiState;
      ui.profile = { ...ui.profile, ...payload };
      ui.loaded = true;
      ui.loadedEmail = authSession.account.email;
      ui.error = "";
      ui.editing = false;
      authSession.account = { ...authSession.account, fullName: payload.fullName };
      updateAccountUi();
      render();
      toast(state.preferences?.language === "en" ? "Profile saved." : "Đã lưu thông tin hồ sơ.");
    } catch (error) {
      const ui = window.profileUiState;
      ui.profile = { ...ui.profile, ...payload };
      ui.error = error.message || "Profile could not be saved.";
      if (message) { message.textContent = ui.error; message.className = "profile-form-message error"; message.hidden = false; applyTranslations(); }
    } finally {
      if (button?.isConnected) button.disabled = false;
    }
  }, true);

  async function loadAiHistory() {
    if (!token) return;
    try {
      const response = await request("/ai/history?limit=10");
      state.aiScanHistory = response.items || [];
      saveState();
      const host = document.getElementById("scanHistoryList");
      if (host && state.page === "shopping") {
        const rows = state.aiScanHistory.map(item => {
          const result = item.result || {};
          const score = Number(item.risk_score ?? result.risk_score ?? 0);
          const level = score >= 60 ? "high" : score >= 25 ? "warning" : "normal";
          const inputName = { url: "Đường link", text: "Tin nhắn", image: "Ảnh chụp" }[item.input_type] || "Nội dung";
          return `<div class="list-row link-history-row"><span class="list-icon ${level === "normal" ? "refund" : "spend"}">${level === "normal" ? "✓" : "!"}</span><div class="list-main"><b>${esc(inputName)} · ${score}/100</b><small>${esc(result.label || "Đã phân tích")} · ${esc(new Date(item.created_at).toLocaleString("vi-VN"))}</small></div><span class="status-chip ${level}">${esc(result.label || "Đã quét")}</span></div>`;
        }).join("");
        host.innerHTML = rows || '<p class="muted-note">Chưa có nội dung nào được quét.</p>';
      }
    } catch (error) { console.warn("Không tải được lịch sử quét:", error); }
  }

  function authError(error) {
    const messages = {
      "Email này đã được đăng ký.": "Email này đã được đăng ký. Hãy đăng nhập.",
      "Email hoặc mật khẩu không chính xác.": "Email hoặc mật khẩu không chính xác. Vui lòng thử lại.",
      "Không tìm thấy tài khoản.": "Không tìm thấy tài khoản. Hãy tạo tài khoản mới."
    };
    if (error instanceof TypeError && /fetch/i.test(error.message)) {
      return "Không thể kết nối SQLite API. Hãy khởi động máy chủ bằng start-sqlite.ps1 rồi thử lại.";
    }
    return messages[error.message] || error.message || "Không thể kết nối SQLite API. Hãy khởi động máy chủ bằng start-sqlite.ps1.";
  }

  function reportError(error) {
    console.error("SQLite API:", error);
    if (authSession.authenticated) toast("Không thể lưu vào SQLite. Hãy kiểm tra máy chủ.");
  }

  // Save app data per account on the server instead of browser Local Storage.
  saveState = function saveStateToSqlite() {
    if (!authSession.authenticated || !token) return;
    clearTimeout(saveTimer);
    const snapshot = JSON.stringify(state);
    const productsSnapshot = JSON.stringify(state.seller?.products || []);
    saveTimer = setTimeout(() => {
      saving = saving.then(async () => {
        await request("/state", { method: "PUT", body: snapshot });
        if (authSession.account?.role === "seller" && productsSnapshot !== publishedProductsSnapshot) {
          await refreshSellerCatalog();
          publishedProductsSnapshot = productsSnapshot;
        }
      }).catch(reportError);
    }, 300);
  };

  const originalPasswordChange = handlePasswordChange;
  handlePasswordChange = async function changePasswordInSqlite(form) {
    const data = new FormData(form);
    const currentPassword = String(data.get("currentPassword") || "");
    const newPassword = String(data.get("newPassword") || "");
    const confirmPassword = String(data.get("confirmNewPassword") || "");
    if (newPassword.length < 8) return setAccountFormMessage("Mật khẩu mới cần có ít nhất 8 ký tự.");
    if (newPassword !== confirmPassword) return setAccountFormMessage("Mật khẩu mới và phần xác nhận không khớp.");
    if (currentPassword === newPassword) return setAccountFormMessage("Mật khẩu mới phải khác mật khẩu hiện tại.");
    try {
      const email = authSession.account.email;
      const challenge = await request("/login/challenge", { method: "POST", body: JSON.stringify({ email }) });
      const proof = await passwordProof(currentPassword, challenge);
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const hash = await derivePasswordKey(newPassword, salt);
      await request("/password", { method: "POST", body: JSON.stringify({ challengeId: challenge.challengeId, proof, newPasswordLength: newPassword.length, newPasswordSalt: bytesToBase64(salt), newPasswordHash: bytesToBase64(hash) }) });
      form.reset();
      setAccountFormMessage("Đổi mật khẩu thành công.", false);
    } catch (error) { setAccountFormMessage(error.message || "Không thể đổi mật khẩu."); }
  };

  async function enterAccount(account, sessionToken) {
    token = sessionToken;
    publishedProductsSnapshot = null;
    Object.assign(window.profileUiState, { profile: null, loading: false, loaded: false, loadedEmail: "", error: "", editing: false, privacyVisible: false });
    activateAccount(account);
    try {
      const remoteState = await request("/state");
      if (remoteState.state) {
        state = { ...structuredClone(defaultState), ...remoteState.state };
        state.role = account.role;
        activeStateKey = `sqlite:${account.email}`;
        let removedOldDemoRecommendations = false;
        state.chatMessages = (Array.isArray(state.chatMessages) ? state.chatMessages : []).map(message => {
          const isOldRateLimit = message.from === "ai" && normalizeShoppingText(message.text).includes("ban gui yeu cau qua nhanh");
          const currentMessage = isOldRateLimit
            ? { ...message, text: "L\u00fac tr\u01b0\u1edbc h\u1ec7 th\u1ed1ng gi\u1edbi h\u1ea1n tin nh\u1eafn qu\u00e1 s\u00e1t nhau. B\u1ea1n c\u00f3 th\u1ec3 g\u1eedi l\u1ea1i c\u00e2u h\u1ecfi." }
            : message;
          if (isOldRateLimit) removedOldDemoRecommendations = true;
          if (!Array.isArray(currentMessage.products)) return currentMessage;
          const verifiedProducts = currentMessage.products.filter(product => product?.marketplace === true && ["tiki", "lazada"].includes(String(product.platform || "").toLowerCase()));
          if (verifiedProducts.length === currentMessage.products.length) return currentMessage;
          removedOldDemoRecommendations = true;
          return {
            ...currentMessage,
            products: verifiedProducts,
            text: verifiedProducts.length
              ? "C\u00e1c s\u1ea3n ph\u1ea9m n\u1ed9i b\u1ed9 v\u00e0 d\u1eef li\u1ec7u m\u1eabu \u0111\u00e3 \u0111\u01b0\u1ee3c b\u1ecf kh\u1ecfi g\u1ee3i \u00fd."
              : "Th\u1ebb g\u1ee3i \u00fd c\u0169 l\u00e0 d\u1eef li\u1ec7u m\u1eabu ho\u1eb7c c\u1eeda h\u00e0ng n\u1ed9i b\u1ed9 n\u00ean \u0111\u00e3 \u0111\u01b0\u1ee3c \u1ea9n. H\u00e3y h\u1ecfi l\u1ea1i \u0111\u1ec3 t\u00ecm s\u1ea3n ph\u1ea9m t\u1eeb Tiki/Lazada."
          };
        });
        if (removedOldDemoRecommendations) await request("/state", { method: "PUT", body: JSON.stringify(state) });
        if (account.role === "seller") publishedProductsSnapshot = JSON.stringify(state.seller?.products || []);
        render();
      } else {
        state.role = account.role;
        await request("/state", { method: "PUT", body: JSON.stringify(state) });
        if (account.role === "seller") publishedProductsSnapshot = JSON.stringify(state.seller?.products || []);
      }
      await refreshSellerCatalog();
      if (!remoteState.state) render();
      await loadAiHistory();
    } catch (error) { reportError(error); }
  }

  // Capture the existing prototype's auth form handler and submit to SQLite instead.
  document.addEventListener("submit", async event => {
    const form = event.target;
    if (form.id !== "authRegisterForm" && form.id !== "authLoginForm") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const data = new FormData(form);
    const register = form.id === "authRegisterForm";
    if (register) {
      const fullName = String(data.get("fullName") || "").trim();
      const password = String(data.get("password") || "");
      if (fullName.length < 2) return setAuthMessage("Vui lòng nhập họ tên hợp lệ.");
      if (password.length < 8) return setAuthMessage("Mật khẩu cần có ít nhất 8 ký tự.");
      if (password !== String(data.get("confirmPassword") || "")) return setAuthMessage("Hai lần nhập mật khẩu không khớp.");
    }
    const button = form.querySelector("button[type=submit]");
    if (button) button.disabled = true;
    try {
      const email = String(data.get("email") || "").trim().toLowerCase();
      const password = String(data.get("password") || "");
      let result;
      if (register) {
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const hash = await derivePasswordKey(password, salt);
        result = await request("/register", { method: "POST", body: JSON.stringify({
          fullName: String(data.get("fullName") || "").trim(), email,
          role: String(data.get("role") || "buyer"), passwordLength: password.length,
          passwordSalt: bytesToBase64(salt), passwordHash: bytesToBase64(hash)
        }) });
      } else {
        const challenge = await request("/login/challenge", { method: "POST", body: JSON.stringify({ email }) });
        const proof = await passwordProof(password, challenge);
        result = await request("/login", { method: "POST", body: JSON.stringify({ email, challengeId: challenge.challengeId, proof }) });
      }
      await enterAccount(result.account, result.token);
    } catch (error) {
      setAuthMessage(authError(error));
      if (button) button.disabled = false;
    }
  }, true);

  const originalLogout = logoutAndRequireLogin;
  logoutAndRequireLogin = function logoutFromSqlite(message) {
    clearTimeout(saveTimer);
    token = null;
    publishedProductsSnapshot = null;
    window.setSharedSellerCatalog([]);
    Object.assign(window.profileUiState, { profile: null, loading: false, loaded: false, loadedEmail: "", error: "", editing: false, privacyVisible: false });
    originalLogout(message);
  };

  request("/health").catch(error => {
    console.error("SQLite API chưa chạy:", error);
  });
})();

(() => {
  const cfg = window.XANNY_CONFIG || {};
  const base = (cfg.storeBase || localStorage.getItem("xanny_store_base") || "").replace(/\/$/, "");
  const params = new URLSearchParams(location.search);
  const ref = (params.get("ref") || "").trim();
  if (ref) localStorage.setItem("xanny_ref", ref);
  const refField = document.getElementById("checkout-affiliate");
  if (refField && !refField.value) refField.value = ref || localStorage.getItem("xanny_ref") || "";
  const grid = document.getElementById("store-grid");
  const status = document.getElementById("store-status");
  const offline = document.getElementById("store-offline");
  const dialog = document.getElementById("checkout");
  const form = document.getElementById("checkout-form");
  const formStatus = document.getElementById("checkout-status");
  let products = [];
  let methods = [];
  let chosen = null;
  const METHOD_LABELS = { paypal: "PayPal", stripe: "Card (Stripe)", paystack: "Paystack" };

  const money = (cents, currency) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD" }).format(cents / 100);

  const esc = (value) => String(value || "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));

  function openCheckout(product, plan) {
    chosen = { product, plan };
    document.getElementById("checkout-title").textContent = product.name;
    document.getElementById("checkout-plan").innerHTML =
      `<strong>${esc(plan.name)}</strong><span>${money(plan.price_cents, plan.currency)}</span>`;
    document.getElementById("checkout-total").textContent = money(plan.price_cents, plan.currency);
    formStatus.textContent = "";
    dialog.showModal();
  }

  function card(product) {
    const article = document.createElement("article");
    article.className = "store-card reveal";
    const plans = product.plans.map((plan) =>
      `<button class="store-plan" type="button" data-plan="${plan.id}">
        <span>${esc(plan.name)}</span><b>${money(plan.price_cents, plan.currency)}</b>
      </button>`).join("");
    article.innerHTML = `
      <div class="product-top"><span class="tag">${esc(product.tagline)}</span></div>
      <h3>${esc(product.name)}</h3>
      <p>${esc(product.description)}</p>
      <div class="store-plans">${plans}</div>
      <div class="plan-note">${esc(product.delivery_note)}</div>`;
    article.querySelectorAll("[data-plan]").forEach((button) => {
      button.addEventListener("click", () => {
        const plan = product.plans.find((item) => String(item.id) === button.dataset.plan);
        if (plan) openCheckout(product, plan);
      });
    });
    return article;
  }

  async function load() {
    if (!base) {
      status.textContent = "Checkout host not configured.";
      offline.hidden = false;
      return;
    }
    try {
      const response = await fetch(`${base}/api/store`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error || "Store unavailable.");
      products = data.products || [];
      methods = data.methods || [];
      const picker = document.getElementById("method-picker");
      document.getElementById("method-options").innerHTML = methods.map((method, index) =>
        `<label class="method-option"><input type="radio" name="method" value="${esc(method)}"
          ${index === 0 ? "checked" : ""}> ${esc(METHOD_LABELS[method] || method)}</label>`).join("");
      picker.hidden = methods.length === 0;
      grid.replaceChildren(...products.map(card));
      status.textContent = `${products.length} products live · PayPal or card · instant key`;
      const params = new URLSearchParams(location.search);
      const wanted = params.get("product");
      const wantedPlan = (params.get("plan") || "").toLowerCase();
      if (wanted) {
        const product = products.find((item) => item.slug === wanted);
        const plan = product && (product.plans.find((item) => item.name.toLowerCase() === wantedPlan)
          || product.plans[0]);
        if (plan) openCheckout(product, plan);
      }
    } catch (error) {
      status.textContent = "Live stock could not load.";
      offline.hidden = false;
    }
  }

  document.getElementById("checkout-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!chosen || !base) return;
    const submit = document.getElementById("checkout-submit");
    submit.disabled = true;
    formStatus.textContent = "Creating order…";
    const body = {
      product_id: chosen.product.id,
      plan_id: chosen.plan.id,
      name: document.getElementById("checkout-name").value.trim(),
      email: document.getElementById("checkout-email").value.trim(),
      discord_id: document.getElementById("checkout-discord").value.trim(),
      coupon: document.getElementById("checkout-coupon").value.trim(),
      affiliate: document.getElementById("checkout-affiliate").value.trim()
        || localStorage.getItem("xanny_ref") || "",
      website: document.getElementById("checkout-website").value.trim(),
      method: document.querySelector('input[name="method"]:checked')?.value || "paypal"
    };
    try {
      const response = await fetch(`${base}/api/store/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        const error = new Error(data.error || "Checkout failed.");
        error.token = data.order_token;
        throw error;
      }
      formStatus.textContent = "Order created. Opening payment…";
      localStorage.setItem("xanny_last_order", data.order_token);
      window.location.href = data.checkout_url || data.order_url;
    } catch (error) {
      if (error.token) {
        formStatus.innerHTML = `${esc(error.message)}<br>Order <code>${esc(error.token)}</code> · ` +
          `<a class="text-link" href="https://paypal.me/ZandreBrooks113" target="_blank" rel="noopener">Pay via PayPal.me</a> and send the token.`;
      } else {
        formStatus.innerHTML = `${esc(error.message)} · <a class="text-link" href="${esc(cfg.discordInvite || "#")}" target="_blank" rel="noopener">Use Discord</a>`;
      }
      submit.disabled = false;
    }
  });

  load();
})();

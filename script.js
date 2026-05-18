const collections = {
  spring: {
    title: "SPRING",
    label: "春季系列",
    colors: ["#f7cbc8", "#c9dfb8"],
    products: [
      ["薄荷衫裙", ["短衫", "白裙", "清新"]],
      ["米绒背心裙", ["背心", "衬衫", "棕裙"]],
      ["粉绒短开衫", ["开衫", "粉色", "短裙"]],
      ["橄榄阔裤", ["翻领", "阔裤", "绿调"]],
      ["紫雾宽裤", ["短袖", "宽裤", "淡紫"]],
      ["云袖碎花裙", ["泡袖", "碎花", "蓝裙"]],
      ["麦色格裙", ["毛衣", "格裙", "暖棕"]],
      ["粉开百褶裙", ["开衫", "百褶", "柔粉"]]
    ]
  },
  summer: {
    title: "SUMMER",
    label: "夏季系列",
    colors: ["#b9e6ec", "#ffd583"],
    products: [
      ["白袖蓝花裙", ["泡袖", "蓝花", "长裙"]],
      ["米衫灰短裤", ["短袖", "短裤", "休闲"]],
      ["薄荷衬短裤", ["衬衫", "短裤", "薄荷"]],
      ["米衫卡其裙", ["无袖", "卡其", "直裙"]],
      ["黄荷白长裙", ["荷叶", "吊带", "白裙"]],
      ["粉针白短裙", ["针织", "短裙", "粉白"]],
      ["蓝衬格短裙", ["衬衫", "领结", "格裙"]],
      ["海军百褶裙", ["水手", "领结", "百褶"]]
    ]
  },
  autumn: {
    title: "AUTUMN",
    label: "秋季系列",
    colors: ["#e6b28d", "#9a6249"],
    products: [
      ["灰绒格短裙", ["开衫", "领结", "格裙"]],
      ["粉开奶白裙", ["开衫", "吊带", "奶白"]],
      ["卡其背带裙", ["背带", "高领", "卡其"]],
      ["蓝卫格短裙", ["卫衣", "字母", "格裙"]],
      ["棕格学院套", ["西装", "格纹", "学院"]],
      ["米绒蝴蝶裙", ["针织", "蝴蝶", "棕裙"]],
      ["米衬咖长裙", ["衬衫", "长裙", "咖色"]],
      ["白衬褐褶裙", ["衬衫", "领结", "百褶"]]
    ]
  },
  winter: {
    title: "WINTER",
    label: "冬季系列",
    colors: ["#d9e2e9", "#8ea5b5"],
    products: [
      ["灰格围巾裙", ["围巾", "毛衣", "格裙"]],
      ["灰呢酒红裙", ["呢外", "酒红", "黑裙"]],
      ["粉呢奶白裙", ["呢外", "粉色", "白裙"]],
      ["炭灰连帽裙", ["连帽", "深灰", "格裙"]],
      ["蓝绒围巾裙", ["开衫", "围巾", "格裙"]],
      ["奶呢咖针裙", ["呢外", "针织", "咖裙"]],
      ["白羽灰褶裙", ["羽绒", "高领", "百褶"]],
      ["驼呢咖长裙", ["长呢", "驼色", "长裙"]]
    ]
  }
};

const favoriteKey = "four-seasons-favorites";
const cartKey = "four-seasons-cart";
let detailCarouselTimer;

function readStore(key) {
  try {
    return JSON.parse(window.localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function writeStore(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function productId(seasonKey, itemIndex) {
  return `${seasonKey}-${itemIndex}`;
}

function productMeta(seasonKey, itemIndex) {
  const collection = collections[seasonKey];
  const [name, tags] = collection.products[itemIndex];
  return {
    id: productId(seasonKey, itemIndex),
    seasonKey,
    season: collection.title,
    itemIndex,
    name,
    tags,
    price: productPrice(itemIndex),
    image: productImagePath(seasonKey, itemIndex)
  };
}

function productPrice(itemIndex) {
  return 269 + itemIndex * 20;
}

function imageCode(itemIndex) {
  return String(itemIndex + 1).padStart(2, "0");
}

function productImagePath(seasonKey, itemIndex) {
  return `clothes.webp/${seasonKey}${imageCode(itemIndex)}.webp`;
}

function modelImagePath(seasonKey, itemIndex, modelIndex) {
  return `clothes.webp/${seasonKey}${imageCode(itemIndex)}m${String(modelIndex).padStart(2, "0")}.webp`;
}

function imageStyle(path) {
  return `background-image:url('${path}')`;
}

function heartIcon() {
  return '<svg viewBox="0 0 24 24"><path d="M20.8 4.6c-1.7-1.5-4.3-1.3-5.8.4L12 8.2 9 5C7.5 3.3 4.9 3.1 3.2 4.6 1.4 6.2 1.3 9 2.9 10.7L12 20l9.1-9.3c1.6-1.7 1.5-4.5-.3-6.1Z"/></svg>';
}

function cartIcon() {
  return '<svg viewBox="0 0 24 24"><path d="M7 8.5h10l1.2 11H5.8L7 8.5Z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/></svg>';
}

function updateActionCounts() {
  const favorites = readStore(favoriteKey);
  const cart = readStore(cartKey);
  const favoriteCount = document.querySelector("#favoriteCount");
  const cartCount = document.querySelector("#cartCount");
  [
    [favoriteCount, favorites.length],
    [cartCount, cart.reduce((sum, item) => sum + item.quantity, 0)]
  ].forEach(([node, count]) => {
    if (!node) return;
    node.textContent = count > 99 ? "99+" : String(count);
    node.classList.toggle("is-visible", count > 0);
  });
}

function syncFavoriteButtons() {
  const favoriteIds = new Set(readStore(favoriteKey).map((item) => item.id));
  document.querySelectorAll(".js-favorite").forEach((button) => {
    const active = favoriteIds.has(button.dataset.productId);
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  updateActionCounts();
}

function toggleFavorite(meta) {
  const favorites = readStore(favoriteKey);
  const exists = favorites.some((item) => item.id === meta.id);
  const next = exists ? favorites.filter((item) => item.id !== meta.id) : [...favorites, meta];
  writeStore(favoriteKey, next);
  syncFavoriteButtons();
}

function addCartItem(meta, size, quantity) {
  const cart = readStore(cartKey);
  const existing = cart.find((item) => item.id === meta.id && item.size === size);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ ...meta, size, quantity });
  }
  writeStore(cartKey, cart);
  updateActionCounts();
}

function updateCartQuantity(id, size, delta) {
  const cart = readStore(cartKey)
    .map((item) => {
      if (item.id !== id || item.size !== size) return item;
      return { ...item, quantity: Math.max(1, item.quantity + delta) };
    });
  writeStore(cartKey, cart);
  updateActionCounts();
}

function removeCartItem(id, size) {
  const cart = readStore(cartKey).filter((item) => item.id !== id || item.size !== size);
  writeStore(cartKey, cart);
  updateActionCounts();
}

function showToast(message) {
  let toast = document.querySelector("#toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.append(toast);
  }

  window.clearTimeout(showToast.timer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 1000);
}

function getSeasonKey() {
  const params = new URLSearchParams(window.location.search);
  const season = (params.get("season") || "spring").toLowerCase();
  return collections[season] ? season : "spring";
}

function getProductIndex(collection) {
  const params = new URLSearchParams(window.location.search);
  const index = Number(params.get("item") || 0);
  return Number.isInteger(index) && collection.products[index] ? index : 0;
}

function toneStyle(collection, index) {
  const [toneA, toneB] = collection.colors;
  const rotate = (index * 19) % 60;
  return `--tone-a:${toneA};--tone-b:${toneB};filter:hue-rotate(${rotate}deg);`;
}

function renderDetailSlides(collection, itemIndex) {
  const track = document.querySelector("#detailTrack");
  if (!track) return;
  window.clearInterval(detailCarouselTimer);

  const seasonKey = getSeasonKey();
  const slides = [
    productImagePath(seasonKey, itemIndex),
    modelImagePath(seasonKey, itemIndex, 1),
    modelImagePath(seasonKey, itemIndex, 2),
    modelImagePath(seasonKey, itemIndex, 3)
  ];
  const slideCount = slides.length;
  let currentSlide = 1;
  let timerId;

  const loopSlides = [slides[slideCount - 1], ...slides, slides[0]];
  track.innerHTML = loopSlides
    .map((slide, index) => {
      const hidden = index === 0 || index === loopSlides.length - 1 ? ' aria-hidden="true"' : "";
      return `<div class="detail-slide has-photo" style="${imageStyle(slide)}"${hidden}><span class="photo-head"></span></div>`;
    })
    .join("");

  const updateSlide = (animate = true) => {
    track.style.transition = animate ? "transform 360ms ease" : "none";
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
  };

  const resetToFirst = () => {
    currentSlide = 1;
    updateSlide(false);
    track.offsetHeight;
    track.style.transition = "";
  };

  const resetLoopEdge = () => {
    if (currentSlide === slideCount + 1) {
      currentSlide = 1;
    } else if (currentSlide === 0) {
      currentSlide = slideCount;
    } else {
      return;
    }
    updateSlide(false);
    track.offsetHeight;
    track.style.transition = "";
  };

  const goToSlide = (nextSlide, animate = true) => {
    currentSlide = nextSlide;
    if (currentSlide < 0) currentSlide = slideCount;
    if (currentSlide > slideCount + 1) currentSlide = 1;
    updateSlide(animate);
  };

  const goToNextSlide = () => {
    currentSlide += 1;
    updateSlide();
  };

  const restartTimer = () => {
    window.clearInterval(timerId);
    window.clearInterval(detailCarouselTimer);
    if (document.visibilityState !== "visible") return;
    timerId = window.setInterval(goToNextSlide, 2000);
    detailCarouselTimer = timerId;
  };

  track.addEventListener("transitionend", resetLoopEdge);
  window.addEventListener("pageshow", () => {
    resetToFirst();
    restartTimer();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      resetToFirst();
      restartTimer();
      return;
    }
    window.clearInterval(timerId);
    window.clearInterval(detailCarouselTimer);
  });
  document.querySelector("#slidePrev")?.addEventListener("click", () => {
    goToSlide(currentSlide - 1);
    restartTimer();
  });
  document.querySelector("#slideNext")?.addEventListener("click", () => {
    goToNextSlide();
    restartTimer();
  });

  resetToFirst();
  restartTimer();
}

function bindQuantityControls() {
  const value = document.querySelector("#qtyValue");
  const minus = document.querySelector("#qtyMinus");
  const plus = document.querySelector("#qtyPlus");
  if (!value || !minus || !plus) return;

  let quantity = 1;
  const render = () => {
    value.textContent = String(quantity);
    minus.disabled = quantity === 1;
  };

  minus.addEventListener("click", () => {
    quantity = Math.max(1, quantity - 1);
    render();
  });
  plus.addEventListener("click", () => {
    quantity = Math.min(99, quantity + 1);
    render();
  });
  render();
}

function createFloatingLayer() {
  let layer = document.querySelector("#floatLayer");
  if (layer) return layer;

  layer = document.createElement("div");
  layer.id = "floatLayer";
  layer.className = "float-layer";
  layer.innerHTML = `
    <div class="float-box" role="dialog" aria-modal="true">
      <div class="float-head">
        <div>
          <h3 id="floatTitle">选择商品</h3>
          <p id="floatSubtitle">请选择尺码和数量</p>
        </div>
        <button class="float-close" type="button" aria-label="关闭">×</button>
      </div>
      <div id="floatContent"></div>
    </div>
  `;
  document.body.append(layer);
  layer.addEventListener("click", (event) => {
    if (event.target === layer || event.target.closest(".float-close")) {
      layer.classList.remove("is-open");
    }
  });
  return layer;
}

function showCartPicker(meta) {
  const layer = createFloatingLayer();
  const content = layer.querySelector("#floatContent");
  layer.querySelector("#floatTitle").textContent = meta.name;
  layer.querySelector("#floatSubtitle").textContent = `${meta.season} COLLECTION`;
  content.innerHTML = `
    <div class="purchase-panel">
      <div class="modal-price-row">
        <span>合计</span>
        <strong class="float-total-price">¥${meta.price}</strong>
      </div>
      <div class="option-block">
        <span class="option-label">尺码</span>
        <div class="size-options" role="group" aria-label="选择尺码">
          <label><input type="radio" name="floatSize" value="S"><span>S</span></label>
          <label><input type="radio" name="floatSize" value="M" checked><span>M</span></label>
          <label><input type="radio" name="floatSize" value="L"><span>L</span></label>
          <label><input type="radio" name="floatSize" value="XL"><span>XL</span></label>
        </div>
      </div>
      <div class="option-block option-row">
        <span class="option-label">数量</span>
        <div class="quantity-stepper">
          <button class="float-minus" type="button" aria-label="减少数量">−</button>
          <span class="float-qty" aria-live="polite">1</span>
          <button class="float-plus" type="button" aria-label="增加数量">+</button>
        </div>
      </div>
      <button class="buy-button float-confirm" type="button">加入购物车</button>
    </div>
  `;

  let quantity = 1;
  const qty = content.querySelector(".float-qty");
  const total = content.querySelector(".float-total-price");
  const render = () => {
    qty.textContent = String(quantity);
    total.textContent = `¥${meta.price * quantity}`;
    content.querySelector(".float-minus").disabled = quantity === 1;
  };
  content.querySelector(".float-minus").addEventListener("click", () => {
    quantity = Math.max(1, quantity - 1);
    render();
  });
  content.querySelector(".float-plus").addEventListener("click", () => {
    quantity = Math.min(99, quantity + 1);
    render();
  });
  content.querySelector(".float-confirm").addEventListener("click", () => {
    const size = content.querySelector('input[name="floatSize"]:checked').value;
    addCartItem(meta, size, quantity);
    showToast("加入成功");
    layer.classList.remove("is-open");
  });

  render();
  layer.classList.add("is-open");
}

function showCollectionPanel(type) {
  const layer = createFloatingLayer();
  const content = layer.querySelector("#floatContent");
  const isCart = type === "cart";
  const items = readStore(isCart ? cartKey : favoriteKey);
  layer.querySelector("#floatTitle").textContent = isCart ? "购物车" : "我的收藏";
  layer.querySelector("#floatSubtitle").textContent = isCart
    ? "待结算的商品"
    : "已收藏的商品";
  content.innerHTML = items.length
    ? `
      <div class="collection-list">
        ${items
          .map((item) => {
            const collection = collections[item.seasonKey];
            const price = item.price || productPrice(item.itemIndex);
            const thumb = `<div class="mini-thumb has-photo" style="${imageStyle(item.image || productImagePath(item.seasonKey, item.itemIndex))}"></div>`;
            if (isCart) {
              return `
                <div class="collection-card cart-collection-card">
                  <button class="cart-remove js-cart-remove" type="button" data-id="${item.id}" data-size="${item.size}" aria-label="删除商品"></button>
                  <a class="collection-main" href="detail.html?season=${item.seasonKey}&item=${item.itemIndex}">
                    ${thumb}
                    <div class="collection-info">
                      <strong>${item.name}</strong>
                      <span class="collection-meta">${item.season} / ${item.size}</span>
                      <span class="collection-price">¥${price}</span>
                    </div>
                  </a>
                  <div class="cart-mini-qty">
                    <button class="js-cart-qty" type="button" data-id="${item.id}" data-size="${item.size}" data-delta="-1" aria-label="减少数量">−</button>
                    <span>${item.quantity}</span>
                    <button class="js-cart-qty" type="button" data-id="${item.id}" data-size="${item.size}" data-delta="1" aria-label="增加数量">+</button>
                  </div>
                </div>
              `;
            }
            return `
              <div class="collection-card">
                <a class="collection-main" href="detail.html?season=${item.seasonKey}&item=${item.itemIndex}">
                  ${thumb}
                  <div class="collection-info">
                    <strong>${item.name}</strong>
                    <span class="collection-meta">${item.season}</span>
                    <span class="collection-price">¥${price}</span>
                  </div>
                </a>
                <button class="icon-action favorite is-active js-favorite" type="button" data-season="${item.seasonKey}" data-item="${item.itemIndex}" data-product-id="${item.id}" aria-label="取消收藏">${heartIcon()}</button>
              </div>
            `;
          })
          .join("")}
      </div>
      ${
        isCart
          ? `<div class="collection-actions">
              <button class="cart-button js-clear-cart" type="button">清空购物车</button>
              <button class="buy-button" type="button">结账</button>
            </div>`
          : `<div class="collection-actions single-action">
              <button class="cart-button js-clear-favorites" type="button">清空收藏</button>
            </div>`
      }
    `
    : `<div class="collection-empty">空空如也<span>可以去商品页面添加</span></div>`;
  layer.classList.add("is-open");
}

function bindStoreActions() {
  document.addEventListener("click", (event) => {
    if (event.target.closest(".js-clear-cart")) {
      writeStore(cartKey, []);
      updateActionCounts();
      showCollectionPanel("cart");
      return;
    }

    if (event.target.closest(".js-clear-favorites")) {
      writeStore(favoriteKey, []);
      syncFavoriteButtons();
      showCollectionPanel("favorites");
      return;
    }

    const qtyButton = event.target.closest(".js-cart-qty");
    if (qtyButton) {
      updateCartQuantity(qtyButton.dataset.id, qtyButton.dataset.size, Number(qtyButton.dataset.delta));
      showCollectionPanel("cart");
      return;
    }

    const removeButton = event.target.closest(".js-cart-remove");
    if (removeButton) {
      removeCartItem(removeButton.dataset.id, removeButton.dataset.size);
      showCollectionPanel("cart");
      return;
    }

    const favorite = event.target.closest(".js-favorite");
    const cart = event.target.closest(".js-cart");
    const panel = event.target.closest(".js-open-collection");

    if (favorite) {
      event.preventDefault();
      event.stopPropagation();
      toggleFavorite(productMeta(favorite.dataset.season, Number(favorite.dataset.item)));
      if (favorite.closest("#floatContent")) {
        showCollectionPanel("favorites");
      }
    }

    if (cart) {
      event.preventDefault();
      event.stopPropagation();
      showCartPicker(productMeta(cart.dataset.season, Number(cart.dataset.item)));
    }

    if (panel) {
      showCollectionPanel(panel.dataset.panel);
    }
  });
}

function renderHomeCarousel() {
  const carousel = document.querySelector("#homeCarousel");
  if (!carousel) return;

  const seasonKeys = ["spring", "summer", "autumn", "winter"];
  carousel.innerHTML = seasonKeys
    .flatMap((seasonKey) => {
      const collection = collections[seasonKey];
      return collection.products.map(([name], index) => {
        const modelImage = modelImagePath(seasonKey, index, 1);
        return `
          <a class="model-card has-photo" href="detail.html?season=${seasonKey}&item=${index}" style="${imageStyle(modelImage)}">
            <div>
              <p>${collection.title} LOOK ${imageCode(index)}</p>
              <strong>${name}</strong>
            </div>
          </a>
        `;
      });
    })
    .join("");
}

function initHomeCarousel() {
  const carousel = document.querySelector(".model-carousel");
  if (!carousel) return;

  const originalCards = [...carousel.querySelectorAll(".model-card")];
  if (originalCards.length < 2) return;

  carousel.prepend(originalCards[originalCards.length - 1].cloneNode(true));
  carousel.append(originalCards[0].cloneNode(true));
  let currentCard = 1;
  let timerId;
  const slideCount = originalCards.length;

  const updateHomeSlide = (animate = true) => {
    carousel.style.transition = animate ? "transform 420ms ease" : "none";
    const width = originalCards[0].getBoundingClientRect().width;
    carousel.style.transform = `translateX(-${currentCard * width}px)`;
  };

  const resetLoopEdge = () => {
    if (currentCard === slideCount + 1) {
      currentCard = 1;
    } else if (currentCard === 0) {
      currentCard = slideCount;
    } else {
      return;
    }
    updateHomeSlide(false);
    carousel.offsetHeight;
    carousel.style.transition = "";
  };

  const goToCard = (nextCard) => {
    currentCard = nextCard;
    updateHomeSlide(true);
  };

  const restartTimer = () => {
    window.clearInterval(timerId);
    timerId = window.setInterval(() => goToCard(currentCard + 1), 2000);
  };

  document.querySelectorAll(".home-control-zone").forEach((zone) => {
    zone.addEventListener("click", (event) => {
      if (!event.target.closest(".home-slide-button")) {
        event.preventDefault();
        event.stopPropagation();
      }
    });
  });

  document.querySelector("#homeSlidePrev")?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    goToCard(currentCard - 1);
    restartTimer();
  });
  document.querySelector("#homeSlideNext")?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    goToCard(currentCard + 1);
    restartTimer();
  });

  updateHomeSlide(false);
  restartTimer();
  carousel.addEventListener("transitionend", resetLoopEdge);
  window.addEventListener("resize", () => updateHomeSlide(false));
}

function renderSeasonPage() {
  const list = document.querySelector("#productList");
  if (!list) return;

  const seasonKey = getSeasonKey();
  const collection = collections[seasonKey];
  document.title = `${collection.title} Collection`;
  document.querySelector("#seasonTitle").textContent = collection.title;

  list.innerHTML = collection.products
    .map(([name, tags], index) => {
      const tagMarkup = tags.map((tag) => `<span>${tag}</span>`).join("");
      const meta = productMeta(seasonKey, index);
      return `
        <article class="product-card">
          <a class="product-main" href="detail.html?season=${seasonKey}&item=${index}">
            <div class="thumb has-photo" style="${imageStyle(meta.image)}"></div>
            <div class="product-info">
              <h2>${name}</h2>
              <strong class="product-price">¥${meta.price}</strong>
              <div class="swatch-row">
                <div class="tag-row">${tagMarkup}</div>
                <div class="product-actions">
                  <button class="icon-action favorite js-favorite" type="button" data-season="${seasonKey}" data-item="${index}" data-product-id="${meta.id}" aria-label="收藏">${heartIcon()}</button>
                  <button class="icon-action cart js-cart" type="button" data-season="${seasonKey}" data-item="${index}" aria-label="加入购物车">${cartIcon()}</button>
                </div>
              </div>
            </div>
          </a>
        </article>
      `;
    })
    .join("");
  syncFavoriteButtons();
}

function renderDetailPage() {
  const title = document.querySelector("#detailTitle");
  if (!title) return;

  const seasonKey = getSeasonKey();
  const collection = collections[seasonKey];
  const itemIndex = getProductIndex(collection);
  const [name, tags] = collection.products[itemIndex];
  const meta = productMeta(seasonKey, itemIndex);

  document.title = name;
  document.querySelector("#backToSeason").href = `season.html?season=${seasonKey}`;
  document.querySelector("#detailSeason").textContent = `${collection.title} COLLECTION`;
  document.querySelector("#detailName").textContent = name;
  document.querySelector("#detailPrice").textContent = `¥${meta.price}`;
  document.querySelector("#detailPriceNote").textContent = "会员价 / 新品";
  const favorite = document.querySelector("#detailFavorite");
  favorite.dataset.season = seasonKey;
  favorite.dataset.item = String(itemIndex);
  favorite.dataset.productId = meta.id;
  favorite.innerHTML = heartIcon();
  document.querySelector("#detailTags").innerHTML = tags.map((tag) => `<span>${tag}</span>`).join("");
  document.querySelector("#detailCartButton")?.addEventListener("click", () => {
    const size = document.querySelector('input[name="size"]:checked').value;
    const quantity = Number(document.querySelector("#qtyValue").textContent);
    addCartItem(meta, size, quantity);
    showToast("加入成功");
  });
  title.textContent = "商品详情";
  renderDetailSlides(collection, itemIndex);
  bindQuantityControls();
  syncFavoriteButtons();
}

renderSeasonPage();
renderDetailPage();
renderHomeCarousel();
initHomeCarousel();
bindStoreActions();
updateActionCounts();

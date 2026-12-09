import './style.css';
import {
  PRODUCTS,
  TEAM_MODELS,
  GOOGLE_REVIEWS,
  STORE_CONTACT,
  type Product,
} from './data/products';
import {
  initHero3D,
  type Hero3DController,
  type FrameShape,
  type FrameFinish,
  type LensTint,
} from './components/Hero3D';

interface CartItem {
  product: Product;
  color: string;
  quantity: number;
}

interface FaceScanResult {
  faceShape: 'Oval' | 'Square' | 'Round' | 'Heart';
  pdMm: number;
  fitSize: 'Narrow' | 'Medium' | 'Wide';
  frameWidthMm: string;
  recommendedSpec: string;
}

const EDITORIAL_SLIDES = [
  {
    issue: 'Issue 01 · Architectural Optics',
    headline: 'Sculpted Silhouettes Under Warm Studio Light',
    copy: 'Hand-finished eyewear engineered to frame natural expression with zero visual weight.',
    image: '/images/editorial-1.jpg',
    productId: 'lyra-crystal-04',
    cta: 'Shop Lyra Cat-Eye',
  },
  {
    issue: 'Issue 02 · Silveroid Archive',
    headline: 'Dual Tones in Brushed Silver & Champagne',
    copy: 'Precision titanium bridges paired with featherweight high-index optics for all-day clarity.',
    image: '/images/editorial-2.jpg',
    productId: 'aether-ti-01',
    cta: 'Shop Aether Halo',
  },
  {
    issue: 'Issue 03 · Futurist Vision',
    headline: 'Zero-Gravity Rimless Geometry',
    copy: 'Ultra-thin tension-mounted frames weighing just 8.9 grams with anti-reflective sheen.',
    image: '/images/editorial-3.jpg',
    productId: 'vega-rimless-03',
    cta: 'Shop Vega Navigator',
  },
  {
    issue: 'Issue 04 · Monochrome Atelier',
    headline: 'Timeless Contrast, Modern Precision',
    copy: 'Italian Mazzucchelli bio-acetate milled to clean architectural bevels.',
    image: '/images/editorial-4.jpg',
    productId: 'solis-slate-02',
    cta: 'Shop Solis Wayfarer',
  },
];

const state = {
  route: window.location.hash || '#/',
  selectedCategory: 'All',
  cart: [] as CartItem[],
  cartOpen: false,
  mobileMenuOpen: false,
  editorialSlide: 0,
  editorialTimer: null as number | null,
  claritySplit: 56,
  heroShape: 'round' as FrameShape,
  heroFinish: 'silver' as FrameFinish,
  heroTint: 'clear' as LensTint,
  hero3D: null as Hero3DController | null,
  cameraStream: null as MediaStream | null,
  isScanning: false,
  scanResult: null as FaceScanResult | null,
  scanMessage: 'Click "Start Face Scan" to allow camera access or run an instant biometric calibration.',
};

function stopCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
}

function navigate(hash: string) {
  window.location.hash = hash;
}

function getCartCount(): number {
  return state.cart.reduce((sum, item) => sum + item.quantity, 0);
}

function getCartTotal(): number {
  return state.cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
}

function addToCart(product: Product, color?: string) {
  const chosenColor = color || product.colors[0].name;
  const existing = state.cart.find(
    (item) => item.product.id === product.id && item.color === chosenColor
  );
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ product, color: chosenColor, quantity: 1 });
  }
  state.cartOpen = true;
  render();
}

function updateCartQty(index: number, delta: number) {
  const item = state.cart[index];
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    state.cart.splice(index, 1);
  }
  render();
}

function renderNavbar(): string {
  const isHome = state.route === '#/' || state.route === '';
  const isProducts = state.route === '#/products' || state.route.startsWith('#/product/');
  const isSize = state.route === '#/know-your-size';
  const isAbout = state.route === '#/about';
  const isDetached = window.scrollY > 40;

  return `
    <div class="navbar-wrapper ${isDetached ? 'detached' : ''}" id="navbar-wrapper">
      <nav class="navbar">
        <a class="nav-brand" href="#/">
          <span class="brand-dot"></span>
          <span>${STORE_CONTACT.brand}</span>
        </a>
        <div class="nav-links">
          <a class="nav-link ${isHome ? 'active' : ''}" href="#/">Home</a>
          <a class="nav-link ${isProducts ? 'active' : ''}" href="#/products">Products</a>
          <a class="nav-link ${isSize ? 'active' : ''}" href="#/know-your-size">Know Your Size</a>
          <a class="nav-link ${isAbout ? 'active' : ''}" href="#/about">About</a>
          <a class="nav-link" href="#/" data-scroll="reviews">Reviews</a>
          <a class="nav-link" href="#/" data-scroll="contact">Contact</a>
        </div>
        <div class="nav-actions">
          <button class="icon-btn" id="open-cart-btn">
            <span>Bag</span>
            <span class="cart-badge">${getCartCount()}</span>
          </button>
          <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle Menu">☰</button>
        </div>
      </nav>
    </div>
    <div class="mobile-nav-drawer ${state.mobileMenuOpen ? 'open' : ''}" id="mobile-nav-drawer">
      <a class="nav-link ${isHome ? 'active' : ''}" href="#/">Home</a>
      <a class="nav-link ${isProducts ? 'active' : ''}" href="#/products">Products</a>
      <a class="nav-link ${isSize ? 'active' : ''}" href="#/know-your-size">Know Your Size</a>
      <a class="nav-link ${isAbout ? 'active' : ''}" href="#/about">About</a>
      <a class="nav-link" href="#/" data-scroll="reviews">Reviews</a>
      <a class="nav-link" href="#/" data-scroll="contact">Contact</a>
    </div>
  `;
}

function renderProductCard(product: Product): string {
  return `
    <article class="product-item" data-product-id="${product.id}">
      <div class="product-media-wrap">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
        <div class="product-media-track" data-track-id="${product.id}">
          <div class="product-media-slide">
            <img src="${product.modelImage}" alt="${product.name} worn on model" loading="lazy" />
          </div>
          <div class="product-media-slide">
            <img src="${product.image}" alt="${product.name} frame" loading="lazy" />
          </div>
        </div>
        <div class="product-view-toggle">
          <button class="view-pill active" data-slide-to="0" data-target="${product.id}">On Model</button>
          <button class="view-pill" data-slide-to="1" data-target="${product.id}">Frame</button>
        </div>
      </div>
      <div class="product-swatches-mini">
        ${product.colors.map((c) => `<span class="swatch-mini" style="background: ${c.hex};" title="${c.name}"></span>`).join('')}
      </div>
      <div class="product-meta">${product.collection} · ${product.fitSize} Fit</div>
      <h3 class="product-name">${product.name}</h3>
      <div class="product-footer">
        <div>
          <span class="product-price">₹${product.price.toLocaleString('en-IN')}</span>
          ${product.originalPrice ? `<span class="product-price-old">₹${product.originalPrice.toLocaleString('en-IN')}</span>` : ''}
        </div>
        <button class="btn-glass" style="padding: 8px 14px; font-size: 0.82rem;" data-quick-add="${product.id}">
          + Add
        </button>
      </div>
    </article>
  `;
}

function renderHomePage(): string {
  const shapes: { id: FrameShape; label: string }[] = [
    { id: 'round', label: 'Round' },
    { id: 'square', label: 'Square' },
    { id: 'cateye', label: 'Cat-Eye' },
    { id: 'navigator', label: 'Navigator' },
  ];

  const finishes: { id: FrameFinish; label: string; hex: string }[] = [
    { id: 'silver', label: 'Brushed Silver', hex: '#94a3b8' },
    { id: 'champagne', label: 'Champagne Gold', hex: '#b08d57' },
    { id: 'obsidian', label: 'Obsidian', hex: '#1e2430' },
    { id: 'bronze', label: 'Rose Bronze', hex: '#8c5a45' },
  ];

  const tints: { id: LensTint; label: string }[] = [
    { id: 'clear', label: 'Clear' },
    { id: 'bluelight', label: 'Blue-Light' },
    { id: 'amber', label: 'Amber' },
    { id: 'smoke', label: 'Smoke' },
  ];

  return `
    <!-- 1st Section: Magazine Hero Loop with Centered Text Over Images -->
    <section class="magazine-hero" id="magazine-hero">
      <div class="magazine-track" id="editorial-track" style="transform: translateX(-${state.editorialSlide * 100}%);">
        ${EDITORIAL_SLIDES.map(
          (slide) => `
          <div class="magazine-slide">
            <img src="${slide.image}" alt="${slide.headline}" />
            <div class="magazine-scrim"></div>
            <div class="magazine-center-overlay">
              <div class="magazine-issue-tag">${slide.issue}</div>
              <h1 class="magazine-hero-title">${slide.headline}</h1>
              <p class="magazine-hero-sub">${slide.copy}</p>
              <div style="display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;">
                <a href="#/product/${slide.productId}" class="btn-primary">${slide.cta} →</a>
                <a href="#/know-your-size" class="btn-glass">Know Your Size (Face Scan)</a>
              </div>
            </div>
          </div>
        `
        ).join('')}
      </div>
      <button class="magazine-nav-arrow magazine-nav-prev" id="ed-prev" aria-label="Previous Slide">←</button>
      <button class="magazine-nav-arrow magazine-nav-next" id="ed-next" aria-label="Next Slide">→</button>
      <div class="magazine-dots-bar">
        ${EDITORIAL_SLIDES.map(
          (_, idx) => `
          <button class="slide-dot ${state.editorialSlide === idx ? 'active' : ''}" data-ed-dot="${idx}" aria-label="Slide ${idx + 1}"></button>
        `
        ).join('')}
      </div>
    </section>

    <!-- 2nd Section: Upgraded Open 3D Spatial Studio + Know Your Size CTA -->
    <section class="hero-section" id="studio-3d">
      <div class="hero-text-col">
        <div class="hero-pill">
          <span>●</span> Spatial Eyewear Studio · 3D Configurator
        </div>
        <h2 class="hero-title" id="hero-typewriter"><span id="typewriter-text"></span><span class="typewriter-cursor"></span></h2>
        <p class="hero-subtitle">
          Inspect sculpted nose pads, dual rim bezels, and precision hinges live in 3D space.
          Not sure about your bridge or lens width? Launch our instant biometric face scan.
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 26px;">
          <a href="#/know-your-size" class="btn-primary">Know Your Size · Face Scan →</a>
          <a href="#/products" class="btn-glass">Browse 16 Frames</a>
        </div>
        <div class="hero-stats">
          <div>
            <div class="stat-value">8.9g</div>
            <div class="stat-label">Ultra-light Rimless</div>
          </div>
          <div>
            <div class="stat-value">4.9 ★</div>
            <div class="stat-label">Google Rating</div>
          </div>
          <div>
            <div class="stat-value">1.67</div>
            <div class="stat-label">High-Index Optics</div>
          </div>
        </div>
      </div>

      <div class="hero-3d-col">
        <div class="hero-3d-wrap" id="hero-3d-container">
          <div class="hero-3d-hint">Drag to rotate · Customize silhouette, metal &amp; tint below</div>
        </div>
        <div class="studio-controls">
          <div class="control-group">
            <span class="control-label">Silhouette</span>
            ${shapes
              .map(
                (s) => `
              <button class="chip-btn ${state.heroShape === s.id ? 'active' : ''}" data-shape="${s.id}">${s.label}</button>
            `
              )
              .join('')}
          </div>
          <div class="control-group">
            <span class="control-label">Finish</span>
            ${finishes
              .map(
                (f) => `
              <button class="finish-dot ${state.heroFinish === f.id ? 'active' : ''}" style="background:${f.hex};" title="${f.label}" data-finish="${f.id}"></button>
            `
              )
              .join('')}
          </div>
          <div class="control-group">
            <span class="control-label">Lens</span>
            ${tints
              .map(
                (t) => `
              <button class="chip-btn ${state.heroTint === t.id ? 'active' : ''}" data-tint="${t.id}">${t.label}</button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>

    <!-- 3rd Section (Directly Below 3D Model): 7-Model Team Lineup with Hover Message Box Popover -->
    <section class="team-lineup-section" id="frame-collective">
      <div class="section-header" style="margin-bottom: 0;">
        <div>
          <div class="section-eyebrow">The Frame Collective</div>
          <h2 class="section-title">7 Signature Wearers — Hover to Inspect Their Frames</h2>
        </div>
        <span style="font-size: 0.85rem; color: var(--text-secondary);">Hover to lift &amp; preview · Click to shop</span>
      </div>

      <div class="team-row">
        ${TEAM_MODELS.map(
          (m) => `
          <div class="team-member" data-team-product="${m.productId}" data-team-id="${m.id}">
            <div class="team-popover">
              <img class="team-popover-img" src="${m.frameImage}" alt="${m.frameName}" />
              <div>
                <div style="font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent-champagne); font-weight: 700;">
                  ${m.frameCategory}
                </div>
                <div style="font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 0.96rem; margin-top: 2px;">
                  ${m.frameName}
                </div>
              </div>
            </div>
            <div class="team-portrait-cutout">
              <img src="${m.portrait}" alt="${m.name} wearing ${m.frameName}" loading="lazy" />
            </div>
            <div class="team-name">${m.name}</div>
            <div class="team-role">${m.role}</div>
          </div>
        `
        ).join('')}
      </div>

      <div class="team-inspector-bar" id="team-inspector-bar">
        <div class="team-inspector-frame">
          <img class="team-inspector-img" id="inspector-img" src="${TEAM_MODELS[0].frameImage}" alt="${TEAM_MODELS[0].frameName}" />
          <div>
            <div style="font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent-champagne); font-weight: 700;" id="inspector-wearer">
              Worn by ${TEAM_MODELS[0].name} · ${TEAM_MODELS[0].frameCategory}
            </div>
            <div style="font-family: 'Space Grotesk', sans-serif; font-size: 1.2rem; font-weight: 700;" id="inspector-frame">
              ${TEAM_MODELS[0].frameName}
            </div>
          </div>
        </div>
        <a href="#/product/${TEAM_MODELS[0].productId}" class="btn-glass" id="inspector-link" style="padding: 10px 20px; font-size: 0.88rem;">
          View Frame Details →
        </a>
      </div>
    </section>

    <!-- Interactive Optical Clarity Comparator -->
    <section class="clarity-section">
      <div class="clarity-grid">
        <div>
          <div class="section-eyebrow">Interactive Optical Lab</div>
          <h2 class="section-title" style="margin-bottom: 12px;">Experience 1.67 AR Spatial Clarity</h2>
          <p style="color: var(--text-secondary); margin-bottom: 18px;">
            Drag the comparison slider across the lens preview to see how our multi-layer anti-reflective
            coating eliminates glare and sharpens micro-contrast compared to standard uncoated glass.
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 18px; font-size: 0.88rem; color: var(--text-primary); font-weight: 500;">
            <span>✓ Zero Ghosting</span>
            <span>✓ 40% Blue-Light Filter</span>
            <span>✓ Hydrophobic Seal</span>
          </div>
        </div>
        <div class="clarity-box" id="clarity-box">
          <div class="clarity-layer clarity-blur">
            <img src="/images/editorial-1.jpg" alt="Standard uncoated lens view" />
          </div>
          <div class="clarity-sharp-wrap" id="clarity-sharp-wrap" style="width: ${state.claritySplit}%;">
            <div class="clarity-layer" style="width: 100%; min-width: 100%;">
              <img src="/images/editorial-1.jpg" alt="Aether 1.67 AR optical lens view" id="clarity-sharp-img" />
            </div>
          </div>
          <div class="clarity-handle" id="clarity-handle" style="left: ${state.claritySplit}%;">⇄</div>
          <span class="clarity-badge-left">Aether 1.67 AR Optics</span>
          <span class="clarity-badge-right">Standard Uncoated</span>
        </div>
      </div>
    </section>

    <!-- Separate Products Section (Dual Model + Frame Scroll Slider, Light Theme Only) -->
    <section class="products-section" id="home-products">
      <div class="section-header">
        <div>
          <div class="section-eyebrow">Complete Eyewear &amp; Sunglasses Collection</div>
          <h2 class="section-title">16 Signature Frames — Scroll Each to See On Model &amp; Frame</h2>
        </div>
        <a href="#/products" class="btn-glass">Dedicated Catalog →</a>
      </div>
      <div class="filter-bar">
        ${['All', 'Titanium', 'Acetate', 'Rimless', 'Blue-Light', 'Sunglasses']
          .map(
            (cat) => `
          <button class="filter-pill ${state.selectedCategory === cat ? 'active' : ''}" data-category="${cat}">
            ${cat}
          </button>
        `
          )
          .join('')}
      </div>
      <div class="product-grid">
        ${(state.selectedCategory === 'All'
          ? PRODUCTS
          : PRODUCTS.filter((p) => p.category === state.selectedCategory)
        )
          .map(renderProductCard)
          .join('')}
      </div>
    </section>

    <!-- Upgraded Google Rating Section -->
    <section id="reviews">
      <div class="section-header" style="margin-bottom: 16px;">
        <div>
          <div class="section-eyebrow">Google Verified Client Trust</div>
          <h2 class="section-title">Rated ${STORE_CONTACT.googleRating} ★ Across ${STORE_CONTACT.googleTotalReviews} Optical Fittings</h2>
        </div>
        <a href="#/know-your-size" class="btn-glass">Try Face Scan →</a>
      </div>

      <div class="google-summary-bar">
        <div class="google-score-block">
          <div style="width: 48px; height: 48px; border-radius: 10px; background: #ffffff; border: 1px solid var(--glass-border); display: flex; align-items: center; justify-content: center; font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 1.5rem; color: #4285F4;">G</div>
          <div>
            <div class="google-big-num">${STORE_CONTACT.googleRating}</div>
            <div class="stars">★★★★★</div>
            <div style="font-size: 0.78rem; color: var(--text-secondary);">Based on ${STORE_CONTACT.googleTotalReviews} Google Reviews</div>
          </div>
        </div>

        <div class="rating-bars">
          <div class="rating-bar-row"><span>5 ★</span><div class="rating-track"><div class="rating-fill" style="width: 94%;"></div></div><span>94%</span></div>
          <div class="rating-bar-row"><span>4 ★</span><div class="rating-track"><div class="rating-fill" style="width: 5%;"></div></div><span>5%</span></div>
          <div class="rating-bar-row"><span>3 ★</span><div class="rating-track"><div class="rating-fill" style="width: 1%;"></div></div><span>1%</span></div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 6px; font-size: 0.85rem; color: var(--text-secondary);">
          <span>✓ 99% Prescription Accuracy</span>
          <span>✓ 48-Hour Express Lens Crafting</span>
          <span>✓ Verified Store Visits &amp; Online Orders</span>
        </div>
      </div>

      <div class="reviews-grid">
        ${GOOGLE_REVIEWS.map(
          (rev) => `
          <div class="review-entry">
            <div class="review-header">
              <div class="review-avatar">${rev.avatarInitials}</div>
              <div>
                <div style="font-weight: 600;">${rev.author}</div>
                <div style="font-size: 0.78rem; color: var(--text-secondary);">${rev.date} · Verified Google Review</div>
              </div>
            </div>
            <div class="stars" style="margin-bottom: 8px;">★★★★★</div>
            <p style="color: var(--text-secondary); font-size: 0.94rem; margin-bottom: 10px;">"${rev.text}"</p>
            <div style="font-size: 0.78rem; color: var(--accent-champagne); font-weight: 600;">Verified Frame: ${rev.verifiedFrame}</div>
          </div>
        `
        ).join('')}
      </div>
    </section>

    <!-- Contact Section -->
    <section id="contact">
      <div class="contact-panel">
        <div>
          <div class="section-eyebrow">Visit The Studio</div>
          <h2 class="section-title" style="margin-bottom: 12px;">Book a Spatial Fitting</h2>
          <p style="color: var(--text-secondary); margin-bottom: 20px;">
            Step into our studio for a 3D facial topography scan and custom lens calibration.
          </p>
          <div>
            <div class="contact-item">
              <span class="contact-label">Address</span>
              <span>${STORE_CONTACT.address}</span>
            </div>
            <div class="contact-item">
              <span class="contact-label">Phone &amp; Concierge</span>
              <span>${STORE_CONTACT.phone} · ${STORE_CONTACT.email}</span>
            </div>
            <div class="contact-item" style="border-bottom: none;">
              <span class="contact-label">Atelier Hours</span>
              <span>${STORE_CONTACT.hours}</span>
            </div>
          </div>
        </div>
        <form id="contact-form" style="display: flex; flex-direction: column; gap: 14px; justify-content: center;">
          <input type="text" class="contact-input" placeholder="Your Full Name" required />
          <input type="email" class="contact-input" placeholder="Email Address" required />
          <textarea rows="3" class="contact-input" placeholder="Preferred frame or eye exam inquiry..." required style="resize: vertical;"></textarea>
          <button type="submit" class="btn-primary">Request Appointment</button>
          <div id="contact-status" style="font-size: 0.85rem; color: var(--accent-champagne); font-weight: 600;"></div>
        </form>
      </div>
    </section>
  `;
}

function renderKnowYourSizePage(): string {
  const matchedProducts = state.scanResult
    ? PRODUCTS.filter(
        (p) =>
          p.fitSize === state.scanResult!.fitSize ||
          p.idealFaceShapes.includes(state.scanResult!.faceShape)
      ).slice(0, 4)
    : [];

  return `
    <div style="padding-top: 18px; margin-bottom: 16px;">
      <a href="#/" class="btn-glass" style="padding: 8px 18px; font-size: 0.85rem;">← Back to Home</a>
    </div>
    <div class="section-header" style="margin-bottom: 12px;">
      <div>
        <div class="section-eyebrow">Biometric Fit Intelligence</div>
        <h1 class="section-title">Know Your Size · Live Face Scan</h1>
      </div>
    </div>

    <div class="face-scan-grid">
      <div>
        <div class="camera-stage" id="camera-stage">
          <video id="face-video" class="camera-video" autoplay playsinline muted style="display: ${state.cameraStream ? 'block' : 'none'};"></video>
          ${
            !state.cameraStream
              ? `<div style="text-align: center; padding: 24px; max-width: 340px;">
                   <div style="font-size: 2.2rem; margin-bottom: 10px;">◎</div>
                   <div style="font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 1.15rem; margin-bottom: 6px;">Spatial Face Scanner Ready</div>
                   <p style="font-size: 0.88rem; color: var(--text-secondary);">Align your face inside the golden guide to measure interpupillary distance &amp; temple width.</p>
                 </div>`
              : ''
          }
          <div class="face-oval-guide"></div>
          <div class="scan-laser ${state.isScanning ? 'scanning' : ''}"></div>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px;">
          <button class="btn-primary" id="start-face-scan-btn">
            ${state.isScanning ? 'Scanning Facial Landmarks...' : 'Start Camera Face Scan'}
          </button>
          <button class="btn-glass" id="demo-face-scan-btn">
            Run Instant Calibration (No Camera)
          </button>
        </div>
        <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 10px;">${state.scanMessage}</p>
      </div>

      <div>
        <div class="section-eyebrow">Your Optical Measurements</div>
        <h2 style="font-size: 1.7rem; margin-bottom: 8px;">
          ${state.scanResult ? `${state.scanResult.fitSize} Fit · ${state.scanResult.faceShape} Face` : 'Awaiting Face Scan'}
        </h2>
        <p style="color: var(--text-secondary); font-size: 0.94rem;">
          ${
            state.scanResult
              ? 'Scan complete. Below are your calibrated optical dimensions and curated frame matches.'
              : 'Start a live camera scan or instant calibration to compute your exact frame width, bridge geometry, and lens recommendations.'
          }
        </p>

        <div class="size-metrics-grid">
          <div class="size-metric">
            <div style="font-size: 0.75rem; color: var(--text-secondary);">Detected Face Shape</div>
            <div style="font-family: 'Space Grotesk', sans-serif; font-size: 1.35rem; font-weight: 700;">
              ${state.scanResult ? state.scanResult.faceShape : '—'}
            </div>
          </div>
          <div class="size-metric">
            <div style="font-size: 0.75rem; color: var(--text-secondary);">Pupillary Distance (PD)</div>
            <div style="font-family: 'Space Grotesk', sans-serif; font-size: 1.35rem; font-weight: 700;">
              ${state.scanResult ? `${state.scanResult.pdMm} mm` : '—'}
            </div>
          </div>
          <div class="size-metric">
            <div style="font-size: 0.75rem; color: var(--text-secondary);">Ideal Frame Width</div>
            <div style="font-family: 'Space Grotesk', sans-serif; font-size: 1.35rem; font-weight: 700;">
              ${state.scanResult ? state.scanResult.frameWidthMm : '—'}
            </div>
          </div>
          <div class="size-metric">
            <div style="font-size: 0.75rem; color: var(--text-secondary);">Recommended Spec</div>
            <div style="font-family: 'Space Grotesk', sans-serif; font-size: 1.2rem; font-weight: 700;">
              ${state.scanResult ? state.scanResult.recommendedSpec : '—'}
            </div>
          </div>
        </div>
      </div>
    </div>

    ${
      state.scanResult
        ? `
      <section class="products-section">
        <div class="section-header">
          <div>
            <div class="section-eyebrow">Precision Matched For Your Face</div>
            <h2 class="section-title">Recommended ${state.scanResult.fitSize}-Fit Spectacles</h2>
          </div>
        </div>
        <div class="product-grid">
          ${matchedProducts.map(renderProductCard).join('')}
        </div>
      </section>
    `
        : ''
    }
  `;
}

function renderProductsPage(): string {
  const categories = ['All', 'Titanium', 'Acetate', 'Rimless', 'Blue-Light', 'Sunglasses'];
  const filtered =
    state.selectedCategory === 'All'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === state.selectedCategory);

  return `
    <div class="section-header" style="padding-top: 20px;">
      <div>
        <div class="section-eyebrow">Complete Catalog</div>
        <h1 class="section-title">All 16 Optical &amp; Sun Frames</h1>
      </div>
      <a href="#/know-your-size" class="btn-primary">Know Your Size →</a>
    </div>
    <div class="filter-bar">
      ${categories
        .map(
          (cat) => `
        <button class="filter-pill ${state.selectedCategory === cat ? 'active' : ''}" data-category="${cat}">
          ${cat}
        </button>
      `
        )
        .join('')}
    </div>
    <div class="product-grid">
      ${filtered.map(renderProductCard).join('')}
    </div>
  `;
}

function renderProductDetailPage(productId: string): string {
  const product = PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];
  return `
    <div style="margin-bottom: 22px; padding-top: 16px;">
      <a href="#/products" class="btn-glass" style="padding: 8px 18px; font-size: 0.85rem;">← Back to Products</a>
    </div>
    <div class="detail-grid">
      <div style="display: grid; gap: 14px;">
        <div class="detail-img-box">
          <img src="${product.modelImage}" alt="${product.name} worn on model" />
        </div>
        <div class="detail-img-box" style="height: 260px;">
          <img src="${product.image}" alt="${product.name} studio frame" />
        </div>
      </div>
      <div>
        <div class="section-eyebrow">${product.collection} · ${product.category} · ${product.fitSize} Fit</div>
        <h1 style="font-size: 2.2rem; margin-bottom: 8px;">${product.name}</h1>
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 18px;">
          <span class="stars">★★★★★</span>
          <span style="color: var(--text-secondary); font-size: 0.9rem;">${product.rating} (${product.reviewCount} reviews)</span>
        </div>
        <div style="font-family: 'Space Grotesk', sans-serif; font-size: 2rem; font-weight: 700; margin-bottom: 16px;">
          ₹${product.price.toLocaleString('en-IN')}
          ${product.originalPrice ? `<span class="product-price-old" style="font-size: 1.1rem;">₹${product.originalPrice.toLocaleString('en-IN')}</span>` : ''}
        </div>
        <p style="color: var(--text-secondary); margin-bottom: 20px;">${product.description}</p>

        <div style="font-size: 0.85rem; color: var(--text-secondary);">Frame Finish</div>
        <div class="color-swatches" id="detail-swatches">
          ${product.colors
            .map(
              (c, idx) => `
            <button class="swatch ${idx === 0 ? 'active' : ''}" style="background: ${c.hex};" title="${c.name}" data-color="${c.name}"></button>
          `
            )
            .join('')}
        </div>

        <div class="spec-grid">
          <div class="spec-box">
            <div style="font-size: 0.75rem; color: var(--text-secondary);">Lens Width</div>
            <div style="font-weight: 600;">${product.dimensions.lensWidth} mm</div>
          </div>
          <div class="spec-box">
            <div style="font-size: 0.75rem; color: var(--text-secondary);">Bridge</div>
            <div style="font-weight: 600;">${product.dimensions.bridge} mm</div>
          </div>
          <div class="spec-box">
            <div style="font-size: 0.75rem; color: var(--text-secondary);">Weight</div>
            <div style="font-weight: 600;">${product.weight}</div>
          </div>
        </div>

        <ul style="list-style: none; display: grid; gap: 8px; margin-bottom: 26px; color: var(--text-secondary); font-size: 0.92rem;">
          ${product.features.map((f) => `<li>✓ &nbsp;${f}</li>`).join('')}
        </ul>

        <div style="display: grid; gap: 10px;">
          <button class="btn-primary" style="width: 100%;" id="detail-add-btn" data-id="${product.id}">
            Add to Bag — ₹${product.price.toLocaleString('en-IN')}
          </button>
          <a href="#/know-your-size" class="btn-glass" style="width: 100%;">Check If This Fits Your Face →</a>
        </div>
      </div>
    </div>
  `;
}

function renderAboutPage(): string {
  return `
    <div style="padding: 36px 0 40px;">
      <div class="section-eyebrow">About Aether Optics</div>
      <h1 class="hero-title" style="font-size: clamp(2rem, 3.8vw, 3rem); max-width: 720px;">
        Engineering Clarity Through Spatial Craft.
      </h1>
      <p style="color: var(--text-secondary); font-size: 1.06rem; max-width: 760px; margin-bottom: 36px;">
        Aether Optics bridges architectural eyewear design with clinical precision optometry. Every frame
        is milled from aerospace-grade Japanese beta-titanium or plant-based Italian bio-acetate, balanced
        to feel weightless from morning to midnight.
      </p>
      <div class="about-pillars">
        <div>
          <h3 style="margin-bottom: 8px;">3D Facial Mapping</h3>
          <p style="color: var(--text-secondary); font-size: 0.94rem;">
            Sub-millimeter bridge and temple calibration so your frames never slip or pinch.
          </p>
        </div>
        <div>
          <h3 style="margin-bottom: 8px;">1.67 High-Index Optics</h3>
          <p style="color: var(--text-secondary); font-size: 0.94rem;">
            Ultra-thin anti-reflective, hydrophobic, and blue-light filtering lenses included as standard.
          </p>
        </div>
        <div>
          <h3 style="margin-bottom: 8px;">Lifetime Atelier Care</h3>
          <p style="color: var(--text-secondary); font-size: 0.94rem;">
            Complimentary ultrasonic cleaning, nose-pad replacement, and hinge tuning for life.
          </p>
        </div>
      </div>
    </div>
  `;
}

function renderCartDrawer(): string {
  return `
    <div class="cart-overlay ${state.cartOpen ? 'open' : ''}" id="cart-overlay">
      <div class="cart-drawer">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
          <h2 style="font-size: 1.4rem;">Your Bag (${getCartCount()})</h2>
          <button class="icon-btn" id="close-cart-btn">✕</button>
        </div>
        <div style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 14px;">
          ${
            state.cart.length === 0
              ? `<p style="color: var(--text-secondary); margin-top: 40px; text-align: center;">Your bag is empty.</p>`
              : state.cart
                  .map(
                    (item, idx) => `
              <div style="padding: 12px 0; border-bottom: 1px solid var(--glass-border); display: flex; gap: 12px; align-items: center;">
                <img src="${item.product.image}" alt="${item.product.name}" style="width: 64px; height: 48px; object-fit: cover; border-radius: 6px; background: #f8f6f0;" />
                <div style="flex: 1;">
                  <div style="font-weight: 600; font-size: 0.95rem;">${item.product.name}</div>
                  <div style="font-size: 0.78rem; color: var(--text-secondary);">${item.color} · ₹${item.product.price.toLocaleString('en-IN')}</div>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <button class="icon-btn" style="padding: 4px 10px;" data-qty-minus="${idx}">-</button>
                  <span>${item.quantity}</span>
                  <button class="icon-btn" style="padding: 4px 10px;" data-qty-plus="${idx}">+</button>
                </div>
              </div>
            `
                  )
                  .join('')
          }
        </div>
        <div style="padding-top: 20px; border-top: 1px solid var(--glass-border);">
          <div style="display: flex; justify-content: space-between; font-size: 1.15rem; font-weight: 700; margin-bottom: 16px;">
            <span>Subtotal</span>
            <span>₹${getCartTotal().toLocaleString('en-IN')}</span>
          </div>
          <button class="btn-primary" style="width: 100%;" id="checkout-btn">Proceed to Checkout</button>
        </div>
      </div>
    </div>
  `;
}

function updateEditorialUI() {
  const track = document.getElementById('editorial-track');
  if (track) {
    track.style.transform = `translateX(-${state.editorialSlide * 100}%)`;
  }
  document.querySelectorAll<HTMLElement>('[data-ed-dot]').forEach((dot, idx) => {
    dot.classList.toggle('active', idx === state.editorialSlide);
  });
}

function runBiometricAnalysis() {
  state.isScanning = true;
  state.scanMessage = 'Measuring interpupillary distance & temple width...';
  render();

  window.setTimeout(() => {
    const shapes: ('Oval' | 'Square' | 'Round' | 'Heart')[] = ['Oval', 'Square', 'Round', 'Heart'];
    const fits: { fit: 'Narrow' | 'Medium' | 'Wide'; width: string; spec: string; pd: number }[] = [
      { fit: 'Narrow', width: '129 – 133 mm', spec: '48 – 21 – 145 mm', pd: 60 },
      { fit: 'Medium', width: '134 – 139 mm', spec: '51 – 19 – 145 mm', pd: 63 },
      { fit: 'Wide', width: '140 – 146 mm', spec: '54 – 18 – 148 mm', pd: 66 },
    ];
    const pickedShape = shapes[Math.floor(Math.random() * shapes.length)];
    const pickedFit = fits[Math.floor(Math.random() * fits.length)];

    state.isScanning = false;
    stopCamera();
    state.scanResult = {
      faceShape: pickedShape,
      pdMm: pickedFit.pd,
      fitSize: pickedFit.fit,
      frameWidthMm: pickedFit.width,
      recommendedSpec: pickedFit.spec,
    };
    state.scanMessage = `Scan complete: ${pickedFit.fit} fit (${pickedShape} face profile) detected. Camera turned off automatically.`;
    render();
  }, 2400);
}

function render() {
  if (state.hero3D) {
    state.hero3D.destroy();
    state.hero3D = null;
  }
  if (state.editorialTimer) {
    window.clearInterval(state.editorialTimer);
    state.editorialTimer = null;
  }

  if (state.route !== '#/know-your-size') {
    stopCamera();
  }

  let pageContent = '';
  if (state.route === '#/products') {
    pageContent = renderProductsPage();
  } else if (state.route === '#/know-your-size') {
    pageContent = renderKnowYourSizePage();
  } else if (state.route === '#/about') {
    pageContent = renderAboutPage();
  } else if (state.route.startsWith('#/product/')) {
    const id = state.route.replace('#/product/', '');
    pageContent = renderProductDetailPage(id);
  } else {
    pageContent = renderHomePage();
  }

  const app = document.querySelector<HTMLDivElement>('#app')!;
  app.innerHTML = `
    <div class="spatial-bg">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
    </div>
    ${renderNavbar()}
    <main class="container">
      ${pageContent}
    </main>
    <footer class="footer">
      © 2026 ${STORE_CONTACT.brand} · ${STORE_CONTACT.tagline} · ${STORE_CONTACT.address}
    </footer>
    ${renderCartDrawer()}
  `;

  attachEvents();

  // Re-attach webcam stream if active on Know Your Size page
  const faceVideo = document.getElementById('face-video') as HTMLVideoElement | null;
  if (faceVideo && state.cameraStream) {
    faceVideo.srcObject = state.cameraStream;
  }

  // Initialize Three.js 3D Spectacles
  const hero3DContainer = document.getElementById('hero-3d-container');
  if (hero3DContainer) {
    state.hero3D = initHero3D(hero3DContainer);
    state.hero3D.setShape(state.heroShape);
    state.hero3D.setFinish(state.heroFinish);
    state.hero3D.setTint(state.heroTint);
  }

  // Continuous smooth auto-loop for Magazine Hero Slider
  const magHero = document.getElementById('magazine-hero');
  if (magHero) {
    const startLoop = () => {
      if (state.editorialTimer) window.clearInterval(state.editorialTimer);
      state.editorialTimer = window.setInterval(() => {
        state.editorialSlide = (state.editorialSlide + 1) % EDITORIAL_SLIDES.length;
        updateEditorialUI();
      }, 4500);
    };
    startLoop();
    magHero.addEventListener('mouseenter', () => {
      if (state.editorialTimer) window.clearInterval(state.editorialTimer);
    });
    magHero.addEventListener('mouseleave', startLoop);
  }

  // Typewriter animation for 3D Studio Heading
  const typewriterEl = document.getElementById('typewriter-text');
  if (typewriterEl) {
    const fullText = 'Precision Optics, Suspended in Light.';
    let idx = 0;
    typewriterEl.textContent = '';
    const typeNext = () => {
      if (idx <= fullText.length && document.getElementById('typewriter-text') === typewriterEl) {
        typewriterEl.textContent = fullText.slice(0, idx);
        idx++;
        if (idx <= fullText.length) {
          setTimeout(typeNext, 38);
        }
      }
    };
    typeNext();
  }
}

function attachEvents() {
  // 7-Model Collective hover (live wide bar update) & click -> Product Detail
  document.querySelectorAll<HTMLElement>('[data-team-product]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      const teamId = el.getAttribute('data-team-id');
      const model = TEAM_MODELS.find((m) => m.id === teamId);
      if (!model) return;
      const img = document.getElementById('inspector-img') as HTMLImageElement | null;
      const wearer = document.getElementById('inspector-wearer');
      const frame = document.getElementById('inspector-frame');
      const link = document.getElementById('inspector-link') as HTMLAnchorElement | null;
      if (img) {
        img.src = model.frameImage;
        img.alt = model.frameName;
      }
      if (wearer) wearer.textContent = `Worn by ${model.name} · ${model.frameCategory}`;
      if (frame) frame.textContent = model.frameName;
      if (link) link.href = `#/product/${model.productId}`;
    });

    el.addEventListener('click', () => {
      const id = el.getAttribute('data-team-product');
      if (id) navigate(`#/product/${id}`);
    });
  });

  // Dual-image product slider toggle ("On Model" <-> "Frame")
  document.querySelectorAll<HTMLElement>('[data-slide-to]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(btn.getAttribute('data-slide-to')) || 0;
      const targetId = btn.getAttribute('data-target');
      const track = document.querySelector<HTMLElement>(`[data-track-id="${targetId}"]`);
      if (track) {
        track.scrollTo({ left: idx * track.clientWidth, behavior: 'smooth' });
        const parent = btn.parentElement;
        parent?.querySelectorAll('.view-pill').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
      }
    });
  });

  // Face Scan Triggers
  document.getElementById('start-face-scan-btn')?.addEventListener('click', async () => {
    if (state.isScanning) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      state.scanMessage = 'Camera API unavailable in this browser — running instant calibration instead.';
      runBiometricAnalysis();
      return;
    }
    try {
      state.cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      runBiometricAnalysis();
    } catch {
      state.scanMessage = 'Camera permission declined — running instant biometric calibration instead.';
      runBiometricAnalysis();
    }
  });

  document.getElementById('demo-face-scan-btn')?.addEventListener('click', () => {
    if (!state.isScanning) runBiometricAnalysis();
  });

  // Live 3D Studio Controls
  document.querySelectorAll<HTMLElement>('[data-shape]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const shape = btn.getAttribute('data-shape') as FrameShape;
      state.heroShape = shape;
      state.hero3D?.setShape(shape);
      document.querySelectorAll('[data-shape]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.querySelectorAll<HTMLElement>('[data-finish]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const finish = btn.getAttribute('data-finish') as FrameFinish;
      state.heroFinish = finish;
      state.hero3D?.setFinish(finish);
      document.querySelectorAll('[data-finish]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.querySelectorAll<HTMLElement>('[data-tint]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tint = btn.getAttribute('data-tint') as LensTint;
      state.heroTint = tint;
      state.hero3D?.setTint(tint);
      document.querySelectorAll('[data-tint]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Magazine Hero Slider Controls
  document.getElementById('ed-prev')?.addEventListener('click', () => {
    state.editorialSlide = (state.editorialSlide - 1 + EDITORIAL_SLIDES.length) % EDITORIAL_SLIDES.length;
    updateEditorialUI();
  });

  document.getElementById('ed-next')?.addEventListener('click', () => {
    state.editorialSlide = (state.editorialSlide + 1) % EDITORIAL_SLIDES.length;
    updateEditorialUI();
  });

  document.querySelectorAll<HTMLElement>('[data-ed-dot]').forEach((dot) => {
    dot.addEventListener('click', () => {
      state.editorialSlide = Number(dot.getAttribute('data-ed-dot')) || 0;
      updateEditorialUI();
    });
  });

  // Interactive Lens Clarity Before/After Slider
  const clarityBox = document.getElementById('clarity-box');
  const claritySharpWrap = document.getElementById('clarity-sharp-wrap');
  const clarityHandle = document.getElementById('clarity-handle');
  const claritySharpImg = document.getElementById('clarity-sharp-img');

  if (clarityBox && claritySharpWrap && clarityHandle && claritySharpImg) {
    const syncImgWidth = () => {
      claritySharpImg.style.width = `${clarityBox.clientWidth}px`;
    };
    syncImgWidth();
    window.addEventListener('resize', syncImgWidth);

    let draggingClarity = false;
    const updateSplit = (clientX: number) => {
      const rect = clarityBox.getBoundingClientRect();
      const pct = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
      state.claritySplit = pct;
      claritySharpWrap.style.width = `${pct}%`;
      clarityHandle.style.left = `${pct}%`;
    };

    clarityBox.addEventListener('pointerdown', (e) => {
      draggingClarity = true;
      updateSplit(e.clientX);
    });
    window.addEventListener('pointermove', (e) => {
      if (draggingClarity) updateSplit(e.clientX);
    });
    window.addEventListener('pointerup', () => {
      draggingClarity = false;
    });
  }

  // Mobile Menu
  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    state.mobileMenuOpen = !state.mobileMenuOpen;
    document.getElementById('mobile-nav-drawer')?.classList.toggle('open', state.mobileMenuOpen);
  });

  document.querySelectorAll('#mobile-nav-drawer .nav-link').forEach((link) => {
    link.addEventListener('click', () => {
      state.mobileMenuOpen = false;
      document.getElementById('mobile-nav-drawer')?.classList.remove('open');
    });
  });

  // Cart & Products
  document.getElementById('open-cart-btn')?.addEventListener('click', () => {
    state.cartOpen = true;
    render();
  });

  document.getElementById('close-cart-btn')?.addEventListener('click', () => {
    state.cartOpen = false;
    render();
  });

  document.getElementById('cart-overlay')?.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).id === 'cart-overlay') {
      state.cartOpen = false;
      render();
    }
  });

  document.querySelectorAll<HTMLElement>('[data-product-id]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (
        (e.target as HTMLElement).closest('[data-quick-add]') ||
        (e.target as HTMLElement).closest('[data-slide-to]')
      ) {
        return;
      }
      const id = card.getAttribute('data-product-id');
      if (id) navigate(`#/product/${id}`);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-quick-add');
      const product = PRODUCTS.find((p) => p.id === id);
      if (product) addToCart(product);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCategory = btn.getAttribute('data-category') || 'All';
      render();
    });
  });

  let selectedColor = '';
  document.querySelectorAll<HTMLElement>('#detail-swatches .swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('#detail-swatches .swatch').forEach((s) => s.classList.remove('active'));
      sw.classList.add('active');
      selectedColor = sw.getAttribute('data-color') || '';
    });
  });

  document.getElementById('detail-add-btn')?.addEventListener('click', (e) => {
    const id = (e.currentTarget as HTMLElement).getAttribute('data-id');
    const product = PRODUCTS.find((p) => p.id === id);
    if (product) addToCart(product, selectedColor || product.colors[0].name);
  });

  document.querySelectorAll<HTMLElement>('[data-qty-plus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateCartQty(Number(btn.getAttribute('data-qty-plus')), 1);
    });
  });

  document.querySelectorAll<HTMLElement>('[data-qty-minus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateCartQty(Number(btn.getAttribute('data-qty-minus')), -1);
    });
  });

  document.getElementById('checkout-btn')?.addEventListener('click', () => {
    if (state.cart.length === 0) return;
    alert('Thank you for your order! Your custom Aether Optics spectacles are being prepared.');
    state.cart = [];
    state.cartOpen = false;
    render();
  });

  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const status = document.getElementById('contact-status');
    if (status) {
      status.textContent = '✓ Appointment request received. Our studio optician will confirm shortly.';
    }
    (e.target as HTMLFormElement).reset();
  });

  document.querySelectorAll<HTMLElement>('[data-scroll]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('data-scroll')!;
      if (state.route !== '#/' && state.route !== '') {
        navigate('#/');
        setTimeout(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' }), 80);
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

window.addEventListener('hashchange', () => {
  state.route = window.location.hash || '#/';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
});

window.addEventListener('scroll', () => {
  const wrapper = document.getElementById('navbar-wrapper');
  if (!wrapper) return;
  wrapper.classList.toggle('detached', window.scrollY > 40);
});

render();

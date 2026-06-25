// SmartElectro B2B Marketplace Platform - Central Application & Router
import { CATEGORIES, SUPPLIERS, PRODUCTS, INITIAL_RFQS, INITIAL_ORDERS, ANALYTICS_DATA } from './mockData.js';

// State Management
const STATE = {
  categories: [],
  suppliers: [],
  products: [],
  rfqs: [],
  orders: [],
  cart: [],
  currentRole: 'buyer', // buyer, supplier, admin
  currentTheme: 'dark',
  currentView: 'home', // home, category, product, supplier, rfq, cart, admin, supplier-panel
  viewParams: null,
  activeAdminTab: 'analytics', // analytics, products, orders, bulk-import
  activeSupplierTab: 'leads' // catalog, leads, fulfillment
};

// Initialize State
function initStore() {
  STATE.categories = CATEGORIES;
  
  const savedSuppliers = localStorage.getItem('se_suppliers');
  STATE.suppliers = savedSuppliers ? JSON.parse(savedSuppliers) : SUPPLIERS;
  
  const savedProducts = localStorage.getItem('se_products');
  STATE.products = savedProducts ? JSON.parse(savedProducts) : PRODUCTS;
  
  const savedRfqs = localStorage.getItem('se_rfqs');
  STATE.rfqs = savedRfqs ? JSON.parse(savedRfqs) : INITIAL_RFQS;
  
  const savedOrders = localStorage.getItem('se_orders');
  STATE.orders = savedOrders ? JSON.parse(savedOrders) : INITIAL_ORDERS;
  
  const savedCart = localStorage.getItem('se_cart');
  STATE.cart = savedCart ? JSON.parse(savedCart) : [];
  
  const savedTheme = localStorage.getItem('se_theme');
  if (savedTheme) {
    STATE.currentTheme = savedTheme;
    document.documentElement.setAttribute('data-theme', savedTheme);
    const themeBtn = document.getElementById('btn-theme-toggle');
    if (themeBtn) themeBtn.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
  }

  updateCartCount();
}

function saveStore() {
  localStorage.setItem('se_suppliers', JSON.stringify(STATE.suppliers));
  localStorage.setItem('se_products', JSON.stringify(STATE.products));
  localStorage.setItem('se_rfqs', JSON.stringify(STATE.rfqs));
  localStorage.setItem('se_orders', JSON.stringify(STATE.orders));
  localStorage.setItem('se_cart', JSON.stringify(STATE.cart));
}

// Toast Notifications
function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast-notification');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('active');
  setTimeout(() => {
    toast.classList.remove('active');
  }, duration);
}

// Cart Helpers
function addToCart(productId, qty) {
  const product = STATE.products.find(p => p.id === productId);
  if (!product) return;

  const cartItemIndex = STATE.cart.findIndex(item => item.productId === productId);
  
  if (cartItemIndex > -1) {
    STATE.cart[cartItemIndex].quantity += qty;
  } else {
    STATE.cart.push({ productId, quantity: qty });
  }

  saveStore();
  updateCartCount();
  showToast(`Added ${qty} units of "${product.name}" to cart.`);
}

function updateCartCount() {
  const cartBadge = document.getElementById('cart-badge-count');
  if (!cartBadge) return;
  const totalItems = STATE.cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadge.textContent = totalItems;
}

// Router & View Rendering
function navigateTo(view, params = null) {
  STATE.currentView = view;
  STATE.viewParams = params;
  
  // Highlight active link in header
  const mkLink = document.getElementById('btn-link-marketplace');
  const rfqLink = document.getElementById('btn-link-rfq');
  
  if (mkLink && rfqLink) {
    mkLink.classList.remove('active');
    rfqLink.classList.remove('active');
    
    if (view === 'home' || view === 'category' || view === 'product' || view === 'supplier') {
      mkLink.classList.add('active');
    } else if (view === 'rfq') {
      rfqLink.classList.add('active');
    }
  }

  const container = document.getElementById('app-view-container');
  if (!container) return;

  window.scrollTo({ top: 0, behavior: 'smooth' });

  switch(view) {
    case 'home':
      renderHome(container);
      break;
    case 'category':
      renderCategory(container, params); // params = categoryId
      break;
    case 'product':
      renderProductDetail(container, params); // params = productId
      break;
    case 'supplier':
      renderSupplierProfile(container, params); // params = supplierId
      break;
    case 'rfq':
      renderRFQForm(container, params); // params = pre-filled product details (optional)
      break;
    case 'cart':
      renderCheckout(container);
      break;
    case 'admin':
      renderAdmin(container);
      break;
    case 'supplier-panel':
      renderSupplierDashboard(container);
      break;
    default:
      renderHome(container);
  }
}

// Helper to resolve unit price based on qty and price tiers
function getUnitPrice(product, qty) {
  if (!product.priceTiers || product.priceTiers.length === 0) return 0;
  
  // Sort price tiers by minQty descending
  const sortedTiers = [...product.priceTiers].sort((a, b) => b.minQty - a.minQty);
  
  for (const tier of sortedTiers) {
    if (qty >= tier.minQty) {
      return tier.price;
    }
  }
  // Default to the highest price tier
  return product.priceTiers[0].price;
}

// ----------------------------------------------------
// 1. HOME VIEW RENDER
// ----------------------------------------------------
function renderHome(container) {
  container.innerHTML = `
    <!-- Hero Banner -->
    <div class="hero-banner">
      <div class="hero-content">
        <div class="hero-badge">⚡ SmartElectro B2B Marketplace</div>
        <h1 class="hero-title">High-Performance <span>EV Chargers</span> & Industrial Systems</h1>
        <p class="hero-description">India's leading wholesale B2B marketplace for manufacturers, developers, and contractors. Purchase bulk fixed-price units or request customized manufacturing quotes.</p>
        <div class="hero-ctas">
          <button class="btn btn-primary" id="btn-hero-shop">Explore Products</button>
          <button class="btn btn-accent" id="btn-hero-rfq">Post RFQ Requirement</button>
        </div>
      </div>
    </div>

    <!-- Trust Badges Bar -->
    <div class="trust-badges-bar">
      <div class="trust-badge-item">
        <span class="trust-badge-icon">🛡️</span>
        <div class="trust-badge-text">
          <h4>GST Verified Suppliers</h4>
          <p>Strict verification of tax filings</p>
        </div>
      </div>
      <div class="trust-badge-item">
        <span class="trust-badge-icon">🏷️</span>
        <div class="trust-badge-text">
          <h4>OEM Customization</h4>
          <p>Factory custom logo & build specs</p>
        </div>
      </div>
      <div class="trust-badge-item">
        <span class="trust-badge-icon">✅</span>
        <div class="trust-badge-text">
          <h4>ISO & BIS Certified</h4>
          <p>Compliant with Indian electrical safety</p>
        </div>
      </div>
      <div class="trust-badge-item">
        <span class="trust-badge-icon">⏳</span>
        <div class="trust-badge-text">
          <h4>Flexible Credit Terms</h4>
          <p>Up to 30 days credit line</p>
        </div>
      </div>
    </div>

    <!-- Category Section -->
    <div class="section-header">
      <div class="section-title">
        <h2>Browse B2B Categories</h2>
        <p>Direct from verified manufacturers and global brands</p>
      </div>
    </div>
    <div class="categories-grid" id="home-categories-container"></div>

    <!-- Featured Products -->
    <div class="section-header">
      <div class="section-title">
        <h2>Featured Equipment & EV Units</h2>
        <p>Top bulk discount opportunities available today</p>
      </div>
      <button class="btn btn-secondary btn-sm" id="btn-view-all-products">View All Products</button>
    </div>
    <div class="products-grid" id="home-featured-products"></div>
  `;

  // Render Categories
  const catGrid = document.getElementById('home-categories-container');
  STATE.categories.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'category-card';
    card.innerHTML = `
      <div class="category-card-icon">${cat.icon}</div>
      <div class="category-card-name">${cat.name}</div>
    `;
    card.addEventListener('click', () => navigateTo('category', cat.id));
    catGrid.appendChild(card);
  });

  // Render Featured Products
  const prodGrid = document.getElementById('home-featured-products');
  // Show up to 4 featured products
  const featuredProds = STATE.products.slice(0, 4);
  featuredProds.forEach(prod => {
    const supplier = STATE.suppliers.find(s => s.id === prod.supplierId);
    const minPrice = prod.priceTiers[prod.priceTiers.length - 1].price;
    const maxPrice = prod.priceTiers[0].price;
    
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-card-image-wrapper">
        <img class="product-card-image" src="${prod.image}" alt="${prod.name}" onerror="this.src='https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=500'">
        <div class="product-card-badge">${prod.fixedPrice ? 'Direct Checkout' : 'RFQ Preferred'}</div>
      </div>
      <div class="product-card-body">
        <span class="product-card-brand">${prod.brand}</span>
        <h3 class="product-card-title">${prod.name}</h3>
        <div class="product-card-supplier">
          <span>🏬 ${supplier ? supplier.name : 'Verified OEM'}</span>
          ${supplier && supplier.gstVerified ? '<span class="supplier-verify-icon" title="GST Verified">✓</span>' : ''}
        </div>
        <div class="product-card-meta">
          <div class="product-card-price-row">
            <div>
              <div class="product-price-label">Bulk Price Slabs</div>
              <div class="product-price-value">₹${minPrice.toLocaleString()} - ₹${maxPrice.toLocaleString()}<span>/unit</span></div>
            </div>
            <div class="product-card-moq">
              MOQ: <span>${prod.moq} units</span>
            </div>
          </div>
          <div class="product-card-actions">
            <button class="btn btn-secondary btn-sm btn-view-prod" data-id="${prod.id}">Details</button>
            <button class="btn btn-primary btn-sm btn-quote-prod" data-id="${prod.id}">Get Quote</button>
          </div>
        </div>
      </div>
    `;
    prodGrid.appendChild(card);
  });

  // Attach event listeners
  document.getElementById('btn-hero-shop').addEventListener('click', () => navigateTo('category', 'ev-chargers'));
  document.getElementById('btn-hero-rfq').addEventListener('click', () => navigateTo('rfq'));
  document.getElementById('btn-view-all-products').addEventListener('click', () => navigateTo('category', 'all'));

  container.querySelectorAll('.btn-view-prod').forEach(btn => {
    btn.addEventListener('click', (e) => navigateTo('product', e.target.dataset.id));
  });

  container.querySelectorAll('.btn-quote-prod').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const prodId = e.target.dataset.id;
      openQuoteModal(prodId);
    });
  });
}

// ----------------------------------------------------
// 2. CATEGORY VIEW RENDER
// ----------------------------------------------------
function renderCategory(container, categoryId) {
  const isAll = !categoryId || categoryId === 'all';
  const category = STATE.categories.find(c => c.id === categoryId);
  
  container.innerHTML = `
    <div class="category-page-container">
      
      <!-- Filters Sidebar -->
      <aside class="filters-sidebar">
        <div class="filter-title-main">
          <span>Filters</span>
          <button class="filter-reset-btn" id="btn-reset-filters">Reset</button>
        </div>
        
        <!-- MOQ Filter -->
        <div class="filter-group">
          <div class="filter-title">Max MOQ Required</div>
          <input type="number" class="range-input" id="filter-moq" placeholder="e.g. 10">
        </div>

        <!-- Price Range Filter -->
        <div class="filter-group">
          <div class="filter-title">Price Range (₹)</div>
          <div class="range-inputs">
            <input type="number" class="range-input" id="filter-price-min" placeholder="Min">
            <input type="number" class="range-input" id="filter-price-max" placeholder="Max">
          </div>
        </div>

        <!-- Brands Filter -->
        <div class="filter-group">
          <div class="filter-title">Manufacturer / Brand</div>
          <div class="filter-options" id="filter-brand-options"></div>
        </div>

        <!-- Certifications Filter -->
        <div class="filter-group">
          <div class="filter-title">Certifications</div>
          <div class="filter-options">
            <label class="checkbox-label"><input type="checkbox" class="filter-cert" value="CE"> CE Mark</label>
            <label class="checkbox-label"><input type="checkbox" class="filter-cert" value="BIS"> BIS Approved</label>
            <label class="checkbox-label"><input type="checkbox" class="filter-cert" value="ISO 9001"> ISO 9001</label>
            <label class="checkbox-label"><input type="checkbox" class="filter-cert" value="RoHS"> RoHS Compliant</label>
          </div>
        </div>

        <!-- EV Specific Filters (Dynamic) -->
        <div class="filter-group" id="ev-filters-group" style="display: none;">
          <div class="filter-title">Charging Power</div>
          <div class="filter-options">
            <label class="checkbox-label"><input type="checkbox" class="filter-ev-speed" value="7kW"> 7kW (Home AC)</label>
            <label class="checkbox-label"><input type="checkbox" class="filter-ev-speed" value="22kW"> 22kW (Commercial AC)</label>
            <label class="checkbox-label"><input type="checkbox" class="filter-ev-speed" value="60kW"> 60kW (DC Fast)</label>
            <label class="checkbox-label"><input type="checkbox" class="filter-ev-speed" value="120kW+"> 120kW+ (DC Hyper)</label>
          </div>
          <div class="filter-title" style="margin-top: 1rem;">Connector Type</div>
          <div class="filter-options">
            <label class="checkbox-label"><input type="checkbox" class="filter-ev-conn" value="Type 2"> Type 2</label>
            <label class="checkbox-label"><input type="checkbox" class="filter-ev-conn" value="CCS2"> CCS2</label>
            <label class="checkbox-label"><input type="checkbox" class="filter-ev-conn" value="CHAdeMO"> CHAdeMO</label>
          </div>
        </div>

        <!-- Commercial Induction Filters (Dynamic) -->
        <div class="filter-group" id="induction-filters-group" style="display: none;">
          <div class="filter-title">Special Options</div>
          <div class="filter-options">
            <label class="checkbox-label"><input type="checkbox" id="filter-oem-custom"> OEM Branding Available</label>
          </div>
        </div>

      </aside>

      <!-- Products Grid Display -->
      <div>
        <div class="section-header">
          <div class="section-title">
            <h2 id="category-page-title">${isAll ? 'All Electrical & EV Catalog' : category.name}</h2>
            <p id="category-page-subtitle">Showing all matches from verified OEM networks</p>
          </div>
        </div>
        
        <div class="products-grid" id="category-products-grid"></div>
        <div id="no-products-msg" style="display:none; text-align:center; padding: 3rem; color: var(--text-muted);">
          <h3>No products match selected filters.</h3>
          <p style="margin-top: 0.5rem;">Try lowering MOQ or removing price range boundaries.</p>
        </div>
      </div>

    </div>
  `;

  // Dynamic EV Filters show/hide
  if (categoryId === 'ev-chargers') {
    document.getElementById('ev-filters-group').style.display = 'block';
  } else if (categoryId === 'induction-systems') {
    document.getElementById('induction-filters-group').style.display = 'block';
  }

  // Populate brand checkboxes
  const brandOptions = document.getElementById('filter-brand-options');
  const uniqueBrands = [...new Set(STATE.products.map(p => p.brand))];
  uniqueBrands.forEach(brand => {
    const label = document.createElement('label');
    label.className = 'checkbox-label';
    label.innerHTML = `<input type="checkbox" class="filter-brand" value="${brand}"> ${brand}`;
    brandOptions.appendChild(label);
  });

  // Apply filters
  const applyFilters = () => {
    let filtered = STATE.products;
    
    // Category match
    if (!isAll) {
      filtered = filtered.filter(p => p.category === categoryId);
    }

    // MOQ filter
    const moqVal = document.getElementById('filter-moq').value;
    if (moqVal) {
      filtered = filtered.filter(p => p.moq <= parseInt(moqVal));
    }

    // Price filters
    const priceMin = document.getElementById('filter-price-min').value;
    const priceMax = document.getElementById('filter-price-max').value;
    filtered = filtered.filter(p => {
      const pPrice = p.priceTiers[0].price; // compare with max tier price (starting price)
      if (priceMin && pPrice < parseInt(priceMin)) return false;
      if (priceMax && pPrice > parseInt(priceMax)) return false;
      return true;
    });

    // Brands
    const brandCheckboxes = document.querySelectorAll('.filter-brand:checked');
    if (brandCheckboxes.length > 0) {
      const selectedBrands = Array.from(brandCheckboxes).map(cb => cb.value);
      filtered = filtered.filter(p => selectedBrands.includes(p.brand));
    }

    // Certifications
    const certCheckboxes = document.querySelectorAll('.filter-cert:checked');
    if (certCheckboxes.length > 0) {
      const selectedCerts = Array.from(certCheckboxes).map(cb => cb.value);
      filtered = filtered.filter(p => 
        selectedCerts.every(cert => p.certifications.includes(cert))
      );
    }

    // EV Charger filters
    if (categoryId === 'ev-chargers') {
      const speedCheckboxes = document.querySelectorAll('.filter-ev-speed:checked');
      if (speedCheckboxes.length > 0) {
        const selectedSpeeds = Array.from(speedCheckboxes).map(cb => cb.value);
        filtered = filtered.filter(p => p.specifications && selectedSpeeds.includes(p.specifications["Charging Speed"]));
      }

      const connCheckboxes = document.querySelectorAll('.filter-ev-conn:checked');
      if (connCheckboxes.length > 0) {
        const selectedConns = Array.from(connCheckboxes).map(cb => cb.value);
        filtered = filtered.filter(p => p.specifications && selectedConns.includes(p.specifications["Connector Type"]));
      }
    }

    // Commercial Induction OEM option
    if (categoryId === 'induction-systems') {
      const oemCb = document.getElementById('filter-oem-custom');
      if (oemCb && oemCb.checked) {
        filtered = filtered.filter(p => p.oemAvailable === true);
      }
    }

    renderFilteredProducts(filtered);
  };

  const renderFilteredProducts = (prods) => {
    const grid = document.getElementById('category-products-grid');
    const noProdsMsg = document.getElementById('no-products-msg');
    grid.innerHTML = '';
    
    if (prods.length === 0) {
      grid.style.display = 'none';
      noProdsMsg.style.display = 'block';
      return;
    }

    grid.style.display = 'grid';
    noProdsMsg.style.display = 'none';

    prods.forEach(prod => {
      const supplier = STATE.suppliers.find(s => s.id === prod.supplierId);
      const minPrice = prod.priceTiers[prod.priceTiers.length - 1].price;
      const maxPrice = prod.priceTiers[0].price;

      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-card-image-wrapper">
          <img class="product-card-image" src="${prod.image}" alt="${prod.name}" onerror="this.src='https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=500'">
          <div class="product-card-badge">${prod.fixedPrice ? 'Direct Checkout' : 'RFQ Preferred'}</div>
        </div>
        <div class="product-card-body">
          <span class="product-card-brand">${prod.brand}</span>
          <h3 class="product-card-title btn-title-click" data-id="${prod.id}">${prod.name}</h3>
          <div class="product-card-supplier">
            <span class="btn-supplier-click" style="cursor:pointer;" data-id="${prod.supplierId}">🏬 ${supplier ? supplier.name : 'Verified OEM'}</span>
            ${supplier && supplier.gstVerified ? '<span class="supplier-verify-icon" title="GST Verified">✓</span>' : ''}
          </div>
          <div class="product-card-meta">
            <div class="product-card-price-row">
              <div>
                <div class="product-price-label">Price Range Slabs</div>
                <div class="product-price-value">₹${minPrice.toLocaleString()} - ₹${maxPrice.toLocaleString()}<span>/unit</span></div>
              </div>
              <div class="product-card-moq">
                MOQ: <span>${prod.moq} units</span>
              </div>
            </div>
            <div class="product-card-actions">
              <button class="btn btn-secondary btn-sm btn-view-detail" data-id="${prod.id}">Details</button>
              <button class="btn btn-primary btn-sm btn-direct-add" data-id="${prod.id}">Buy/Quote</button>
            </div>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });

    // Attach click listeners to cards
    grid.querySelectorAll('.btn-view-detail, .btn-title-click').forEach(el => {
      el.addEventListener('click', (e) => navigateTo('product', el.dataset.id));
    });

    grid.querySelectorAll('.btn-supplier-click').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateTo('supplier', el.dataset.id);
      });
    });

    grid.querySelectorAll('.btn-direct-add').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pId = e.target.dataset.id;
        navigateTo('product', pId);
      });
    });
  };

  // Bind filter change events
  document.getElementById('filter-moq').addEventListener('input', applyFilters);
  document.getElementById('filter-price-min').addEventListener('input', applyFilters);
  document.getElementById('filter-price-max').addEventListener('input', applyFilters);
  
  document.querySelectorAll('.filter-brand, .filter-cert, .filter-ev-speed, .filter-ev-conn').forEach(cb => {
    cb.addEventListener('change', applyFilters);
  });
  
  const oemCheckbox = document.getElementById('filter-oem-custom');
  if (oemCheckbox) oemCheckbox.addEventListener('change', applyFilters);

  document.getElementById('btn-reset-filters').addEventListener('click', () => {
    document.getElementById('filter-moq').value = '';
    document.getElementById('filter-price-min').value = '';
    document.getElementById('filter-price-max').value = '';
    document.querySelectorAll('.filters-sidebar input[type=checkbox]').forEach(cb => cb.checked = false);
    applyFilters();
  });

  // Initial render
  applyFilters();
}

// ----------------------------------------------------
// 3. PRODUCT DETAIL VIEW RENDER
// ----------------------------------------------------
function renderProductDetail(container, productId) {
  const product = STATE.products.find(p => p.id === productId);
  if (!product) {
    container.innerHTML = `<h2>Product not found</h2>`;
    return;
  }

  const supplier = STATE.suppliers.find(s => s.id === product.supplierId);
  const category = STATE.categories.find(c => c.id === product.category);

  container.innerHTML = `
    <div class="product-breadcrumbs">
      <span style="cursor:pointer;" id="btn-bread-home">Marketplace</span> &gt; 
      <span style="cursor:pointer;" id="btn-bread-cat">${category ? category.name : 'Catalog'}</span> &gt; 
      <span>${product.name}</span>
    </div>

    <div class="product-detail-container">
      
      <!-- Left Column: Gallery & Video -->
      <div class="product-gallery">
        <div class="main-image-viewport">
          <img id="product-detail-main-img" src="${product.image}" alt="${product.name}" onerror="this.src='https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=500'">
        </div>
        
        <div class="gallery-thumbnails">
          <div class="thumb-item active" data-img="${product.image}">
            <img src="${product.image}" alt="Thumb 1" onerror="this.src='https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=500'">
          </div>
          <!-- Multiple mockup images -->
          <div class="thumb-item" data-img="https://images.unsplash.com/photo-1558441719-ff34b0524a24?w=500">
            <img src="https://images.unsplash.com/photo-1558441719-ff34b0524a24?w=500" alt="Thumb 2">
          </div>
          <div class="thumb-item" data-img="https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500">
            <img src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500" alt="Thumb 3">
          </div>
        </div>

        ${product.videoUrl ? `
          <div class="video-container-box">
            <div class="video-title">🎥 Product Demonstration Video</div>
            <video class="video-element" controls src="${product.videoUrl}"></video>
          </div>
        ` : ''}
      </div>

      <!-- Right Column: Specs & Buy/RFQ panel -->
      <div class="product-info-box">
        <h1 class="product-title-large">${product.name}</h1>
        
        <div class="badges-row">
          <span class="badge-info">Brand: ${product.brand}</span>
          ${product.certifications.map(cert => `<span class="badge-success">${cert} Approved</span>`).join('')}
          ${product.oemAvailable ? '<span class="badge-info">OEM Support Available</span>' : ''}
        </div>

        <!-- Supplier Widget -->
        <div class="supplier-info-widget">
          <div class="supplier-header">
            <div class="supplier-logo-badge">${supplier ? supplier.logo : 'OEM'}</div>
            <div>
              <div class="supplier-name-link" id="supplier-detail-link" data-id="${product.supplierId}">
                ${supplier ? supplier.name : 'Verified Manufacturer'}
              </div>
              <div class="supplier-details-row">
                <span>📍 ${supplier ? supplier.location : 'India'}</span>
                <span class="rating-stars">★ ${supplier ? supplier.rating : '4.5'} / 5.0</span>
                ${supplier && supplier.gstVerified ? '<span style="color: var(--success); font-weight: 700;">GST Registered</span>' : ''}
              </div>
            </div>
          </div>
        </div>

        <!-- Price Tiers Slabs -->
        <div class="price-slabs-box">
          <div class="price-slabs-title">Wholesale Price Slabs (Bulk Discount)</div>
          <table class="slabs-table">
            <thead>
              <tr>
                <th>Order Quantity</th>
                <th>Price Per Unit</th>
              </tr>
            </thead>
            <tbody>
              ${product.priceTiers.map(tier => `
                <tr>
                  <td>${tier.minQty}${tier.maxQty ? ` - ${tier.maxQty}` : '+'} units</td>
                  <td><strong>₹${tier.price.toLocaleString()}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Specifications Table -->
        <div class="specs-box">
          <div class="specs-title">Technical Specifications</div>
          <table class="specs-table">
            <tbody>
              ${Object.entries(product.specifications).map(([key, value]) => `
                <tr>
                  <td>${key}</td>
                  <td>${value}</td>
                </tr>
              `).join('')}
              <tr>
                <td>Estimated Delivery</td>
                <td>${product.deliveryDays} - ${product.deliveryDays + 3} working days</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Purchase & Quote Panel -->
        <div class="buy-action-box">
          <div class="buy-qty-selector">
            <span class="form-label" style="margin-bottom:0;">Order Quantity:</span>
            <div class="qty-input-wrapper">
              <button class="qty-btn" id="qty-dec">-</button>
              <input type="number" class="qty-input" id="order-qty-input" value="${product.moq}">
              <button class="qty-btn" id="qty-inc">+</button>
            </div>
            <span style="font-size:0.8rem; color: var(--text-muted);">(Min MOQ: ${product.moq} units)</span>
          </div>

          <div class="estimated-price-summary">
            <span class="estimated-price-label">Subtotal Estimate (excl. tax):</span>
            <span class="estimated-price-val" id="total-estimated-price-label">₹0</span>
          </div>

          <div class="buy-ctas-grid">
            <button class="btn btn-primary" id="btn-add-to-cart-action">Add To Cart</button>
            <button class="btn btn-accent" id="btn-rfq-custom-quote">Request Custom Quote</button>
          </div>
        </div>

      </div>
    </div>
  `;

  // Gallery switcher
  container.querySelectorAll('.thumb-item').forEach(thumb => {
    thumb.addEventListener('click', (e) => {
      container.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active'));
      const activeThumb = e.currentTarget;
      activeThumb.classList.add('active');
      document.getElementById('product-detail-main-img').src = activeThumb.dataset.img;
    });
  });

  // Breadcrumb clicks
  document.getElementById('btn-bread-home').addEventListener('click', () => navigateTo('home'));
  document.getElementById('btn-bread-cat').addEventListener('click', () => navigateTo('category', product.category));
  document.getElementById('supplier-detail-link').addEventListener('click', (e) => navigateTo('supplier', e.target.dataset.id));

  // Quantity updates
  const qtyInput = document.getElementById('order-qty-input');
  const priceLabel = document.getElementById('total-estimated-price-label');

  const updateSubtotal = () => {
    let qty = parseInt(qtyInput.value);
    if (isNaN(qty) || qty < product.moq) {
      qty = product.moq;
      qtyInput.value = qty;
    }
    const unitPrice = getUnitPrice(product, qty);
    priceLabel.textContent = `₹${(unitPrice * qty).toLocaleString()}`;
  };

  document.getElementById('qty-dec').addEventListener('click', () => {
    let currVal = parseInt(qtyInput.value);
    if (currVal > product.moq) {
      qtyInput.value = currVal - 1;
      updateSubtotal();
    }
  });

  document.getElementById('qty-inc').addEventListener('click', () => {
    let currVal = parseInt(qtyInput.value);
    qtyInput.value = currVal + 1;
    updateSubtotal();
  });

  qtyInput.addEventListener('change', updateSubtotal);

  // Cart action
  document.getElementById('btn-add-to-cart-action').addEventListener('click', () => {
    const qty = parseInt(qtyInput.value);
    addToCart(product.id, qty);
  });

  // Quote / Custom RFQ action
  document.getElementById('btn-rfq-custom-quote').addEventListener('click', () => {
    openQuoteModal(product.id);
  });

  // Initial pricing calculate
  updateSubtotal();
}

// ----------------------------------------------------
// 4. SUPPLIER PROFILE VIEW RENDER
// ----------------------------------------------------
function renderSupplierProfile(container, supplierId) {
  const supplier = STATE.suppliers.find(s => s.id === supplierId);
  if (!supplier) {
    container.innerHTML = `<h2>Supplier not found</h2>`;
    return;
  }

  container.innerHTML = `
    <div class="supplier-profile-header">
      <div class="supplier-profile-info">
        <div class="supplier-profile-logo">${supplier.logo}</div>
        <div>
          <h1 class="supplier-profile-name">${supplier.name}</h1>
          <div class="supplier-details-row">
            <span>📍 ${supplier.location}</span>
            <span class="rating-stars">★ ${supplier.rating} Rating</span>
            <span>📅 Registered Since ${supplier.memberSince}</span>
          </div>
          <div style="margin-top: 0.5rem;">
            ${supplier.certifications.map(cert => `<span class="badge-success" style="margin-right:0.5rem;">${cert}</span>`).join('')}
            ${supplier.gstVerified ? `<span class="badge-info">GST Verified (GSTIN: ${supplier.gstin})</span>` : ''}
          </div>
        </div>
      </div>
      <div>
        <button class="btn btn-primary" id="btn-supplier-contact">Direct Inquiry</button>
      </div>
    </div>

    <!-- Tab navigation -->
    <div class="tab-nav">
      <button class="tab-btn active" id="btn-supplier-tab-catalog">Product Catalog</button>
      <button class="tab-btn" id="btn-supplier-tab-details">Company Information</button>
    </div>

    <div id="supplier-tab-content">
      <!-- Dynamic tab content -->
    </div>
  `;

  const renderCatalogTab = () => {
    const tabContent = document.getElementById('supplier-tab-content');
    tabContent.innerHTML = `<div class="products-grid" id="supplier-products-catalog"></div>`;
    
    const supplierProds = STATE.products.filter(p => p.supplierId === supplierId);
    const catalogGrid = document.getElementById('supplier-products-catalog');
    
    if (supplierProds.length === 0) {
      catalogGrid.innerHTML = `<p>No products listed by this manufacturer currently.</p>`;
      return;
    }

    supplierProds.forEach(prod => {
      const minPrice = prod.priceTiers[prod.priceTiers.length - 1].price;
      const maxPrice = prod.priceTiers[0].price;
      
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-card-image-wrapper">
          <img class="product-card-image" src="${prod.image}" alt="${prod.name}" onerror="this.src='https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=500'">
        </div>
        <div class="product-card-body">
          <span class="product-card-brand">${prod.brand}</span>
          <h3 class="product-card-title btn-view-prod" data-id="${prod.id}">${prod.name}</h3>
          <div class="product-card-meta">
            <div class="product-card-price-row">
              <div>
                <div class="product-price-label">Bulk Price Slabs</div>
                <div class="product-price-value">₹${minPrice.toLocaleString()} - ₹${maxPrice.toLocaleString()}<span>/unit</span></div>
              </div>
              <div class="product-card-moq">
                MOQ: <span>${prod.moq} units</span>
              </div>
            </div>
            <div class="product-card-actions" style="grid-template-columns: 1fr;">
              <button class="btn btn-secondary btn-sm btn-view-prod" style="width:100%" data-id="${prod.id}">View Details</button>
            </div>
          </div>
        </div>
      `;
      catalogGrid.appendChild(card);
    });

    catalogGrid.querySelectorAll('.btn-view-prod').forEach(el => {
      el.addEventListener('click', (e) => navigateTo('product', el.dataset.id));
    });
  };

  const renderDetailsTab = () => {
    const tabContent = document.getElementById('supplier-tab-content');
    tabContent.innerHTML = `
      <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 2rem;">
        <h3 style="margin-bottom: 1rem;">Factory Compliance & Business Standards</h3>
        <p style="margin-bottom: 1.5rem; color: var(--text-muted);">
          ${supplier.name} is a certified manufacturer in ${supplier.location}. Operating modern production lines, they supply bulk components compliant with international electrical grids. Fully GST active, their tax registration record is verified by SmartElectro backend.
        </p>
        <table class="specs-table">
          <tbody>
            <tr>
              <td>Company Name</td>
              <td>${supplier.name}</td>
            </tr>
            <tr>
              <td>GSTIN Status</td>
              <td>Active - verified (GSTIN: ${supplier.gstin})</td>
            </tr>
            <tr>
              <td>Audit Certifications</td>
              <td>${supplier.certifications.join(', ')}</td>
            </tr>
            <tr>
              <td>Rating Score</td>
              <td>${supplier.rating} / 5.0 (average from 12 business buyers)</td>
            </tr>
            <tr>
              <td>Main Location</td>
              <td>Manufacturing Unit IV, ${supplier.location}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  };

  // Tab switcher logic
  const tabCatBtn = document.getElementById('btn-supplier-tab-catalog');
  const tabDetailsBtn = document.getElementById('btn-supplier-tab-details');

  tabCatBtn.addEventListener('click', () => {
    tabCatBtn.classList.add('active');
    tabDetailsBtn.classList.remove('active');
    renderCatalogTab();
  });

  tabDetailsBtn.addEventListener('click', () => {
    tabDetailsBtn.classList.add('active');
    tabCatBtn.classList.remove('active');
    renderDetailsTab();
  });

  // Direct Inquiry Click
  document.getElementById('btn-supplier-contact').addEventListener('click', () => {
    openInquiryModal(supplier);
  });

  // Initial load
  renderCatalogTab();
}

// ----------------------------------------------------
// 5. RFQ (POST REQUIREMENT) FORM VIEW
// ----------------------------------------------------
function renderRFQForm(container, prefilledProdId = null) {
  let prefillProd = null;
  if (prefilledProdId) {
    prefillProd = STATE.products.find(p => p.id === prefilledProdId);
  }

  container.innerHTML = `
    <div class="rfq-form-card">
      <h1 class="rfq-title">Post Your B2B Requirement</h1>
      <p class="rfq-subtitle">Submit details and receive competitive custom quotes from verified suppliers in 24 hours.</p>

      <form id="se-rfq-submit-form">
        <!-- Product Category -->
        <div class="form-group">
          <label class="form-label" for="rfq-category">Product Category</label>
          <select class="form-control" id="rfq-category" required>
            <option value="">-- Select Category --</option>
            ${STATE.categories.map(c => `
              <option value="${c.id}" ${prefillProd && prefillProd.category === c.id ? 'selected' : ''}>${c.name}</option>
            `).join('')}
          </select>
        </div>

        <!-- Product Name / Description -->
        <div class="form-group">
          <label class="form-label" for="rfq-prod-name">Product Name / Specific Requirement</label>
          <input type="text" class="form-control" id="rfq-prod-name" 
                 placeholder="e.g. 50 units of 22kW AC charger with custom branding" 
                 value="${prefillProd ? prefillProd.name : ''}" required>
        </div>

        <!-- Quantity & Deadline -->
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="rfq-qty">Required Quantity</label>
            <input type="number" class="form-control" id="rfq-qty" 
                   min="${prefillProd ? prefillProd.moq : 1}" 
                   value="${prefillProd ? prefillProd.moq : ''}" placeholder="Units required" required>
          </div>
          
          <div class="form-group">
            <label class="form-label" for="rfq-deadline">Delivery Deadline</label>
            <input type="date" class="form-control" id="rfq-deadline" required>
          </div>
        </div>

        <!-- Location & Specs Upload -->
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="rfq-location">Delivery Destination Location</label>
            <input type="text" class="form-control" id="rfq-location" placeholder="e.g. Pune, Maharashtra" required>
          </div>
          
          <div class="form-group">
            <label class="form-label">Upload Technical Specifications</label>
            <div class="file-upload-wrapper" id="rfq-file-upload">
              <div class="file-upload-icon">📂</div>
              <div style="font-size:0.8rem; font-weight:700;" id="file-upload-status-text">Click or Drag Spec Sheet (PDF/JPG)</div>
              <div style="font-size:0.7rem; color: var(--text-muted);">Max size: 10MB</div>
            </div>
            <input type="file" id="rfq-hidden-file-input" style="display:none;" accept=".pdf,.png,.jpg,.jpeg">
          </div>
        </div>

        <!-- Technical Specification Notes -->
        <div class="form-group">
          <label class="form-label" for="rfq-notes">Detailed Specifications & Custom Requirements</label>
          <textarea class="form-control" id="rfq-notes" rows="4" 
                    placeholder="Enter additional details like custom branding, cable length, IP rating, wiring standard, and AMC maintenance needs...">${prefillProd ? `Interested in ${prefillProd.name}. Need pricing slabs including transport, customs, and OEM branding options.` : ''}</textarea>
        </div>

        <button type="submit" class="btn btn-primary" style="width:100%; margin-top: 1.5rem; padding: 1rem;">Submit RFQ & Match Suppliers</button>
      </form>
    </div>
  `;

  // File Upload trigger
  const uploadWrapper = document.getElementById('rfq-file-upload');
  const fileInput = document.getElementById('rfq-hidden-file-input');
  const statusText = document.getElementById('file-upload-status-text');

  uploadWrapper.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      statusText.textContent = `Attached: ${e.target.files[0].name}`;
      statusText.style.color = 'var(--accent-ev)';
    }
  });

  // Submit Logic
  document.getElementById('se-rfq-submit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const cat = document.getElementById('rfq-category').value;
    const name = document.getElementById('rfq-prod-name').value;
    const qty = parseInt(document.getElementById('rfq-qty').value);
    const deadline = document.getElementById('rfq-deadline').value;
    const loc = document.getElementById('rfq-location').value;
    const notes = document.getElementById('rfq-notes').value;
    const fileName = fileInput.files.length > 0 ? fileInput.files[0].name : '';

    // Calculate lead score
    let score = 'Cold';
    const deadLineDate = new Date(deadline);
    const today = new Date();
    const daysDiff = (deadLineDate - today) / (1000 * 60 * 60 * 24);

    if (qty >= 20 && daysDiff <= 30) {
      score = 'Hot';
    } else if (qty >= 5 || daysDiff <= 60) {
      score = 'Warm';
    }

    // Assign manager
    const managers = ["Aman Sharma", "Priya Nair", "Rohan Das"];
    const assigned = managers[Math.floor(Math.random() * managers.length)];

    const newRfq = {
      id: `rfq-${Math.floor(100 + Math.random() * 900)}`,
      productName: name,
      category: cat,
      quantity: qty,
      location: loc,
      deadline: deadline,
      status: "Open",
      leadScore: score,
      assignedManager: assigned,
      notes: notes,
      timestamp: new Date().toISOString(),
      docUrl: fileName,
      quotes: []
    };

    STATE.rfqs.unshift(newRfq);
    saveStore();
    
    // Open Success Modal
    openRFQSuccessModal(newRfq);
  });
}

// ----------------------------------------------------
// 6. CART & CHECKOUT VIEW RENDER
// ----------------------------------------------------
function renderCheckout(container) {
  if (STATE.cart.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 4rem 1rem;">
        <span style="font-size:4rem;">🛒</span>
        <h2 style="margin-top:1rem;">Your B2B Cart is Empty</h2>
        <p style="color:var(--text-muted); margin-bottom: 2rem;">Explore the marketplace and select wholesale units to checkout.</p>
        <button class="btn btn-primary" id="btn-cart-empty-go">Shop B2B Catalog</button>
      </div>
    `;
    document.getElementById('btn-cart-empty-go').addEventListener('click', () => navigateTo('home'));
    return;
  }

  container.innerHTML = `
    <h1 class="section-title" style="margin-bottom: 2rem;">Review Your B2B Purchase</h1>
    
    <div class="checkout-grid">
      
      <!-- Left side: Cart Items -->
      <div>
        <h3 style="margin-bottom: 1rem;">Order Items</h3>
        <div class="cart-items-panel" id="checkout-cart-items"></div>
      </div>

      <!-- Right side: Calculation & Payment -->
      <aside class="summary-box">
        <h3 class="summary-title">Billing & Invoice Summary</h3>
        
        <div class="form-group" style="margin-bottom: 1.5rem;">
          <label class="form-label" for="checkout-buyer-name">Company Name</label>
          <input type="text" class="form-control" id="checkout-buyer-name" placeholder="e.g. Vidyut Tech Pvt Ltd" required>
        </div>

        <div class="form-row-2" style="margin-bottom: 1.5rem;">
          <div class="form-group">
            <label class="form-label" for="checkout-buyer-gstin">Buyer GSTIN (Required)</label>
            <input type="text" class="form-control" id="checkout-buyer-gstin" placeholder="e.g. 29AAAAA1111A1Z1" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="checkout-buyer-loc">Shipping Location</label>
            <input type="text" class="form-control" id="checkout-buyer-loc" value="Mumbai, Maharashtra" placeholder="City, State" required>
          </div>
        </div>

        <div class="summary-row">
          <span>Items Subtotal:</span>
          <span id="checkout-subtotal">₹0</span>
        </div>
        <div class="summary-row">
          <span>B2B Bulk Discount (Auto):</span>
          <span id="checkout-discount" style="color: var(--success);">₹0</span>
        </div>
        <div class="summary-row">
          <span>GST (18%):</span>
          <span id="checkout-gst">₹0</span>
        </div>
        <div class="summary-row">
          <span>Logistics / Shipping:</span>
          <span id="checkout-shipping">₹0</span>
        </div>
        <div class="summary-row total">
          <span>Grand Total:</span>
          <span id="checkout-grandtotal">₹0</span>
        </div>

        <h4 style="margin: 1.5rem 0 0.5rem 0; font-size: 0.85rem; text-transform: uppercase; color: var(--text-muted);">Payment Method</h4>
        <div class="payment-options-grid">
          <label class="payment-radio-label selected" id="pay-opt-bank">
            <input type="radio" name="pay-method" value="Bank Transfer (NEFT)" checked style="display:none;">
            🏦 Bank Transfer (NEFT/RTGS) - Instant PO Release
          </label>
          <label class="payment-radio-label" id="pay-opt-upi">
            <input type="radio" name="pay-method" value="UPI Business" style="display:none;">
            📱 UPI Payment
          </label>
          <label class="payment-radio-label" id="pay-opt-credit">
            <input type="radio" name="pay-method" value="Credit Terms (30 Days)" style="display:none;">
            ⏳ Credit Terms (30 Days Limit) - Verified GSTIN Only
          </label>
        </div>

        <button class="btn btn-primary" id="btn-submit-order" style="width:100%; padding:1rem; margin-top: 1rem;">
          Generate PO & GST Invoice
        </button>
      </aside>

    </div>
  `;

  // Render items
  const itemsContainer = document.getElementById('checkout-cart-items');
  
  const calculateTotals = () => {
    let subtotal = 0;
    let shipping = 0;
    let bulkDiscount = 0;
    
    itemsContainer.innerHTML = '';
    
    STATE.cart.forEach(item => {
      const prod = STATE.products.find(p => p.id === item.productId);
      if (!prod) return;
      
      const supplier = STATE.suppliers.find(s => s.id === prod.supplierId);
      const unitPrice = getUnitPrice(prod, item.quantity);
      const totalItemCost = unitPrice * item.quantity;
      subtotal += totalItemCost;

      // Shipping calculation - flat fee plus quantity multiplier
      shipping += 1500 + (item.quantity * 100);

      // Auto discount if items quantity > 20
      if (item.quantity >= 20) {
        bulkDiscount += totalItemCost * 0.05; // 5% bulk discount
      }

      const card = document.createElement('div');
      card.className = 'cart-item-card';
      card.innerHTML = `
        <div class="cart-item-thumb">
          <img src="${prod.image}" alt="${prod.name}" onerror="this.src='https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=500'">
        </div>
        <div class="cart-item-details">
          <h4 class="cart-item-name">${prod.name}</h4>
          <div class="cart-item-supplier">Manufacturer: ${supplier ? supplier.name : 'Verified OEM'}</div>
          <div class="cart-item-qty-price">
            <div class="cart-item-price-calc">
              ₹${unitPrice.toLocaleString()} x 
              <input type="number" class="qty-input cart-qty-edit-input" data-id="${item.productId}" min="${prod.moq}" value="${item.quantity}" style="width: 60px; height: 28px; padding: 2px;">
            </div>
            <div class="cart-item-price-total">₹${totalItemCost.toLocaleString()}</div>
          </div>
        </div>
        <button class="remove-cart-btn btn-cart-remove-item" data-id="${item.productId}" title="Remove item">×</button>
      `;
      itemsContainer.appendChild(card);
    });

    const gst = Math.round((subtotal - bulkDiscount) * 0.18);
    const grandtotal = Math.round(subtotal - bulkDiscount + gst + shipping);

    document.getElementById('checkout-subtotal').textContent = `₹${subtotal.toLocaleString()}`;
    document.getElementById('checkout-discount').textContent = `-₹${bulkDiscount.toLocaleString()}`;
    document.getElementById('checkout-gst').textContent = `₹${gst.toLocaleString()}`;
    document.getElementById('checkout-shipping').textContent = `₹${shipping.toLocaleString()}`;
    document.getElementById('checkout-grandtotal').textContent = `₹${grandtotal.toLocaleString()}`;
    
    // Save totals in local storage state
    STATE.lastCalculatedTotals = { subtotal, bulkDiscount, gst, shipping, grandtotal };

    // Attach cart input handlers
    container.querySelectorAll('.cart-qty-edit-input').forEach(input => {
      input.addEventListener('change', (e) => {
        const prodId = e.target.dataset.id;
        const prod = STATE.products.find(p => p.id === prodId);
        let val = parseInt(e.target.value);
        if (isNaN(val) || val < prod.moq) {
          val = prod.moq;
        }
        const cartItem = STATE.cart.find(i => i.productId === prodId);
        if (cartItem) {
          cartItem.quantity = val;
          saveStore();
          updateCartCount();
          calculateTotals();
        }
      });
    });

    container.querySelectorAll('.btn-cart-remove-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const prodId = e.target.dataset.id;
        STATE.cart = STATE.cart.filter(item => item.productId !== prodId);
        saveStore();
        updateCartCount();
        calculateTotals();
        if (STATE.cart.length === 0) {
          navigateTo('cart');
        }
      });
    });
  };

  // Payment radio option highlight logic
  const payLabels = container.querySelectorAll('.payment-radio-label');
  payLabels.forEach(label => {
    label.addEventListener('click', () => {
      payLabels.forEach(l => l.classList.remove('selected'));
      label.classList.add('selected');
      label.querySelector('input').checked = true;
    });
  });

  // Order submission
  document.getElementById('btn-submit-order').addEventListener('click', () => {
    const buyerName = document.getElementById('checkout-buyer-name').value.trim();
    const buyerGstin = document.getElementById('checkout-buyer-gstin').value.trim();
    const buyerLoc = document.getElementById('checkout-buyer-loc').value.trim();
    const payMethod = container.querySelector('input[name="pay-method"]:checked').value;

    if (!buyerName || !buyerGstin || !buyerLoc) {
      showToast("Please fill out Company Name, GSTIN, and Delivery Location.");
      return;
    }

    // Verify GST format roughly
    if (buyerGstin.length < 15) {
      showToast("Please enter a valid 15-digit GSTIN.");
      return;
    }

    // Add to orders
    const totals = STATE.lastCalculatedTotals;
    const firstCartItem = STATE.cart[0];
    const prod = STATE.products.find(p => p.id === firstCartItem.productId);
    const supplier = STATE.suppliers.find(s => s.id === prod.supplierId);

    const newOrder = {
      id: `ord-${Math.floor(8000 + Math.random() * 2000)}`,
      date: new Date().toISOString(),
      buyerName,
      buyerGstin,
      buyerLocation: buyerLoc,
      supplierId: prod.supplierId,
      supplierName: supplier ? supplier.name : 'OEM Supplier',
      productId: prod.id,
      productName: prod.name,
      quantity: firstCartItem.quantity,
      unitPrice: getUnitPrice(prod, firstCartItem.quantity),
      subtotal: totals.subtotal,
      gstAmount: totals.gst,
      shippingCost: totals.shipping,
      totalPrice: totals.grandtotal,
      paymentMethod: payMethod,
      status: "Paid",
      invoiceUrl: `invoice-${Math.floor(1000 + Math.random() * 9000)}.pdf`,
      poUrl: `po-${Math.floor(1000 + Math.random() * 9000)}.pdf`
    };

    STATE.orders.unshift(newOrder);
    STATE.cart = []; // Empty cart
    saveStore();
    updateCartCount();

    // Display order success invoice modal
    openInvoiceAndPOModal(newOrder);
  });

  calculateTotals();
}

// ----------------------------------------------------
// 7. ADMIN VIEW RENDER
// ----------------------------------------------------
function renderAdmin(container) {
  container.innerHTML = `
    <h1 class="section-title" style="margin-bottom: 2rem;">⚡ SmartElectro Admin Console</h1>
    <div class="admin-grid">
      
      <!-- Admin Sidebar Navigation -->
      <aside class="admin-sidebar-nav">
        <div class="admin-nav-item ${STATE.activeAdminTab === 'analytics' ? 'active' : ''}" id="admin-tab-analytics">Market Analytics</div>
        <div class="admin-nav-item ${STATE.activeAdminTab === 'products' ? 'active' : ''}" id="admin-tab-products">Manage Products</div>
        <div class="admin-nav-item ${STATE.activeAdminTab === 'orders' ? 'active' : ''}" id="admin-tab-orders">Manage Orders</div>
        <div class="admin-nav-item ${STATE.activeAdminTab === 'bulk-import' ? 'active' : ''}" id="admin-tab-bulk">Bulk Excel Import</div>
      </aside>

      <!-- Admin Tab Content Area -->
      <div id="admin-tab-content-area"></div>
      
    </div>
  `;

  // Binding navigation tabs
  const tabs = {
    analytics: document.getElementById('admin-tab-analytics'),
    products: document.getElementById('admin-tab-products'),
    orders: document.getElementById('admin-tab-orders'),
    bulk: document.getElementById('admin-tab-bulk')
  };

  const setTab = (tabName) => {
    STATE.activeAdminTab = tabName;
    Object.keys(tabs).forEach(k => tabs[k].classList.remove('active'));
    tabs[tabName === 'bulk-import' ? 'bulk' : tabName].classList.add('active');
    
    const contentArea = document.getElementById('admin-tab-content-area');
    
    if (tabName === 'analytics') {
      renderAdminAnalytics(contentArea);
    } else if (tabName === 'products') {
      renderAdminProducts(contentArea);
    } else if (tabName === 'orders') {
      renderAdminOrders(contentArea);
    } else if (tabName === 'bulk-import') {
      renderAdminBulkImport(contentArea);
    }
  };

  Object.entries(tabs).forEach(([k, el]) => {
    el.addEventListener('click', () => {
      const tabName = k === 'bulk' ? 'bulk-import' : k;
      setTab(tabName);
    });
  });

  // Initial tab load
  setTab(STATE.activeAdminTab);
}

function renderAdminAnalytics(content) {
  // Compute analytics
  const totalRevenue = STATE.orders.filter(o => o.status === 'Paid').reduce((sum, o) => sum + o.totalPrice, 0);
  const totalOrders = STATE.orders.length;
  const totalRFQs = STATE.rfqs.length;
  
  // Calculate category revenue
  const categoryRev = {};
  STATE.orders.forEach(o => {
    const prod = STATE.products.find(p => p.id === o.productId);
    if (!prod) return;
    const cat = STATE.categories.find(c => c.id === prod.category);
    const catName = cat ? cat.name : 'Others';
    categoryRev[catName] = (categoryRev[catName] || 0) + o.totalPrice;
  });

  const categorySorted = Object.entries(categoryRev).sort((a,b) => b[1] - a[1]);
  const maxRev = categorySorted[0] ? categorySorted[0][1] : 1;

  content.innerHTML = `
    <!-- Top KPI Cards -->
    <div class="analytics-cards">
      <div class="analytics-card">
        <div class="analytics-label">Total Platform GMV</div>
        <div class="analytics-value" style="color: var(--accent-ev);">₹${totalRevenue.toLocaleString()}</div>
        <div class="analytics-subtext">Cumulative paid checkout transaction value</div>
      </div>
      <div class="analytics-card">
        <div class="analytics-label">Total Orders Placed</div>
        <div class="analytics-value">${totalOrders}</div>
        <div class="analytics-subtext">Direct checkout and quoted orders</div>
      </div>
      <div class="analytics-card">
        <div class="analytics-label">Open RFQs Posted</div>
        <div class="analytics-value">${totalRFQs}</div>
        <div class="analytics-subtext">Requests matching multiple suppliers</div>
      </div>
      <div class="analytics-card">
        <div class="analytics-label">RFQ Conversion Rate</div>
        <div class="analytics-value">${((totalOrders/Math.max(totalRFQs, 1)) * 100).toFixed(1)}%</div>
        <div class="analytics-subtext">Conversion from requirements to orders</div>
      </div>
    </div>

    <!-- Revenue Chart -->
    <div class="chart-container-box">
      <h3 class="chart-title">GMV Contribution by Product Category</h3>
      <div class="bar-chart-css">
        ${categorySorted.map(([name, val]) => `
          <div class="bar-row">
            <span class="bar-name">${name}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width: ${(val / maxRev * 100).toFixed(0)}%"></div>
            </div>
            <span class="bar-val">₹${val.toLocaleString()}</span>
          </div>
        `).join('')}
        ${categorySorted.length === 0 ? '<p style="color: var(--text-muted);">No sales data available yet.</p>' : ''}
      </div>
    </div>
  `;
}

function renderAdminProducts(content) {
  content.innerHTML = `
    <div style="display:flex; justify-content:space-between; margin-bottom:1.5rem; align-items:center;">
      <h3 style="margin:0;">Product Catalog Management</h3>
      <button class="btn btn-primary btn-sm" id="btn-admin-add-prod">＋ Add New Product</button>
    </div>

    <div class="data-table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>Product Code</th>
            <th>Name</th>
            <th>Brand</th>
            <th>MOQ</th>
            <th>Base Price</th>
            <th>Fulfillment Mode</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="admin-table-products-tbody"></tbody>
      </table>
    </div>
  `;

  const tbody = document.getElementById('admin-table-products-tbody');
  STATE.products.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${p.id}</strong></td>
      <td>${p.name}</td>
      <td>${p.brand}</td>
      <td>${p.moq} units</td>
      <td>₹${p.priceTiers[0].price.toLocaleString()}</td>
      <td>${p.fixedPrice ? 'Direct checkout' : 'RFQ Inquiry'}</td>
      <td>
        <button class="btn btn-secondary btn-sm btn-admin-edit-prod" style="padding: 2px 8px; font-size: 0.75rem;" data-id="${p.id}">Edit</button>
        <button class="btn btn-secondary btn-sm btn-admin-del-prod" style="padding: 2px 8px; font-size: 0.75rem; border-color: var(--danger); color: var(--danger);" data-id="${p.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Action Handlers
  document.getElementById('btn-admin-add-prod').addEventListener('click', () => {
    openProductFormModal();
  });

  content.querySelectorAll('.btn-admin-edit-prod').forEach(btn => {
    btn.addEventListener('click', (e) => {
      openProductFormModal(e.target.dataset.id);
    });
  });

  content.querySelectorAll('.btn-admin-del-prod').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (confirm("Are you sure you want to delete this product?")) {
        const id = e.target.dataset.id;
        STATE.products = STATE.products.filter(p => p.id !== id);
        saveStore();
        renderAdminProducts(content);
        showToast("Product deleted successfully.");
      }
    });
  });
}

function renderAdminOrders(content) {
  content.innerHTML = `
    <h3 style="margin-bottom:1.5rem;">Global Order Tracking Board</h3>
    <div class="data-table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Date</th>
            <th>Buyer Name</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Grand Total</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="admin-table-orders-tbody"></tbody>
      </table>
    </div>
  `;

  const tbody = document.getElementById('admin-table-orders-tbody');
  STATE.orders.forEach(o => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${o.id}</strong></td>
      <td>${new Date(o.date).toLocaleDateString()}</td>
      <td>${o.buyerName}</td>
      <td>${o.productName}</td>
      <td>${o.quantity} units</td>
      <td>₹${o.totalPrice.toLocaleString()}</td>
      <td>${o.paymentMethod}</td>
      <td><span class="status-pill ${o.status.toLowerCase()}">${o.status}</span></td>
      <td>
        <button class="btn btn-secondary btn-sm btn-admin-view-docs" style="padding: 2px 8px; font-size:0.75rem;" data-id="${o.id}">Invoice / PO</button>
        <button class="btn btn-secondary btn-sm btn-admin-ship-order" style="padding: 2px 8px; font-size:0.75rem; border-color: var(--success); color: var(--success);" data-id="${o.id}" ${o.status === 'Shipped' || o.status === 'Delivered' ? 'disabled' : ''}>Ship</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  content.querySelectorAll('.btn-admin-view-docs').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const order = STATE.orders.find(o => o.id === e.target.dataset.id);
      openInvoiceAndPOModal(order);
    });
  });

  content.querySelectorAll('.btn-admin-ship-order').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const order = STATE.orders.find(o => o.id === e.target.dataset.id);
      order.status = "Shipped";
      saveStore();
      renderAdminOrders(content);
      showToast(`Order ${order.id} status updated to Shipped.`);
    });
  });
}

function renderAdminBulkImport(content) {
  content.innerHTML = `
    <h3 style="margin-bottom:1rem;">Bulk Import via Excel / JSON</h3>
    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:1.5rem;">
      Simulate a wholesale spreadsheet import. Paste the product list array JSON format below to import multiple items.
    </p>

    <div class="form-group">
      <label class="form-label">Excel JSON Format Payload</label>
      <textarea class="form-control" id="bulk-import-json" rows="10" placeholder="Paste array of products..."></textarea>
    </div>

    <div style="display:flex; gap:1rem;">
      <button class="btn btn-primary" id="btn-admin-import-action">Execute Import</button>
      <button class="btn btn-secondary" id="btn-admin-import-template">Insert Sample Template</button>
    </div>
  `;

  document.getElementById('btn-admin-import-template').addEventListener('click', () => {
    const template = [
      {
        "id": "prod-bulk-sample",
        "name": "Heavy Duty Armoured Power Cable (3 Core 35 Sq.mm)",
        "category": "wiring-components",
        "brand": "Finolex",
        "supplierId": "sup-polycab",
        "image": "https://images.unsplash.com/photo-1617791160536-598cf32026fb?w=500",
        "moq": 20,
        "deliveryDays": 6,
        "certifications": ["BIS", "ISO 9001"],
        "description": "Premium industrial grade double-sheathed copper armoured wiring cable.",
        "specifications": {
          "Cores": "3 Core",
          "Thickness": "35 Sq.mm",
          "Voltage": "1100V",
          "Length": "100m Roll"
        },
        "priceTiers": [
          {"minQty": 20, "maxQty": 50, "price": 28000},
          {"minQty": 51, "maxQty": null, "price": 26000}
        ],
        "fixedPrice": true
      }
    ];
    document.getElementById('bulk-import-json').value = JSON.stringify(template, null, 2);
  });

  document.getElementById('btn-admin-import-action').addEventListener('click', () => {
    const txt = document.getElementById('bulk-import-json').value.trim();
    if (!txt) {
      showToast("Please insert a valid import payload.");
      return;
    }

    try {
      const items = JSON.parse(txt);
      if (!Array.isArray(items)) {
        showToast("Payload must be a JSON array.");
        return;
      }

      // Add to products
      items.forEach(item => {
        // Simple safety validations
        if (!item.id || !item.name || !item.priceTiers) {
          throw new Error("Missing critical keys: id, name, or priceTiers");
        }
        
        // Remove existing if matching ID
        STATE.products = STATE.products.filter(p => p.id !== item.id);
        STATE.products.unshift(item);
      });

      saveStore();
      showToast(`Successfully imported ${items.length} product(s) into database.`);
      document.getElementById('bulk-import-json').value = '';
    } catch(err) {
      showToast(`Import Error: ${err.message}`);
    }
  });
}

// ----------------------------------------------------
// 8. SUPPLIER PANEL VIEW RENDER
// ----------------------------------------------------
function renderSupplierDashboard(container) {
  container.innerHTML = `
    <h1 class="section-title" style="margin-bottom: 2rem;">⚡ Manufacturer & Supplier Panel</h1>
    <div class="admin-grid">
      
      <!-- Supplier Sidebar Navigation -->
      <aside class="admin-sidebar-nav">
        <div class="admin-nav-item ${STATE.activeSupplierTab === 'catalog' ? 'active' : ''}" id="sup-tab-catalog">My Catalog & Pricing</div>
        <div class="admin-nav-item ${STATE.activeSupplierTab === 'leads' ? 'active' : ''}" id="sup-tab-leads">RFQ Leads Dashboard</div>
        <div class="admin-nav-item ${STATE.activeSupplierTab === 'fulfillment' ? 'active' : ''}" id="sup-tab-orders">Fulfillment Dashboard</div>
      </aside>

      <!-- Content Area -->
      <div id="supplier-tab-content-area"></div>
      
    </div>
  `;

  const tabs = {
    catalog: document.getElementById('sup-tab-catalog'),
    leads: document.getElementById('sup-tab-leads'),
    fulfillment: document.getElementById('sup-tab-orders')
  };

  const setTab = (tabName) => {
    STATE.activeSupplierTab = tabName;
    Object.keys(tabs).forEach(k => tabs[k].classList.remove('active'));
    tabs[tabName].classList.add('active');

    const contentArea = document.getElementById('supplier-tab-content-area');
    
    if (tabName === 'catalog') {
      renderSupplierCatalog(contentArea);
    } else if (tabName === 'leads') {
      renderSupplierLeads(contentArea);
    } else if (tabName === 'fulfillment') {
      renderSupplierFulfillment(contentArea);
    }
  };

  Object.entries(tabs).forEach(([k, el]) => {
    el.addEventListener('click', () => setTab(k));
  });

  setTab(STATE.activeSupplierTab);
}

function renderSupplierCatalog(content) {
  // Let's filter products belonging to Delta Power Solutions (sup-delta) as default logged supplier
  const loggedSupplierId = 'sup-delta';
  const myProducts = STATE.products.filter(p => p.supplierId === loggedSupplierId);

  content.innerHTML = `
    <div style="display:flex; justify-content:space-between; margin-bottom:1.5rem; align-items:center;">
      <h3 style="margin:0;">Your Wholesale Catalog</h3>
      <button class="btn btn-primary btn-sm" id="btn-sup-add-product">＋ Add New Product</button>
    </div>

    <div class="data-table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>Product ID</th>
            <th>Product Name</th>
            <th>Min MOQ</th>
            <th>Max Starting Price</th>
            <th>Min Bulk Price</th>
            <th>Fulfillment Mode</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${myProducts.map(p => `
            <tr>
              <td><strong>${p.id}</strong></td>
              <td>${p.name}</td>
              <td>${p.moq} units</td>
              <td>₹${p.priceTiers[0].price.toLocaleString()}</td>
              <td>₹${p.priceTiers[p.priceTiers.length - 1].price.toLocaleString()}</td>
              <td>${p.fixedPrice ? 'Direct checkout' : 'RFQ Inquiry'}</td>
              <td>
                <button class="btn btn-secondary btn-sm btn-sup-edit-prod" style="padding: 2px 8px; font-size:0.75rem;" data-id="${p.id}">Edit</button>
              </td>
            </tr>
          `).join('')}
          ${myProducts.length === 0 ? '<tr><td colspan="7" style="text-align:center;">No products listed yet.</td></tr>' : ''}
        </tbody>
      </table>
    </div>
  `;

  document.getElementById('btn-sup-add-product').addEventListener('click', () => {
    openProductFormModal(null, loggedSupplierId);
  });

  content.querySelectorAll('.btn-sup-edit-prod').forEach(btn => {
    btn.addEventListener('click', (e) => {
      openProductFormModal(e.target.dataset.id, loggedSupplierId);
    });
  });
}

function renderSupplierLeads(content) {
  // Default logged supplier: sup-delta. Delta offers EV Chargers mostly.
  content.innerHTML = `
    <h3 style="margin-bottom:1rem;">Verified Buyer Requests (RFQ)</h3>
    <p style="color:var(--text-muted); font-size:0.85rem; margin-bottom:1.5rem;">
      Below are the latest RFQ requirement leads posted by bulk purchasers. View lead scores and submit direct pricing offers.
    </p>

    <div class="data-table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>RFQ ID</th>
            <th>Requirement</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Destination</th>
            <th>Lead Score</th>
            <th>My Quote Offer</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="sup-table-rfq-tbody"></tbody>
      </table>
    </div>
  `;

  const tbody = document.getElementById('sup-table-rfq-tbody');
  const loggedSupplierId = 'sup-delta';

  STATE.rfqs.forEach(rfq => {
    // Find quote from this supplier
    const myQuote = rfq.quotes.find(q => q.supplierId === loggedSupplierId);
    const cat = STATE.categories.find(c => c.id === rfq.category);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${rfq.id}</strong></td>
      <td>
        <span style="font-weight:700;">${rfq.productName}</span>
        <div style="font-size:0.75rem; color: var(--text-muted); margin-top:0.25rem;">Deadline: ${new Date(rfq.deadline).toLocaleDateString()}</div>
      </td>
      <td>${cat ? cat.name : rfq.category}</td>
      <td>${rfq.quantity} units</td>
      <td>${rfq.location}</td>
      <td><span class="score-pill ${rfq.leadScore.toLowerCase()}">${rfq.leadScore}</span></td>
      <td>
        ${myQuote ? `₹${myQuote.pricePerUnit.toLocaleString()} / unit <span class="status-pill accepted" style="padding:1px 4px; font-size:0.6rem;">${myQuote.status}</span>` : '<span style="color:var(--text-muted);">None</span>'}
      </td>
      <td>
        <button class="btn btn-primary btn-sm btn-sup-quote-lead" style="padding: 4px 8px; font-size:0.75rem;" data-id="${rfq.id}">
          ${myQuote ? 'Edit Offer' : 'Submit Offer'}
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  content.querySelectorAll('.btn-sup-quote-lead').forEach(btn => {
    btn.addEventListener('click', (e) => {
      openSubmitQuoteModal(e.target.dataset.id, loggedSupplierId);
    });
  });
}

function renderSupplierFulfillment(content) {
  const loggedSupplierId = 'sup-delta';
  const myOrders = STATE.orders.filter(o => o.supplierId === loggedSupplierId);

  content.innerHTML = `
    <h3 style="margin-bottom:1.5rem;">Your Dispatch & Order Board</h3>
    
    <div class="data-table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Date</th>
            <th>Buyer Name</th>
            <th>Product Name</th>
            <th>Qty</th>
            <th>Grand Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${myOrders.map(o => `
            <tr>
              <td><strong>${o.id}</strong></td>
              <td>${new Date(o.date).toLocaleDateString()}</td>
              <td>${o.buyerName}</td>
              <td>${o.productName}</td>
              <td>${o.quantity} units</td>
              <td>₹${o.totalPrice.toLocaleString()}</td>
              <td><span class="status-pill ${o.status.toLowerCase()}">${o.status}</span></td>
              <td>
                <button class="btn btn-secondary btn-sm btn-sup-dispatch" style="padding: 2px 8px; font-size: 0.75rem;" data-id="${o.id}" ${o.status === 'Shipped' || o.status === 'Delivered' ? 'disabled' : ''}>Mark Shipped</button>
              </td>
            </tr>
          `).join('')}
          ${myOrders.length === 0 ? '<tr><td colspan="8" style="text-align:center;">No direct checkouts yet.</td></tr>' : ''}
        </tbody>
      </table>
    </div>
  `;

  content.querySelectorAll('.btn-sup-dispatch').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const order = STATE.orders.find(o => o.id === e.target.dataset.id);
      order.status = "Shipped";
      saveStore();
      renderSupplierFulfillment(content);
      showToast(`Order ${order.id} marked as Shipped.`);
    });
  });
}

// ----------------------------------------------------
// POPUPS / MODALS LOGIC
// ----------------------------------------------------
const modal = document.getElementById('global-modal');
const modalBody = document.getElementById('modal-body-content');
const modalClose = document.getElementById('btn-close-modal');

const closeModal = () => {
  modal.classList.remove('active');
};
modalClose.addEventListener('click', closeModal);

// 1. RFQ Submit Success Modal
function openRFQSuccessModal(rfq) {
  modalBody.innerHTML = `
    <div style="text-align:center; padding: 1rem 0;">
      <span style="font-size: 4rem; color: var(--accent-ev);">✓</span>
      <h2 style="margin: 1rem 0 0.5rem 0;">RFQ Posted Successfully!</h2>
      <p style="color:var(--text-muted); font-size: 0.9rem; margin-bottom: 2rem;">
        Your requirement <strong>"${rfq.productName}"</strong> has been broadcasted to verified matching manufacturers.
      </p>

      <div style="background: var(--bg-input); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 1rem; text-align: left; margin-bottom: 2rem; font-size: 0.85rem;">
        <div style="margin-bottom: 0.5rem;"><strong>RFQ Reference:</strong> ${rfq.id}</div>
        <div style="margin-bottom: 0.5rem;"><strong>Lead Score Assigned:</strong> <span class="score-pill ${rfq.leadScore.toLowerCase()}">${rfq.leadScore}</span></div>
        <div style="margin-bottom: 0.5rem;"><strong>Assigned Manager:</strong> ${rfq.assignedManager}</div>
        <div><strong>Expected Response:</strong> Within 24 Hours</div>
      </div>

      <div style="display:flex; gap:1rem; justify-content:center;">
        <button class="btn btn-primary" id="btn-success-modal-dashboard">Track in Supplier Leads</button>
        <button class="btn btn-secondary" id="btn-success-modal-close">Back to Home</button>
      </div>
    </div>
  `;
  
  modal.classList.add('active');

  document.getElementById('btn-success-modal-dashboard').addEventListener('click', () => {
    closeModal();
    // switch to supplier mode and view leads
    document.getElementById('btn-role-supplier').click();
  });

  document.getElementById('btn-success-modal-close').addEventListener('click', () => {
    closeModal();
    navigateTo('home');
  });
}

// 2. Invoice and PO Generator Modal
function openInvoiceAndPOModal(order) {
  const invoiceNum = order.invoiceUrl.split('.')[0].toUpperCase();
  const poNum = order.poUrl.split('.')[0].toUpperCase();

  modalBody.innerHTML = `
    <div style="padding: 0.5rem 0;">
      <h2 style="margin-bottom: 1rem; display:flex; justify-content:space-between; align-items:center;">
        <span>📜 Transaction Documents</span>
        <button class="btn btn-secondary btn-sm" id="btn-print-docs">🖨️ Print</button>
      </h2>

      <!-- Tab header inside modal -->
      <div class="tab-nav" style="margin-bottom: 1.5rem;">
        <button class="tab-btn active" id="btn-modal-tab-invoice">GST TAX INVOICE</button>
        <button class="tab-btn" id="btn-modal-tab-po">PURCHASE ORDER (PO)</button>
      </div>

      <!-- Content area -->
      <div id="modal-doc-viewer-area"></div>
      
      <div style="display:flex; justify-content:flex-end; gap:1rem; margin-top:2rem;">
        <button class="btn btn-secondary" id="btn-close-invoice-modal">Close</button>
        <button class="btn btn-primary" id="btn-continue-checkout-success">Done</button>
      </div>
    </div>
  `;

  const renderInvoice = () => {
    const viewer = document.getElementById('modal-doc-viewer-area');
    viewer.innerHTML = `
      <div class="doc-canvas">
========================================================================
                      GST TAX INVOICE
========================================================================
Invoice No: ${invoiceNum}                   Date: ${new Date(order.date).toLocaleDateString()}
Supplier:                                 Buyer:
${order.supplierName}                  ${order.buyerName}
GSTIN: ${SUPPLIERS.find(s => s.id === order.supplierId)?.gstin || '27BBBBB2222B2Z2'}                    GSTIN: ${order.buyerGstin}
Origin: ${SUPPLIERS.find(s => s.id === order.supplierId)?.location || 'India'}                Destination: ${order.buyerLocation}
------------------------------------------------------------------------
Product Description           Qty      Unit Rate (₹)     Subtotal (₹)
------------------------------------------------------------------------
${order.productName.substring(0, 26)}...
                              ${order.quantity}        ${order.unitPrice.toLocaleString()}          ${order.subtotal.toLocaleString()}

------------------------------------------------------------------------
                                       Items Subtotal: ₹${order.subtotal.toLocaleString()}
                                       Bulk Discount:  -₹${(order.subtotal * 0.05).toLocaleString()} (if applicable)
                                       GST (18% tax):  ₹${order.gstAmount.toLocaleString()}
                                       Logistics:      ₹${order.shippingCost.toLocaleString()}
                                       ---------------------------------
                                       GRAND TOTAL:    ₹${order.totalPrice.toLocaleString()}
========================================================================
Payment Status: PAID via ${order.paymentMethod}
Authorized Signatory: SmartElectro B2B Network (Digitally Signed)
========================================================================
      </div>
    `;
  };

  const renderPO = () => {
    const viewer = document.getElementById('modal-doc-viewer-area');
    viewer.innerHTML = `
      <div class="doc-canvas">
========================================================================
                      PURCHASE ORDER (PO)
========================================================================
PO Reference: ${poNum}                       Date: ${new Date(order.date).toLocaleDateString()}
To Supplier:                              From Buyer:
${order.supplierName}                  ${order.buyerName}
GSTIN: ${SUPPLIERS.find(s => s.id === order.supplierId)?.gstin || '27BBBBB2222B2Z2'}                    GSTIN: ${order.buyerGstin}
------------------------------------------------------------------------
We are pleased to place this purchase order for the following B2B units:

Product: ${order.productName}
Quantity: ${order.quantity} units
Proposed Delivery Speed: ${order.shippingCost > 5000 ? 'Priority Freight' : 'Standard Cargo'}
Estimated Dispatch Date: ${new Date(new Date(order.date).getTime() + (5 * 24 * 60 * 60 * 1000)).toLocaleDateString()}

Billing terms: Payments settled under B2B terms (${order.paymentMethod})
Shipping terms: DAP (Delivered At Place)
Authorized By: Purchasing Manager, ${order.buyerName}
========================================================================
      </div>
    `;
  };

  modal.classList.add('active');
  renderInvoice();

  const tabInvoice = document.getElementById('btn-modal-tab-invoice');
  const tabPo = document.getElementById('btn-modal-tab-po');

  tabInvoice.addEventListener('click', () => {
    tabInvoice.classList.add('active');
    tabPo.classList.remove('active');
    renderInvoice();
  });

  tabPo.addEventListener('click', () => {
    tabPo.classList.add('active');
    tabInvoice.classList.remove('active');
    renderPO();
  });

  document.getElementById('btn-print-docs').addEventListener('click', () => {
    window.print();
  });

  const doneActions = () => {
    closeModal();
    navigateTo('home');
    showToast("Checkout finalized. Documents saved in orders ledger.");
  };

  document.getElementById('btn-close-invoice-modal').addEventListener('click', doneActions);
  document.getElementById('btn-continue-checkout-success').addEventListener('click', doneActions);
}

// 3. Product Add / Edit Modal (Admin & Supplier)
function openProductFormModal(productId = null, supplierId = null) {
  const isEdit = !!productId;
  const product = isEdit ? STATE.products.find(p => p.id === productId) : null;

  modalBody.innerHTML = `
    <h3>${isEdit ? '✏️ Edit Product Details' : '📦 List New Product'}</h3>
    <form id="modal-product-form" style="margin-top:1.5rem;">
      <div class="form-group">
        <label class="form-label">Product Name</label>
        <input type="text" class="form-control" id="m-prod-name" value="${product ? product.name : ''}" required>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Brand</label>
          <input type="text" class="form-control" id="m-prod-brand" value="${product ? product.brand : ''}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Category</label>
          <select class="form-control" id="m-prod-cat" required>
            ${STATE.categories.map(c => `
              <option value="${c.id}" ${product && product.category === c.id ? 'selected' : ''}>${c.name}</option>
            `).join('')}
          </select>
        </div>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">MOQ (Units)</label>
          <input type="number" class="form-control" id="m-prod-moq" value="${product ? product.moq : 5}" min="1" required>
        </div>
        <div class="form-group">
          <label class="form-label">Starting Unit Price (₹)</label>
          <input type="number" class="form-control" id="m-prod-price" value="${product ? product.priceTiers[0].price : 20000}" min="1" required>
        </div>
      </div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Image URL</label>
          <input type="text" class="form-control" id="m-prod-img" value="${product ? product.image : 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=500'}">
        </div>
        <div class="form-group">
          <label class="form-label">Fulfillment Mode</label>
          <select class="form-control" id="m-prod-mode">
            <option value="direct" ${product && product.fixedPrice ? 'selected' : ''}>Direct Checkout</option>
            <option value="rfq" ${product && !product.fixedPrice ? 'selected' : ''}>RFQ Required</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Product Specs JSON</label>
        <textarea class="form-control" id="m-prod-specs" rows="3" placeholder="Key value specifications object...">${product ? JSON.stringify(product.specifications, null, 2) : '{\n  "Voltage": "230V AC",\n  "Power": "10kW",\n  "Warranty": "2 Years"\n}'}</textarea>
      </div>

      <button type="submit" class="btn btn-primary" style="width:100%; margin-top: 1rem;">
        ${isEdit ? 'Save Changes' : 'Publish Product'}
      </button>
    </form>
  `;

  modal.classList.add('active');

  document.getElementById('modal-product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('m-prod-name').value;
    const brand = document.getElementById('m-prod-brand').value;
    const cat = document.getElementById('m-prod-cat').value;
    const moq = parseInt(document.getElementById('m-prod-moq').value);
    const startingPrice = parseInt(document.getElementById('m-prod-price').value);
    const img = document.getElementById('m-prod-img').value;
    const mode = document.getElementById('m-prod-mode').value;
    let specs = {};
    try {
      specs = JSON.parse(document.getElementById('m-prod-specs').value);
    } catch(err) {
      showToast("Invalid specifications JSON. Storing basic layout.");
      specs = { "Power": "Standard" };
    }

    const priceTiers = [
      { minQty: moq, maxQty: moq + 10, price: startingPrice },
      { minQty: moq + 11, maxQty: null, price: Math.round(startingPrice * 0.9) }
    ];

    if (isEdit) {
      product.name = name;
      product.brand = brand;
      product.category = cat;
      product.moq = moq;
      product.priceTiers = priceTiers;
      product.image = img;
      product.fixedPrice = (mode === 'direct');
      product.specifications = specs;
    } else {
      const newProd = {
        id: `prod-${Math.floor(1000 + Math.random() * 9000)}`,
        name,
        brand,
        category: cat,
        supplierId: supplierId || 'sup-delta', // Delta default
        image: img,
        videoUrl: '',
        moq,
        deliveryDays: 5,
        certifications: ["CE", "BIS"],
        description: "Freshly listed wholesale components.",
        specifications: specs,
        priceTiers,
        fixedPrice: (mode === 'direct')
      };
      STATE.products.unshift(newProd);
    }

    saveStore();
    closeModal();
    
    // Refresh current view
    if (STATE.currentView === 'admin') {
      renderAdmin(document.getElementById('app-view-container'));
    } else if (STATE.currentView === 'supplier-panel') {
      renderSupplierDashboard(document.getElementById('app-view-container'));
    } else {
      navigateTo(STATE.currentView, STATE.viewParams);
    }

    showToast(isEdit ? "Product saved successfully." : "New product published successfully.");
  });
}

// 4. Submit Quote Offer Modal (Supplier Panel)
function openSubmitQuoteModal(rfqId, supplierId) {
  const rfq = STATE.rfqs.find(r => r.id === rfqId);
  if (!rfq) return;

  const existingQuote = rfq.quotes.find(q => q.supplierId === supplierId);

  modalBody.innerHTML = `
    <h3>💬 Submit Quote for Lead ${rfq.id}</h3>
    <p style="color:var(--text-muted); font-size: 0.8rem; margin: 0.5rem 0 1.5rem 0;">
      Target: <strong>${rfq.quantity} units</strong> of ${rfq.productName} for ${rfq.location}.
    </p>

    <form id="modal-submit-quote-form">
      <div class="form-group">
        <label class="form-label">Price Per Unit (₹)</label>
        <input type="number" class="form-control" id="m-quote-price" value="${existingQuote ? existingQuote.pricePerUnit : 450000}" required>
      </div>

      <div class="form-group">
        <label class="form-label">Lead Production Timeline (Days to Dispatch)</label>
        <input type="number" class="form-control" id="m-quote-timeline" value="${existingQuote ? existingQuote.timelineDays : 10}" required>
      </div>

      <div class="form-group">
        <label class="form-label">Payment Terms & Inclusions</label>
        <textarea class="form-control" id="m-quote-terms" rows="4" required>${existingQuote ? existingQuote.terms : '50% Advance payment, 50% upon delivery dispatch. Includes standard 2 years manufacturer warranty. Shipping cargo rates included.'}</textarea>
      </div>

      <button type="submit" class="btn btn-primary" style="width:100%; margin-top: 1rem;">
        Send Bid Offer
      </button>
    </form>
  `;

  modal.classList.add('active');

  document.getElementById('modal-submit-quote-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const price = parseInt(document.getElementById('m-quote-price').value);
    const timeline = parseInt(document.getElementById('m-quote-timeline').value);
    const terms = document.getElementById('m-quote-terms').value;

    const offer = {
      supplierId,
      pricePerUnit: price,
      totalQuote: price * rfq.quantity,
      timelineDays: timeline,
      terms,
      date: new Date().toISOString(),
      status: "Pending Review"
    };

    // Remove existing
    rfq.quotes = rfq.quotes.filter(q => q.supplierId !== supplierId);
    rfq.quotes.push(offer);
    rfq.status = 'Quoted';

    saveStore();
    closeModal();
    
    // Refresh supplier leads dashboard
    if (STATE.currentView === 'supplier-panel') {
      renderSupplierDashboard(document.getElementById('app-view-container'));
    }

    showToast("Bid offer submitted successfully. Buyer has been notified.");
  });
}

// 5. General Quote Request Modal (Buyer detail page shortcut)
function openQuoteModal(productId) {
  const prod = STATE.products.find(p => p.id === productId);
  if (!prod) return;

  modalBody.innerHTML = `
    <h3>📩 Request Custom B2B Quote</h3>
    <p style="color:var(--text-muted); font-size:0.8rem; margin:0.5rem 0 1.5rem 0;">
      Submit customized requirements for <strong>${prod.name}</strong>.
    </p>

    <form id="modal-rfq-shortcut-form">
      <div class="form-group">
        <label class="form-label">Quantity Required (MOQ: ${prod.moq})</label>
        <input type="number" class="form-control" id="sh-qty" min="${prod.moq}" value="${prod.moq}" required>
      </div>
      
      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">Target Delivery Date</label>
          <input type="date" class="form-control" id="sh-date" required>
        </div>
        <div class="form-group">
          <label class="form-label">Destination State</label>
          <input type="text" class="form-control" id="sh-loc" placeholder="e.g. Pune, Maharashtra" required>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Custom Requirements / OEM Branding</label>
        <textarea class="form-control" id="sh-notes" rows="3" placeholder="Need custom casing color, laser-engraved brand logo, extra cables, etc..."></textarea>
      </div>

      <button type="submit" class="btn btn-accent" style="width:100%; margin-top:1rem;">Submit Quote Request</button>
    </form>
  `;

  modal.classList.add('active');

  document.getElementById('modal-rfq-shortcut-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const qty = parseInt(document.getElementById('sh-qty').value);
    const deadline = document.getElementById('sh-date').value;
    const loc = document.getElementById('sh-loc').value;
    const notes = document.getElementById('sh-notes').value;

    const newRfq = {
      id: `rfq-${Math.floor(100 + Math.random() * 900)}`,
      productName: `${prod.name} (Custom Quote Request)`,
      category: prod.category,
      quantity: qty,
      location: loc,
      deadline,
      status: "Open",
      leadScore: qty >= 15 ? 'Hot' : 'Warm',
      assignedManager: "Aman Sharma",
      notes: notes || "Direct inquiry from product details page.",
      timestamp: new Date().toISOString(),
      docUrl: '',
      quotes: []
    };

    STATE.rfqs.unshift(newRfq);
    saveStore();
    closeModal();
    openRFQSuccessModal(newRfq);
  });
}

// 6. Direct Inquiry / Contact Supplier Modal (Supplier profile shortcut)
function openInquiryModal(supplier) {
  modalBody.innerHTML = `
    <h3>✉️ Direct Inquiry to ${supplier.name}</h3>
    <form id="modal-direct-inquiry-form" style="margin-top:1.5rem;">
      <div class="form-group">
        <label class="form-label">Message / Details Required</label>
        <textarea class="form-control" id="m-inq-msg" rows="5" placeholder="State your query regarding wholesale pricing, OEM compatibility, factory standards..." required></textarea>
      </div>
      <button type="submit" class="btn btn-primary" style="width:100%;">Send Inquiry</button>
    </form>
  `;

  modal.classList.add('active');
  document.getElementById('modal-direct-inquiry-form').addEventListener('submit', (e) => {
    e.preventDefault();
    closeModal();
    showToast(`Inquiry dispatched to ${supplier.name}. They will respond on your registered B2B email.`);
  });
}

// ----------------------------------------------------
// LIVE SEARCH SUGGESTIONS
// ----------------------------------------------------
function setupLiveSearch() {
  const searchInput = document.getElementById('global-search-input');
  const suggestBox = document.getElementById('search-suggest-dropdown');

  if (!searchInput || !suggestBox) return;

  searchInput.addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase().trim();
    if (!val) {
      suggestBox.innerHTML = '';
      suggestBox.style.display = 'none';
      return;
    }

    // Filter categories & products matching term
    const matchedCats = STATE.categories.filter(c => c.name.toLowerCase().includes(val));
    const matchedProds = STATE.products.filter(p => p.name.toLowerCase().includes(val) || p.brand.toLowerCase().includes(val));

    if (matchedCats.length === 0 && matchedProds.length === 0) {
      suggestBox.innerHTML = `<div style="padding: 1rem; color:var(--text-muted); font-size:0.85rem;">No results matching "${val}"</div>`;
      suggestBox.style.display = 'block';
      return;
    }

    suggestBox.innerHTML = '';
    suggestBox.style.display = 'block';

    if (matchedCats.length > 0) {
      const sec = document.createElement('div');
      sec.className = 'suggest-section';
      sec.innerHTML = `<div class="suggest-section-title">Product Categories</div>`;
      matchedCats.forEach(cat => {
        const item = document.createElement('div');
        item.className = 'suggest-item';
        item.innerHTML = `<span class="suggest-item-icon">${cat.icon}</span> <span>${cat.name}</span>`;
        item.addEventListener('click', () => {
          navigateTo('category', cat.id);
          searchInput.value = '';
          suggestBox.style.display = 'none';
        });
        sec.appendChild(item);
      });
      suggestBox.appendChild(sec);
    }

    if (matchedProds.length > 0) {
      const sec = document.createElement('div');
      sec.className = 'suggest-section';
      sec.innerHTML = `<div class="suggest-section-title">Wholesale Products</div>`;
      matchedProds.slice(0, 5).forEach(prod => {
        const item = document.createElement('div');
        item.className = 'suggest-item';
        item.innerHTML = `
          <span>📦</span>
          <div>
            <div style="font-weight:600;">${prod.name}</div>
            <div style="font-size:0.7rem; color: var(--text-muted);">${prod.brand} • MOQ: ${prod.moq}</div>
          </div>
        `;
        item.addEventListener('click', () => {
          navigateTo('product', prod.id);
          searchInput.value = '';
          suggestBox.style.display = 'none';
        });
        sec.appendChild(item);
      });
      suggestBox.appendChild(sec);
    }
  });

  // Hide suggestion box on click outside
  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !suggestBox.contains(e.target)) {
      suggestBox.style.display = 'none';
    }
  });
}

// ----------------------------------------------------
// THEME & CORE INTERACTION BINDINGS
// ----------------------------------------------------
function bindCoreEvents() {
  // Navigation
  document.getElementById('btn-nav-home').addEventListener('click', () => navigateTo('home'));
  document.getElementById('btn-link-marketplace').addEventListener('click', () => navigateTo('home'));
  document.getElementById('btn-link-rfq').addEventListener('click', () => navigateTo('rfq'));
  document.getElementById('btn-nav-cart').addEventListener('click', () => navigateTo('cart'));

  // Footer navigation shortcuts
  document.querySelectorAll('.cat-footer-link').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo('category', el.dataset.cat);
    });
  });

  document.getElementById('footer-btn-rfq').addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('rfq');
  });

  document.getElementById('footer-btn-verify').addEventListener('click', (e) => {
    e.preventDefault();
    showToast("SmartElectro enforces GST validation for credit checkout. Access the cart page to test.");
  });

  document.getElementById('footer-btn-supplier-join').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('btn-role-supplier').click();
  });

  document.getElementById('footer-btn-admin').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('btn-role-admin').click();
  });

  // Role selections
  const roleButtons = {
    buyer: document.getElementById('btn-role-buyer'),
    supplier: document.getElementById('btn-role-supplier'),
    admin: document.getElementById('btn-role-admin')
  };

  const switchRole = (role) => {
    STATE.currentRole = role;
    Object.values(roleButtons).forEach(btn => btn.classList.remove('active'));
    roleButtons[role].classList.add('active');

    if (role === 'buyer') {
      navigateTo('home');
    } else if (role === 'supplier') {
      navigateTo('supplier-panel');
    } else if (role === 'admin') {
      navigateTo('admin');
    }
  };

  Object.entries(roleButtons).forEach(([role, btn]) => {
    btn.addEventListener('click', () => switchRole(role));
  });

  // Theme Toggle
  const themeBtn = document.getElementById('btn-theme-toggle');
  themeBtn.addEventListener('click', () => {
    const isDark = STATE.currentTheme === 'dark';
    STATE.currentTheme = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', STATE.currentTheme);
    themeBtn.textContent = isDark ? '🌙' : '☀️';
    localStorage.setItem('se_theme', STATE.currentTheme);
  });
}

// App Kick-off
document.addEventListener('DOMContentLoaded', () => {
  initStore();
  bindCoreEvents();
  setupLiveSearch();
  navigateTo('home');
});

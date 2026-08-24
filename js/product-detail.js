document.addEventListener('DOMContentLoaded', () => {
  // Parse ID from URL
  const params = new URLSearchParams(window.location.search);
  const productId = parseInt(params.get('id')) || 1;

  // Find product from products array (loaded from js/products.js)
  const product = products.find(p => p.id === productId) || products[0];

  // Set Page Title
  document.title = `${product.name} — IDOSTEM LABS`;

  // Populate Breadcrumb
  const bcCat = document.getElementById('breadcrumb-category');
  const bcTitle = document.getElementById('breadcrumb-title');
  if (bcCat) bcCat.innerText = product.category.toUpperCase();
  if (bcTitle) bcTitle.innerText = product.name;

  // Populate Left Gallery
  const mainImg = document.getElementById('main-product-img');
  const thumbsContainer = document.getElementById('gallery-thumbs');

  if (mainImg) {
    mainImg.src = product.image;
    mainImg.alt = product.name;
  }

  // Create 4 gallery thumbnails (using product.image + variation thumbnails)
  if (thumbsContainer) {
    const thumbImages = [
      product.image,
      'assets/images/real_students_building_robocar.jpg',
      'assets/images/real_robotics_lab_workshop.jpg',
      'assets/images/real_students_drone_flight.jpg'
    ];

    thumbsContainer.innerHTML = '';
    thumbImages.forEach((imgSrc, idx) => {
      const btn = document.createElement('button');
      btn.className = `thumb-btn ${idx === 0 ? 'active' : ''}`;
      btn.innerHTML = `<img src="${imgSrc}" alt="Thumbnail ${idx + 1}">`;
      btn.onclick = () => {
        document.querySelectorAll('.thumb-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (mainImg) mainImg.src = imgSrc;
      };
      thumbsContainer.appendChild(btn);
    });
  }

  // Populate Main Details
  const tagEl = document.getElementById('detail-tag');
  const titleEl = document.getElementById('detail-title');
  const priceEl = document.getElementById('detail-price');
  const mrpEl = document.getElementById('detail-mrp');
  const discountEl = document.getElementById('detail-discount');
  const highlightsEl = document.getElementById('detail-highlights');

  if (tagEl) tagEl.innerText = `${product.tag.toUpperCase()} • ${product.age.toUpperCase()}`;
  if (titleEl) titleEl.innerText = product.name;
  if (priceEl) priceEl.innerText = `₹${product.price.toLocaleString()}`;
  if (mrpEl) mrpEl.innerText = `₹${product.origPrice.toLocaleString()}`;
  if (discountEl) discountEl.innerText = product.discount;

  // Populate Highlights Grid
  if (highlightsEl) {
    const defaultHL = [
      'No Soldering Required — 100% Safe',
      'HD Video Masterclass Course Included',
      '1-Year Hardware Replacement Guarantee',
      'Free Express Pan-India Delivery',
      'NEP 2020 Aligned STEM Certificate',
      'Dedicated WhatsApp Mentor Support'
    ];
    const items = (product.highlights && product.highlights.length) ? product.highlights : defaultHL;
    highlightsEl.innerHTML = items.map(item => `
      <div class="highlight-card">
        <span class="check">✓</span>
        <span>${item}</span>
      </div>
    `).join('');
  }

  // Populate Specifications Table
  const specsBody = document.getElementById('specs-table-body');
  if (specsBody) {
    const specs = [
      { key: 'Target Age & Grade', val: product.age },
      { key: 'Category', val: product.category.toUpperCase() },
      { key: 'Assembly Difficulty', val: 'Beginner to Intermediate (Plug & Play)' },
      { key: 'Programming Languages', val: 'Block Coding, Arduino C++, Python' },
      { key: 'Power Requirement', val: 'Rechargeable Li-ion / 9V Battery (Included)' },
      { key: 'Microcontroller', val: product.category === 'drone' ? 'F3 / Pixhawk Flight Controller' : 'Arduino UNO R3 / ESP32 Dev Board' },
      { key: 'Warranty & Support', val: '1 Year Full Component Replacement Warranty' },
      { key: 'In the Box', val: product.desc }
    ];
    specsBody.innerHTML = specs.map(s => `
      <tr>
        <td>${s.key}</td>
        <td style="color:var(--text-primary);font-weight:500;">${s.val}</td>
      </tr>
    `).join('');
  }

  // Bind Action Buttons
  const addCartBtn = document.getElementById('detail-add-cart');
  const buyNowBtn = document.getElementById('detail-buy-now');

  if (addCartBtn) {
    addCartBtn.onclick = () => {
      openCheckout(product.name, product.price, product.image);
    };
  }

  if (buyNowBtn) {
    buyNowBtn.onclick = () => {
      openCheckout(product.name, product.price, product.image);
    };
  }

  // Render Related Products Carousel / Grid
  const relatedGrid = document.getElementById('related-products-grid');
  if (relatedGrid) {
    const related = products.filter(p => p.id !== product.id).slice(0, 4);
    relatedGrid.innerHTML = '';
    related.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.style.setProperty('--card-border', p.borderColor);
      card.innerHTML = `
        <span class="kit-card-badge" style="background:${p.borderColor};${p.borderColor==='#00f0ff'?'color:#000;':''}">${p.tag} • ${p.age}</span>
        <a href="product-detail.html?id=${p.id}" class="product-image" style="display:block;">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
        </a>
        <div class="product-info">
          <div>
            <h3><a href="product-detail.html?id=${p.id}" style="color:inherit;text-decoration:none;">${p.name}</a></h3>
            <p style="color:var(--text-secondary);font-size:0.87rem;margin-bottom:10px;line-height:1.55;">${p.desc}</p>
          </div>
          <div>
            <div class="price"><span class="kit-original-price">₹${p.origPrice.toLocaleString()}</span> ₹${p.price.toLocaleString()} <span class="kit-discount-percent">${p.discount}</span></div>
            <button class="btn btn-buy" style="width:100%;justify-content:center;" onclick="openCheckout('${p.name.replace(/'/g,"\\'")}',${p.price},'${p.image}')">Add to Cart →</button>
          </div>
        </div>`;
      relatedGrid.appendChild(card);
    });
  }
});

// Pincode Checker Handler
function checkPincode() {
  const pin = document.getElementById('pincode-input')?.value;
  const res = document.getElementById('pincode-result');
  if (!res) return;

  if (pin && pin.trim().length >= 6) {
    res.style.display = 'block';
    res.style.color = 'var(--accent-green)';
    res.innerText = `✓ Pincode ${pin}: Express Delivery Available by Tomorrow | Free Shipping`;
  } else {
    res.style.display = 'block';
    res.style.color = 'var(--accent-pink)';
    res.innerText = 'Please enter a valid 6-digit Pincode';
  }
}

// Tab Switcher Handler
function switchTab(tabId, btnEl) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

  if (btnEl) btnEl.classList.add('active');
  const target = document.getElementById(`tab-${tabId}`);
  if (target) target.classList.add('active');
}

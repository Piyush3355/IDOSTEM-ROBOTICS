// IDOSTEM LABS - Main JavaScript with Premium Scroll Animations, Hero Slider & E-Commerce Modal
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollReveal();
  initStats();
  initMobileMenu();
  initParallax();
  initTiltCards();
  // initCursorGlow(); // disabled for clean professional look
  initSmoothAnchors();
  initHeroSlider();
});

/* ───── NAVBAR ───── */
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 50);
    if (y > 300) {
      navbar.style.transform = y > lastScroll ? 'translateY(-100%)' : 'translateY(0)';
    } else {
      navbar.style.transform = 'translateY(0)';
    }
    lastScroll = y;
  });
  const links = document.querySelectorAll('.nav-links a');
  const current = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) link.classList.add('active');
  });
}

/* ───── MOBILE MENU ───── */
function initMobileMenu() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (!hamburger || !navLinks) return;
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('active');
      document.body.style.overflow = '';
    });
  });
}

/* ───── HERO SLIDER / CAROUSEL ───── */
let currentSlideIndex = 0;
let sliderInterval = null;

function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.dot-indicator');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');

  if (!slides.length) return;

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
      resetSliderTimer();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      resetSliderTimer();
    });
  }

  startSliderTimer();
}

function showSlide(index) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.dot-indicator');
  if (!slides.length) return;

  if (index >= slides.length) currentSlideIndex = 0;
  else if (index < 0) currentSlideIndex = slides.length - 1;
  else currentSlideIndex = index;

  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === currentSlideIndex);
  });

  dots.forEach((dot, i) => {
    dot.classList.toggle('active', i === currentSlideIndex);
  });
}

function nextSlide() {
  showSlide(currentSlideIndex + 1);
}

function prevSlide() {
  showSlide(currentSlideIndex - 1);
}

function goToSlide(index) {
  showSlide(index);
  resetSliderTimer();
}

function startSliderTimer() {
  sliderInterval = setInterval(nextSlide, 4500);
}

function resetSliderTimer() {
  clearInterval(sliderInterval);
  startSliderTimer();
}

/* ───── E-COMMERCE AGE FILTER & CHECKOUT MODAL ───── */
function filterKits(category, buttonEl) {
  const pills = document.querySelectorAll('.age-pill');
  pills.forEach(p => p.classList.remove('active'));
  if (buttonEl) buttonEl.classList.add('active');

  const cards = document.querySelectorAll('#homepage-products-grid .product-card');
  cards.forEach(card => {
    const cat = card.dataset.category || '';
    if (category === 'all' || cat === category) {
      card.style.display = 'flex';
      card.classList.add('revealed');
    } else {
      card.style.display = 'none';
    }
  });
}

let currentCheckoutItem = { title: 'Arduino UNO Starter Kit', price: 999 };

function openCheckout(title, price, image) {
  const modal = document.getElementById('checkout-modal');
  const titleEl = document.getElementById('modal-kit-title');
  const priceEl = document.getElementById('modal-kit-price');

  if (!modal) return;

  currentCheckoutItem = { title, price };
  if (titleEl) titleEl.textContent = title;
  if (priceEl) priceEl.textContent = `₹${price.toLocaleString()}`;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  const modal = document.getElementById('checkout-modal');
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

function selectPayment(el) {
  const chips = document.querySelectorAll('.payment-chip');
  chips.forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
}

async function handleOrderSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('parent-name')?.value || 'Valued Customer';
  const phone = document.getElementById('parent-phone')?.value || '';
  const address = document.getElementById('delivery-address')?.value || '';
  const selectedChip = document.querySelector('.payment-chip.selected');
  const paymentMethod = selectedChip ? selectedChip.innerText.split('/')[0].trim() : 'UPI';

  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = 'Processing Order...';
  }

  try {
    // 1. Create order on backend API
    const response = await fetch('/api/orders/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name,
        phone: phone,
        address: address,
        item_name: currentCheckoutItem.title,
        amount: currentCheckoutItem.price,
        quantity: 1,
        payment_method: paymentMethod
      })
    });

    const data = await response.json();

    if (!data.success) {
      alert('Could not place order. Please try again.');
      if (submitBtn) { submitBtn.disabled = false; submitBtn.innerText = 'Confirm & Complete Order →'; }
      return;
    }

    // 2. Handle Razorpay Gateway vs COD
    if (paymentMethod === 'Cash on Delivery' || data.payment_status === 'COD_CONFIRMED') {
      showOrderReceipt(data);
      closeCheckout();
      e.target.reset();
    } else {
      // Launch Razorpay Payment Gateway (Simulated / SDK)
      if (window.Razorpay) {
        const options = {
          key: data.razorpay_key_id,
          amount: data.amount * 100,
          currency: data.currency,
          name: "IDOSTEM LABS",
          description: data.item_name,
          order_id: data.razorpay_order_id,
          handler: async function (res) {
            await verifyPaymentOnBackend(data.order_id, res.razorpay_payment_id);
            data.payment_status = 'SUCCESS';
            showOrderReceipt(data);
            closeCheckout();
            e.target.reset();
          },
          prefill: {
            name: name,
            contact: phone
          },
          theme: {
            color: "#38bdf8"
          }
        };
        const rzp = new Razorpay(options);
        rzp.open();
      } else {
        // Fallback simulation for live demo without key lock
        setTimeout(async () => {
          await verifyPaymentOnBackend(data.order_id, 'pay_demo_' + Math.floor(Math.random()*1000000));
          data.payment_status = 'SUCCESS';
          showOrderReceipt(data);
          closeCheckout();
          e.target.reset();
        }, 1000);
      }
    }
  } catch (err) {
    console.error('Order submission error:', err);
    alert('Server connection error. Please try again.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = 'Confirm & Complete Order →';
    }
  }
}

async function verifyPaymentOnBackend(orderId, paymentId) {
  try {
    await fetch('/api/orders/verify-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: orderId,
        razorpay_payment_id: paymentId
      })
    });
  } catch (err) {
    console.error('Error verifying payment:', err);
  }
}

function showOrderReceipt(data) {
  let modal = document.getElementById('receipt-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'receipt-modal';
    modal.className = 'modal-overlay';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-box" style="max-width:520px;text-align:center;">
      <div style="width:60px;height:60px;background:rgba(34,197,94,0.15);color:var(--accent-green);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.8rem;margin:0 auto 16px;">✓</div>
      <span class="slide-tag" style="background:rgba(34,197,94,0.15);color:var(--accent-green);">ORDER VERIFIED IN DATABASE</span>
      <h2 style="margin-top:10px;font-size:1.6rem;">Order Confirmed!</h2>
      <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:20px;">Thank you ${data.customer_name}. Your robotics kit order is recorded in IDOSTEM database.</p>
      
      <div style="background:rgba(255,255,255,0.03);border:1px solid var(--glass-border);border-radius:var(--radius-md);padding:18px;text-align:left;font-size:0.9rem;display:flex;flex-direction:column;gap:10px;margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;"><strong>Order ID:</strong> <span style="font-family:var(--font-mono);color:var(--accent-cyan);">${data.order_id}</span></div>
        <div style="display:flex;justify-content:space-between;"><strong>Item Purchased:</strong> <span>${currentCheckoutItem.title}</span></div>
        <div style="display:flex;justify-content:space-between;"><strong>Amount Paid:</strong> <span style="font-family:var(--font-mono);color:var(--accent-green);">₹${data.amount.toLocaleString()}</span></div>
        <div style="display:flex;justify-content:space-between;"><strong>Payment Method:</strong> <span>${data.payment_method}</span></div>
        <div style="display:flex;justify-content:space-between;"><strong>Status:</strong> <span style="color:var(--accent-green);font-weight:700;">${data.payment_status}</span></div>
        <div style="display:flex;justify-content:space-between;"><strong>Est. Delivery:</strong> <span>Pan-India Express (3-4 Days)</span></div>
      </div>

      <button class="btn btn-buy" style="width:100%;justify-content:center;" onclick="document.getElementById('receipt-modal').classList.remove('active')">Continue Browsing Store</button>
    </div>
  `;

  modal.classList.add('active');
}

/* ───── SCROLL REVEAL ENGINE ───── */
function initScrollReveal() {
  const reveals = document.querySelectorAll('[data-reveal]');
  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || 0);
        setTimeout(() => {
          el.classList.add('revealed');
        }, delay);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  reveals.forEach(el => observer.observe(el));
}

/* ───── PARALLAX SCROLL ───── */
function initParallax() {
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (!parallaxEls.length) return;
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    parallaxEls.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.3;
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const offset = (center - window.innerHeight / 2) * speed;
      el.style.transform = `translateY(${offset}px)`;
    });
  }, { passive: true });
}

/* ───── ANIMATED COUNTERS ───── */
function initStats() {
  const statEls = document.querySelectorAll('.stat-number');
  if (!statEls.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  statEls.forEach(el => observer.observe(el));
}

function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const suffix = el.dataset.suffix || '';
  const duration = 2200;
  const start = performance.now();
  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.floor(target * eased) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

/* ───── CHROMA GRID SPOTLIGHT TRACKING ───── */
function initChromaSpotlight() {
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* ───── 3D TILT CARDS ───── */
function initTiltCards() {
  initChromaSpotlight();
  // Tilt effect disabled for cleaner professional feel
}

/* ───── CURSOR GLOW ───── */
function initCursorGlow() {
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  document.body.appendChild(glow);
  let mx = 0, my = 0, cx = 0, cy = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  function update() {
    cx += (mx - cx) * 0.08;
    cy += (my - cy) * 0.08;
    glow.style.left = cx + 'px';
    glow.style.top = cy + 'px';
    requestAnimationFrame(update);
  }
  update();
}

/* ───── SMOOTH ANCHORS ───── */
function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
  });
}

/* ───── TEXT SPLIT ANIMATION ───── */
// Disabled — clean fade-in is more professional
function splitTextReveal(selector) { }

window.addEventListener('load', () => {
  // Text split animation disabled for cleaner look
});

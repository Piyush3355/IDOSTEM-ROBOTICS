// Global Products Cache
let products = [
  { id:1, name:'Arduino UNO Starter Kit — Basic', price:999, origPrice:1499, discount:'33% OFF', age:'Class 6–10', category:'arduino', tag:'Bestseller', borderColor:'#38bdf8', image:'assets/images/prod_arduino_uno.png', desc:'Perfect first kit. Arduino UNO R3, breadboard, 30+ components & 15 beginner experiments with step-by-step PDF manual.', highlights:['Arduino UNO R3 Board','15+ Beginner Experiments','LED, Sensors & Jumper Wires','Step-by-Step PDF Manual'] },
  { id:2, name:'Arduino UNO Advanced Project Kit', price:1799, origPrice:2699, discount:'33% OFF', age:'Class 8–12', category:'arduino', tag:'Popular', borderColor:'#f59e0b', image:'assets/images/prod_arduino_uno.png', desc:'40+ components, LCD display, servo motor, IR remote, DHT11 sensor & 25 project tutorials.', highlights:['Arduino UNO + 40 Components','16×2 LCD Display Module','DHT11 Temp & Humidity Sensor','25 Project Tutorials'] },
  { id:3, name:'Arduino Mega STEM Lab Kit', price:2999, origPrice:4499, discount:'33% OFF', age:'Class 10–College', category:'arduino', tag:'School Pack', borderColor:'#8b5cf6', image:'assets/images/prod_arduino_uno.png', desc:'Arduino Mega 2560, 60+ components, motor driver, Bluetooth module & full school curriculum guide.', highlights:['Arduino Mega 2560 Board','Bluetooth HC-05 Module','L298N Motor Driver','School Curriculum PDF'] },
  { id:4, name:'Smart RoboCar Kit — 4WD', price:1599, origPrice:2499, discount:'36% OFF', age:'Class 6–10', category:'robo-car', tag:'Bestseller', borderColor:'#22c55e', image:'assets/images/prod_robocar_4wd.png', desc:'4WD robot car with obstacle avoidance & Bluetooth remote. No soldering needed. Plug & play assembly.', highlights:['4WD Acrylic Chassis + Motors','Ultrasonic Obstacle Avoidance','Bluetooth App Control','No Soldering Required'] },
  { id:5, name:'Line Follower Robot Kit', price:1299, origPrice:1999, discount:'35% OFF', age:'Class 7–11', category:'robo-car', tag:'Competition', borderColor:'#e11d48', image:'assets/images/prod_line_follower.png', desc:'Competition-ready line follower with 5-channel IR sensor array & PID algorithm. Ideal for school robotics events.', highlights:['5-Channel IR Sensor Array','PID Algorithm Pre-coded','High-Speed BO Motors','Competition Ready'] },
  { id:6, name:'Robo Car Pro — Autonomous Kit', price:2799, origPrice:4199, discount:'33% OFF', age:'Class 9–College', category:'robo-car', tag:'Advanced', borderColor:'#38bdf8', image:'assets/images/prod_robocar_4wd.png', desc:'Advanced autonomous car: ultrasonic, IR sensors, speed encoder, Bluetooth & WiFi. 30+ project modes.', highlights:['Arduino + Ultrasonic + IR','Speed Encoder Sensors','WiFi Control via Browser','30+ Project Modes'] }
];

async function loadProductsFromBackend() {
  try {
    const res = await fetch('/api/products');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        products = data;
      }
    }
  } catch (err) {
    console.warn('Backend API unavailable, using fallback dataset.', err);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadProductsFromBackend();

  const grid = document.getElementById('products-grid');
  const tabs = document.querySelectorAll('.filter-tab');
  if (!grid) return;

  function renderProducts(filter = 'all') {
    const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);
    grid.innerHTML = '';
    filtered.forEach((p, i) => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.setAttribute('data-reveal', 'fade-up');
      card.setAttribute('data-delay', `${i * 70}`);
      card.style.setProperty('--card-border', p.borderColor);
      const hl = p.highlights ? `<ul class="kit-highlights">${p.highlights.map(h=>`<li>${h}</li>`).join('')}</ul>` : '';
      card.innerHTML = `
        <span class="kit-card-badge" style="background:${p.borderColor};${p.borderColor==='#38bdf8'?'color:#000;':''}">${p.tag} • ${p.age}</span>
        <a href="product-detail.html?id=${p.id}" class="product-image" style="display:block;">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
        </a>
        <div class="product-info">
          <div>
            <h3><a href="product-detail.html?id=${p.id}" style="color:inherit;text-decoration:none;">${p.name}</a></h3>
            <p style="color:var(--text-secondary);font-size:0.87rem;margin-bottom:10px;line-height:1.55;">${p.desc}</p>
            ${hl}
          </div>
          <div>
            <div class="price"><span class="kit-original-price">₹${p.origPrice.toLocaleString()}</span> ₹${p.price.toLocaleString()} <span class="kit-discount-percent">${p.discount}</span></div>
            <button class="btn btn-buy" style="width:100%;justify-content:center;" onclick="openCheckout('${p.name.replace(/'/g,"\\'")}',${p.price},'${p.image}')">Add to Cart — Free Delivery →</button>
          </div>
        </div>`;
      grid.appendChild(card);
    });
    if (typeof initScrollReveal === 'function') initScrollReveal();
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderProducts(tab.dataset.filter);
    });
  });

  renderProducts();
});

let currentSlide = 0;
const slides = document.querySelectorAll(".slide");
const totalSlides = slides.length;
const track = document.getElementById("slidesTrack");
const dots = document.querySelectorAll(".dot");

function updateSlider() {
  track.style.transform = `translateX(-${currentSlide * 100}%)`;
  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index === currentSlide);
  });
}

function moveSlide(direction) {
  currentSlide = (currentSlide + direction + totalSlides) % totalSlides;
  updateSlider();
}

function goToSlide(index) {
  currentSlide = index;
  updateSlider();
}

let autoSlide = setInterval(() => moveSlide(1), 3500);

const sliderBox = document.getElementById("heroSlider");
sliderBox.addEventListener("mouseenter", () => clearInterval(autoSlide));
sliderBox.addEventListener("mouseleave", () => {
  autoSlide = setInterval(() => moveSlide(1), 3500);
});


function subscribeNewsletter() {
  const email = document.getElementById("newsletterEmail").value.trim();
  const agreed = document.getElementById("privacyCheck").checked;

  if (!agreed) {
    alert("Please tick the Privacy and Cookie Policy checkbox first.");
    return;
  }
  if (!email || !email.includes("@")) {
    alert("Please enter a valid email address.");
    return;
  }
  alert("Thank you for subscribing to Jumia Ghana updates!");
  document.getElementById("newsletterEmail").value = "";
}


const timerEl = document.querySelector(".flash-timer");
let timeRemaining = 4 * 3600 + 59 * 60 + 59;

if (timerEl) {
  setInterval(() => {
    if (timeRemaining <= 0) return;
    timeRemaining--;
    const hrs = String(Math.floor(timeRemaining / 3600)).padStart(2, "0");
    const mins = String(Math.floor((timeRemaining % 3600) / 60)).padStart(2, "0");
    const secs = String(timeRemaining % 60).padStart(2, "0");
    timerEl.textContent = `🕒 ${hrs}h : ${mins}m : ${secs}s`;
  }, 1000);
}


let cartTotalItems = 0;

document.querySelectorAll(".flash-card").forEach((card) => {
  const plusBtn = card.querySelector(".plus-btn");
  const stockBar = card.querySelector(".stock-bar");
  const itemName = card.querySelector(".item-name").textContent.trim();
  const itemPrice = card.querySelector(".item-price").textContent.trim();

  plusBtn.addEventListener("click", () => {
    // Read the current stock number from the bar text (e.g., "49 items in stock" -> 49)
    let currentStock = parseInt(stockBar.textContent, 10);

    if (isNaN(currentStock) || currentStock <= 0) {
      showQuickNotice("❌ Sorry, this Flash Sale item is sold out!");
      return;
    }

    
    currentStock--;
    cartTotalItems++;

    
    if (currentStock === 0) {
      stockBar.textContent = "Out of stock";
      stockBar.className = "stock-bar stock-low";
      plusBtn.disabled = true;
      plusBtn.style.opacity = "0.4";
      plusBtn.style.cursor = "not-allowed";
    } else if (currentStock === 1) {
      stockBar.textContent = "1 item left";
      stockBar.className = "stock-bar stock-low";
    } else {
      stockBar.textContent = `${currentStock} items in stock`;
    }

    
    updateHeaderCart();


    plusBtn.textContent = "✓";
    setTimeout(() => (plusBtn.textContent = "+"), 700);
    showQuickNotice(`✔ Added "${itemName}" (${itemPrice}) to Cart`);
  });
});


function updateHeaderCart() {
  const actionBtns = document.querySelectorAll(".action-btn");
  actionBtns.forEach((btn) => {
    if (btn.textContent.includes("Cart")) {
      btn.textContent = `🛒 Cart (${cartTotalItems})`;
    }
  });
}

function showQuickNotice(message) {
  let toast = document.getElementById("autoToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "autoToast";
    toast.style.cssText = `
      position: fixed; bottom: 24px; right: 24px; background: #313133;
      color: #FFFFFF; padding: 12px 18px; border-radius: 8px;
      font-size: 13px; font-weight: 600; box-shadow: 0 6px 18px rgba(0,0,0,0.25);
      z-index: 999; transition: opacity 0.3s ease;
    `;
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = "1";
  clearTimeout(toast.hideTimer);
  toast.hideTimer = setTimeout(() => {
    toast.style.opacity = "0";
  }, 2800);
}


function playHolidayChime() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const notes = [523.25, 659.25, 783.99, 1046.50]; // Festive C-major bell notes
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.12 + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + i * 0.12);
    osc.stop(ctx.currentTime + i * 0.12 + 0.5);
  });
}


let cartItems = [];


document.querySelectorAll(".flash-card, .regular-card").forEach((card) => {
  const plusBtn = card.querySelector(".plus-btn");
  const name = card.querySelector(".item-name").textContent.trim();
  const priceText = card.querySelector(".item-price").textContent;
  const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;

  if (plusBtn) {
    plusBtn.addEventListener("click", () => {
      const existing = cartItems.find((item) => item.name === name);
      if (existing) {
        existing.qty++;
      } else {
        cartItems.push({ name, price, qty: 1 });
      }
      updateCartUI();
      plusBtn.textContent = "✓";
      setTimeout(() => (plusBtn.textContent = "+"), 600);
    });
  }
});

document.querySelectorAll(".action-btn").forEach((btn) => {
  if (btn.textContent.includes("Cart")) {
    btn.addEventListener("click", openCartDrawer);
  }
});

function updateCartUI() {
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  // Update header Cart count
  document.querySelectorAll(".action-btn").forEach((btn) => {
    if (btn.textContent.includes("Cart")) {
      btn.textContent = `🛒 Cart (${totalQty})`;
    }
  });

  // Render items inside drawer
  const listEl = document.getElementById("drawerCartList");
  if (cartItems.length === 0) {
    listEl.innerHTML = `<p class="empty-msg">Your Jumia cart is empty. Click + on any item to add it!</p>`;
  } else {
    listEl.innerHTML = cartItems.map((item, idx) => `
      <div class="drawer-cart-item">
        <div>
          <div class="drawer-item-title">${item.name}</div>
          <div class="drawer-item-price">GH₵ ${item.price.toFixed(2)} each</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${idx}, -1)">-</button>
          <strong>${item.qty}</strong>
          <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
        </div>
      </div>
    `).join("");
  }

  document.getElementById("drawerSubtotal").textContent = `GH₵ ${subtotal.toFixed(2)}`;
}

function changeQty(index, delta) {
  cartItems[index].qty += delta;
  if (cartItems[index].qty <= 0) {
    cartItems.splice(index, 1);
  }
  updateCartUI();
}

function openCartDrawer() {
  backToCartStep();
  document.getElementById("cartBackdrop").classList.add("open");
}

function closeCartDrawer() {
  document.getElementById("cartBackdrop").classList.remove("open");
}

function goToDeliveryStep() {
  if (cartItems.length === 0) {
    alert("Add at least one item to your cart first!");
    return;
  }
  document.getElementById("cartStep1").style.display = "none";
  document.getElementById("cartStep2").style.display = "flex";
}

function backToCartStep() {
  document.getElementById("cartStep1").style.display = "flex";
  document.getElementById("cartStep2").style.display = "none";
  document.getElementById("cartStep3").style.display = "none";
}


function submitDemoOrder(event) {
  event.preventDefault();
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  const trackingCode = `JUM-GH-${randomNum}`;

  document.getElementById("generatedTrackingCode").textContent = trackingCode;
  document.getElementById("cartStep2").style.display = "none";
  document.getElementById("cartStep3").style.display = "flex";

  
  cartItems = [];
  updateCartUI();
}

function copyTrackingCode() {
  const code = document.getElementById("generatedTrackingCode").textContent;
  navigator.clipboard.writeText(code);
  alert(`Tracking code ${code} copied to clipboard!`);
}

function resetAndContinue() {
  closeCartDrawer();
  backToCartStep();
}



function toggleNavMenu(menuId, event) {
  event.stopPropagation();
  const target = document.getElementById(menuId);
  const isOpen = target.classList.contains("open");
  document.querySelectorAll(".nav-menu").forEach((m) => m.classList.remove("open"));
  if (!isOpen) target.classList.add("open");
}

// Close dropdowns when clicking anywhere else on the page
document.addEventListener("click", () => {
  document.querySelectorAll(".nav-menu").forEach((m) => m.classList.remove("open"));
});

function openSignInModal() {
  document.getElementById("signInBackdrop").classList.add("open");
}

function openTrackOrderModal() {
  document.getElementById("trackBackdrop").classList.add("open");
}

function closePopups() {
  document.getElementById("signInBackdrop").classList.remove("open");
  document.getElementById("trackBackdrop").classList.remove("open");
}


function handleSignIn(event) {
  event.preventDefault();
  const rawInput = document.getElementById("loginUser").value.trim();
  const displayName = rawInput.includes("@") ? rawInput.split("@")[0] : rawInput;
  const accountBtn = document.querySelector("#accountDropdown .action-btn");
  if (accountBtn) accountBtn.textContent = `👤 Hi, ${displayName} ⌄`;
  closePopups();
  showQuickNotice(`✔ Signed in as ${displayName}`);
}


function checkOrderStatus() {
  const code = document.getElementById("trackCodeInput").value.trim().toUpperCase();
  const resultBox = document.getElementById("trackResult");
  if (!code) return alert("Please enter a tracking code first!");

  resultBox.style.display = "block";
  resultBox.innerHTML = `<strong>Status for ${code}:</strong><br>🚚 Package is packed and out for delivery via Jumia Express Accra.`;
}


function openLiveChat() {
  document.getElementById("liveChatBox").style.display = "block";
}

function sendChatMsg() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;

  const box = document.getElementById("chatMessages");
  box.innerHTML += `<div class="user-msg">${text}</div>`;
  input.value = "";

  setTimeout(() => {
    box.innerHTML += `<div class="bot-msg">Thanks! A Jumia Ghana agent is reviewing your message. For urgent orders, call <strong>030 274 0642</strong>.</div>`;
    box.scrollTop = box.scrollHeight;
  }, 600);
}

export interface BuilderInput {
  name: string;
  niche: 'hairdresser' | 'car_dealership' | 'restaurant' | 'blog' | 'auto_mechanic' | 'perfumes';
  accentColor: string;
  heroTitle: string;
  heroSubtitle: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  featuresJson: string; // JSON array of features/services/products

  // New customization options requested by user
  primaryHue?: number;
  primarySaturation?: number;
  primaryLightness?: number;
  bgLightness?: number;
  cardOpacity?: number;
  heroImageUrl?: string;
  aboutImageUrl?: string;
  aboutTitle?: string;
  aboutText?: string;
  ctaText?: string;
  featureImagesJson?: string; // JSON list of customized showcase images
  servicesTitle?: string;
  servicesSubtitle?: string;
}

export interface GeneratedSite {
  html: string;
  css: string;
  js: string;
}

export function generateNicheSite(input: BuilderInput): GeneratedSite {
  let parentUrl = '';
  if (typeof window !== 'undefined') {
    parentUrl = window.location.origin;
  }
  let features: string[] = [];
  try {
    features = JSON.parse(input.featuresJson);
  } catch (e) {
    if (input.niche === 'hairdresser') {
      features = ['Modern Haircuts', 'Premium Coloring', 'Beard Grooming', 'Bridal Styling'];
    } else if (input.niche === 'car_dealership') {
      features = ['Pre-Owned Luxury Cars', 'Certified Pre-Owned', 'Flexible Financing', 'Trade-In Service'];
    } else if (input.niche === 'restaurant') {
      features = ['Gourmet Pizzas', 'Handcrafted Pastas', 'Authentic Desserts', 'Exquisite Wine List'];
    } else if (input.niche === 'auto_mechanic') {
      features = ['Engine Diagnostics', 'Brake Systems Repair', 'Routine Maintenance', 'Transmission Service'];
    } else if (input.niche === 'perfumes') {
      features = ['Artisanal Perfumes', 'Luxury Colognes', 'Essential Oil Blends', 'Custom Fragrance Profiling'];
    } else {
      features = ['Web Development Tips', 'Next.js Tutorials', 'UI/UX Best Practices', 'Database Guides'];
    }
  }

  // Parse custom images if provided
  let featureImages: string[] = [];
  try {
    if (input.featureImagesJson) {
      featureImages = JSON.parse(input.featureImagesJson);
    }
  } catch (e) {
    console.error('Error parsing featureImagesJson:', e);
  }

  const getDefaultFeatureImg = (index: number) => {
    if (featureImages && featureImages[index]) return featureImages[index];

    if (input.niche === 'car_dealership') {
      const ids = ['1617788138017-80ad40651399', '1618843479313-40f8afb4b4d8', '1583121274602-3e2820c69888', '1552519507-da3b142c6e3d'];
      return `https://images.unsplash.com/photo-${ids[index % ids.length]}?q=80&w=300&auto=format&fit=crop`;
    } else if (input.niche === 'restaurant') {
      const ids = ['1546069901-ba9599a7e63c', '1565299624946-b28f40a0ae38', '1567620905732-2d1ec7ab7445', '1555939594-58d7cb561ad1'];
      return `https://images.unsplash.com/photo-${ids[index % ids.length]}?q=80&w=300&auto=format&fit=crop`;
    } else if (input.niche === 'blog') {
      const ids = ['1504868584819-f8e8b4b6d7e3', '1451187580459-43490279c0fa', '1460925895917-afdab827c52f', '1501504905252-473c47e087f8'];
      return `https://images.unsplash.com/photo-${ids[index % ids.length]}?q=80&w=300&auto=format&fit=crop`;
    } else if (input.niche === 'auto_mechanic') {
      const ids = ['1530047900-50b2c3d0f1df', '1486006920555-c77dce18193b', '1507679799987-c73779587ccf', '1517524206127-48bbd363f3d7'];
      return `https://images.unsplash.com/photo-${ids[index % ids.length]}?q=80&w=300&auto=format&fit=crop`;
    } else if (input.niche === 'perfumes') {
      const ids = ['1547887537-6158d64c35b3', '1592945403244-b3fbafd7f539', '1594035910387-fea47794261f', '1616949755610-8c9bbc08f138'];
      return `https://images.unsplash.com/photo-${ids[index % ids.length]}?q=80&w=300&auto=format&fit=crop`;
    }
    return '';
  };

  // 1. Math-cohesive Theme Computations based on HSL sliders!
  const defaultHues = { hairdresser: 260, car_dealership: 190, restaurant: 330, blog: 150, auto_mechanic: 25, perfumes: 350 };
  const defaultSats = { hairdresser: 90, car_dealership: 95, restaurant: 85, blog: 75, auto_mechanic: 85, perfumes: 80 };
  const defaultLights = { hairdresser: 66, car_dealership: 44, restaurant: 60, blog: 47, auto_mechanic: 50, perfumes: 55 };

  const hue = (input.primaryHue !== undefined && input.primaryHue !== null) ? input.primaryHue : defaultHues[input.niche];
  const sat = (input.primarySaturation !== undefined && input.primarySaturation !== null) ? input.primarySaturation : defaultSats[input.niche];
  const lightVal = (input.primaryLightness !== undefined && input.primaryLightness !== null) ? input.primaryLightness : defaultLights[input.niche];
  const bgL = (input.bgLightness !== undefined && input.bgLightness !== null) ? input.bgLightness : 5;
  const cOpacity = (input.cardOpacity !== undefined && input.cardOpacity !== null) ? input.cardOpacity : 70;

  const primaryColor = `hsl(${hue}, ${sat}%, ${lightVal}%)`;
  const primaryGlow = `hsla(${hue}, ${sat}%, ${lightVal}%, 0.15)`;
  const primaryGlowLg = `hsla(${hue}, ${sat}%, ${lightVal}%, 0.25)`;

  const isDark = bgL < 50;

  const bg = `hsl(${hue}, 12%, ${bgL}%)`;
  const light = `hsl(${hue}, 12%, ${isDark ? bgL + 4 : bgL - 4}%)`;
  const cardBg = `hsla(${hue}, 14%, ${isDark ? bgL + 8 : bgL - 6}%, ${cOpacity / 100})`;
  const text = isDark ? `hsl(${hue}, 10%, 95%)` : `hsl(${hue}, 20%, 15%)`;
  const grey = isDark ? `hsl(${hue}, 8%, 65%)` : `hsl(${hue}, 10%, 45%)`;
  const border = isDark ? `hsla(${hue}, 20%, 80%, 0.08)` : `hsla(${hue}, 20%, 20%, 0.08)`;
  const borderHover = `hsla(${hue}, ${sat}%, ${lightVal}%, 0.3)`;
  const navbarBg = `hsla(${hue}, 12%, ${bgL}%, 0.9)`;
  const navbarBorder = isDark ? `hsla(${hue}, 20%, 80%, 0.06)` : `hsla(${hue}, 20%, 20%, 0.06)`;
  const dark = isDark ? '#ffffff' : '#07080d';

  // 2. Custom Images fallbacks
  const heroImg = input.heroImageUrl || (
    input.niche === 'hairdresser' ? 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1200&auto=format&fit=crop' :
    input.niche === 'car_dealership' ? 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop' :
    input.niche === 'restaurant' ? 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1200&auto=format&fit=crop' :
    input.niche === 'auto_mechanic' ? 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?q=80&w=1200&auto=format&fit=crop' :
    input.niche === 'perfumes' ? 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?q=80&w=1200&auto=format&fit=crop' :
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop'
  );

  const aboutImg = input.aboutImageUrl || (
    input.niche === 'hairdresser' ? 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=600&auto=format&fit=crop' :
    input.niche === 'car_dealership' ? 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=600&auto=format&fit=crop' :
    input.niche === 'restaurant' ? 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=600&auto=format&fit=crop' :
    input.niche === 'auto_mechanic' ? 'https://images.unsplash.com/photo-1517524206127-48bbd363f3d7?q=80&w=600&auto=format&fit=crop' :
    input.niche === 'perfumes' ? 'https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=600&auto=format&fit=crop' :
    'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop'
  );

  // 3. Custom Copywriting options
  const ctaText = input.ctaText || (
    input.niche === 'hairdresser' ? 'Book Now' :
    input.niche === 'car_dealership' ? 'Browse Fleet' :
    input.niche === 'restaurant' ? 'Reserve Table' :
    input.niche === 'auto_mechanic' ? 'Book Service' :
    input.niche === 'perfumes' ? 'Shop Collection' :
    'Subscribe'
  );

  const aboutTitle = input.aboutTitle || `About ${input.name}`;
  
  const aboutText = input.aboutText || (
    input.niche === 'hairdresser' ? 'We are a dedicated collective of professional hair stylists and barbers. Founded on the principle of premium aesthetics, we aim to ensure every guest walks out feeling confident, refreshed, and completely redefined. We only use premium organic hair care products, ensuring that your hair stays healthy, shiny, and fully nourished.' :
    input.niche === 'car_dealership' ? `At ${input.name}, we hold our vehicle standards to the highest degree. We believe buying a car is more than a transaction — it's an investment in your lifestyle, speed, and safety. Our dedicated financial consultants can customize leasing and loan opportunities to perfectly align with your target budget.` :
    input.niche === 'restaurant' ? `We pride ourselves on offering a comprehensive gastronomic journey. Established in 2012, our dining concept bridges traditional European heritage with visionary modern cooking styles. Every dish tells a unique culinary story. Join us today and elevate your dining standards.` :
    input.niche === 'auto_mechanic' ? `At ${input.name}, we are a team of certified master technicians dedicated to providing high-quality repair and maintenance services. From routine oil changes and brake alignments to complex engine diagnostics, we use state-of-the-art diagnostic equipment to ensure your vehicle gets the premium care it deserves.` :
    input.niche === 'perfumes' ? `Founded by passionate master perfumers, ${input.name} represents the pinnacle of luxury olfactory craftsmanship. We source rare, organic botanical extracts from around the world to blend perfumes that evoke emotion, capture memories, and outline your unique identity.` :
    `Subscribe to the ${input.name} newsletter and get full-length technical research guides delivered straight to your inbox weekly.`
  );

  const servicesTitle = input.servicesTitle || (
    input.niche === 'hairdresser' ? 'Our Premium Services' :
    input.niche === 'car_dealership' ? 'Featured Vehicle Showroom' :
    input.niche === 'restaurant' ? 'Our Culinary Masterpieces' :
    input.niche === 'blog' ? 'Latest Editorial Articles' :
    input.niche === 'auto_mechanic' ? 'Our Mechanical Services' :
    input.niche === 'perfumes' ? 'Our Signature Collection' :
    'Our Services'
  );

  const servicesSubtitle = input.servicesSubtitle || (
    input.niche === 'hairdresser' ? 'Treat yourself to a luxury styling experience tailored exclusively to you.' :
    input.niche === 'car_dealership' ? 'Hand-picked, high-performance vehicles waiting for their next adventure.' :
    input.niche === 'restaurant' ? 'Exquisite dishes created using local organic ingredients by our Michelin-starred chefs.' :
    input.niche === 'blog' ? 'Educational content, technical breakdowns, and current industry trends.' :
    input.niche === 'auto_mechanic' ? 'Certified auto maintenance and precision diagnostic repairs for all makes and models.' :
    input.niche === 'perfumes' ? 'Hand-poured luxury scents, artisanal fragrances, and custom essential oils.' :
    'Top-tier solutions crafted by our expert team of professionals.'
  );

  const commonHeader = `
  <header class="navbar">
    <div class="container navbar-container">
      <a href="#" class="brand-logo">${input.name}</a>
      <nav class="nav-links" id="navLinks">
        <a href="#hero">Home</a>
        <a href="#services">Services</a>
        <a href="#about">About Us</a>
        <a href="#contact">Contact</a>
        <a href="#contact" class="nav-cta-mobile btn btn-primary">${ctaText}</a>
      </nav>
      <div class="nav-actions">
        <a href="#contact" class="btn btn-sm btn-primary nav-cta">${ctaText}</a>
        <button class="mobile-toggle" id="menuToggle" aria-label="Toggle Menu">
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </div>
  </header>
  `;

  const commonFooter = `
  <footer class="footer">
    <div class="container footer-grid">
      <div class="footer-col">
        <h3>${input.name}</h3>
        <p>${input.heroSubtitle}</p>
      </div>
      <div class="footer-col">
        <h4>Quick Links</h4>
        <ul class="footer-links">
          <li><a href="#hero">Home</a></li>
          <li><a href="#services">Services</a></li>
          <li><a href="#about">About Us</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Contact Information</h4>
        <p><strong>Phone:</strong> ${input.contactPhone}</p>
        <p><strong>Email:</strong> ${input.contactEmail}</p>
        <p><strong>Address:</strong> ${input.address}</p>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; ${new Date().getFullYear()} ${input.name}. Powered by WebCraft Builder.</p>
    </div>
  </footer>
  `;

  // Dynamic Support Chat Widget UI (HTML, CSS injects, and Script hooks)
  const chatWidgetHtml = `
  <!-- Whitelabel Support Chat Widget -->
  <div id="support-chat-widget" class="chat-widget-closed">
    <!-- Bubble Toggle Button -->
    <button id="chat-bubble-btn" class="chat-bubble shadow" style="background: ${primaryColor};">
      <span class="chat-icon">💬</span>
      <span class="chat-bubble-text">Chat with Us</span>
    </button>

    <!-- Chat Box Content Window -->
    <div id="chat-window-box" class="chat-window shadow">
      <div class="chat-header" style="background: ${primaryColor};">
        <div class="chat-header-info">
          <span class="chat-status-dot"></span>
          <div>
            <h4>Live Support</h4>
            <p>Our team replies in minutes</p>
          </div>
        </div>
        <button id="close-chat-btn" class="close-chat">&times;</button>
      </div>

      <div id="chat-body-messages" class="chat-body">
        <div class="chat-msg system">
          <p>Hello! Welcome to ${input.name}. How can we assist you today?</p>
          <span class="chat-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>

      <form id="chat-input-form" class="chat-footer">
        <input type="text" id="chat-message-input" placeholder="Type a message..." required autocomplete="off" />
        <button type="submit" style="background: ${primaryColor};">Send</button>
      </form>
    </div>
  </div>
  `;

  const chatWidgetCss = `
/* Floating Support Chat Widget Styles */
#support-chat-widget {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 9999;
  font-family: 'Outfit', sans-serif;
}

.chat-bubble {
  border: none;
  color: white;
  padding: 14px 22px;
  border-radius: 50px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 15px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.chat-bubble:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
}

.chat-window {
  display: none;
  flex-direction: column;
  width: 360px;
  height: 480px;
  background: var(--card-bg);
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid var(--border);
  color: var(--text);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

#support-chat-widget.chat-widget-open .chat-bubble {
  display: none;
}

#support-chat-widget.chat-widget-open .chat-window {
  display: flex;
}

.chat-header {
  color: white;
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-header-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chat-status-dot {
  width: 8px;
  height: 8px;
  background: #10b981;
  border-radius: 50%;
  box-shadow: 0 0 8px #10b981;
}

.chat-header h4 {
  font-size: 15px;
  font-weight: 600;
  margin: 0;
}

.chat-header p {
  font-size: 11px;
  margin: 2px 0 0;
  opacity: 0.8;
}

.close-chat {
  background: transparent;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.close-chat:hover {
  opacity: 1;
}

.chat-body {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--bg);
}

.chat-msg {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.4;
  position: relative;
}

.chat-msg.system {
  background: var(--light);
  color: var(--text);
  align-self: flex-start;
  border-bottom-left-radius: 2px;
}

.chat-msg.client {
  background: var(--primary);
  color: white;
  align-self: flex-end;
  border-bottom-right-radius: 2px;
}

.chat-msg.admin {
  background: var(--dark);
  color: white;
  align-self: flex-start;
  border-bottom-left-radius: 2px;
}

.chat-time {
  display: block;
  font-size: 10px;
  color: var(--grey);
  margin-top: 4px;
  text-align: right;
}

.chat-msg.client .chat-time {
  color: rgba(255, 255, 255, 0.7);
}

.chat-footer {
  display: flex;
  padding: 10px;
  border-top: 1px solid var(--border);
  background: var(--card-bg);
}

.chat-footer input {
  flex: 1;
  border: 1px solid var(--border);
  padding: 10px 14px;
  border-radius: 50px;
  outline: none;
  font-size: 14px;
  background: var(--bg);
  color: var(--text);
}

.chat-footer input:focus {
  border-color: var(--primary);
}

.chat-footer button {
  border: none;
  color: white;
  padding: 0 18px;
  border-radius: 50px;
  margin-left: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 13px;
}

@media (max-width: 480px) {
  .chat-window {
    width: calc(100vw - 40px);
    height: 400px;
    bottom: 20px;
    right: 20px;
  }
}
  `;

  const chatWidgetScript = `
// Whitelabel Support Chat Polling Integration Client Script
(function() {
  const parentUrl = '${parentUrl}';
  const widget = document.getElementById('support-chat-widget');
  const bubble = document.getElementById('chat-bubble-btn');
  const closeBtn = document.getElementById('close-chat-btn');
  const chatForm = document.getElementById('chat-input-form');
  const chatInput = document.getElementById('chat-message-input');
  const chatBody = document.getElementById('chat-body-messages');

  if (!widget || !bubble || !closeBtn || !chatForm || !chatInput || !chatBody) return;

  // Generate unique visitor session token
  let sessionId = localStorage.getItem('support_chat_session_id');
  if (!sessionId) {
    sessionId = 'visitor_' + Math.random().toString(36).substring(2, 11);
    localStorage.setItem('support_chat_session_id', sessionId);
  }

  // Open & Close Toggles
  bubble.addEventListener('click', () => {
    widget.classList.add('chat-widget-open');
    chatInput.focus();
    loadChatHistory();
  });

  closeBtn.addEventListener('click', () => {
    widget.classList.remove('chat-widget-open');
  });

  // Pull Thread History from Server API
  async function loadChatHistory() {
    try {
      const res = await fetch(parentUrl + '/api/chat?session_id=' + sessionId);
      const data = await res.json();
      if (data.success && data.messages.length > 0) {
        // Clear body except original greeting
        const greeting = chatBody.firstElementChild;
        chatBody.innerHTML = '';
        chatBody.appendChild(greeting);

        data.messages.forEach(msg => {
          appendMessage(msg.message, msg.sender, new Date(msg.created_at));
        });
        scrollToBottom();
      }
    } catch (e) {
      console.warn('Unable to query live chat support thread.', e);
    }
  }

  // Poll for replies every 3 seconds when chat is open
  setInterval(() => {
    if (widget.classList.contains('chat-widget-open')) {
      loadChatHistory();
    }
  }, 3000);

  // Send Chat message
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    chatInput.value = '';
    // Optimistic append
    appendMessage(text, 'client', new Date());
    scrollToBottom();

    try {
      await fetch(parentUrl + '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          sender: 'client',
          message: text
        })
      });
    } catch (err) {
      console.error('Chat post failed:', err);
    }
  });

  function appendMessage(text, sender, date) {
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const div = document.createElement('div');
    div.className = 'chat-msg ' + sender;
    div.innerHTML = '<p>' + escapeHtml(text) + '</p><span class="chat-time">' + timeStr + '</span>';
    chatBody.appendChild(div);
  }

  function scrollToBottom() {
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function escapeHtml(string) {
    return String(string).replace(/[&<>"']/g, function(s) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s];
    });
  }
})();
  `;

  // NICHE HTML CONTENT
  let nicheBody = '';

  if (input.niche === 'hairdresser') {
    nicheBody = `
    <!-- Hero Section -->
    <section id="hero" class="hero" style="background-image: linear-gradient(135deg, rgba(15,15,20,0.95), rgba(15,15,20,0.8)), url('${heroImg}');">
      <div class="container hero-content">
        <span class="badge">Professional Salon</span>
        <h1>${input.heroTitle}</h1>
        <p>${input.heroSubtitle}</p>
        <div class="hero-actions">
          <a href="#contact" class="btn btn-primary">${ctaText}</a>
          <a href="#services" class="btn btn-secondary">Our Services</a>
        </div>
      </div>
    </section>

    <!-- Services Grid -->
    <section id="services" class="section">
      <div class="container">
        <div class="section-header">
          <h2>${servicesTitle}</h2>
          <p>${servicesSubtitle}</p>
        </div>
        <div class="grid grid-4">
          ${features.map((feat, i) => `
            <div class="card">
              <div class="card-icon" style="color: ${primaryColor};">✂️</div>
              <h3>${feat}</h3>
              <p>Top-tier styling services crafted by our expert team of professionals.</p>
              <span class="price">From $${35 + i * 15}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section id="about" class="section bg-light">
      <div class="container grid grid-2 align-center">
        <div>
          <img src="${aboutImg}" class="img-responsive rounded shadow" alt="Salon Styling Area" />
        </div>
        <div>
          <h2>${aboutTitle}</h2>
          <p>${aboutText}</p>
          <a href="#contact" class="btn btn-primary">Meet Our Stylists</a>
        </div>
      </div>
    </section>
    `;
  } else if (input.niche === 'car_dealership') {
    nicheBody = `
    <!-- Hero Section -->
    <section id="hero" class="hero" style="background-image: linear-gradient(135deg, rgba(10,12,16,0.92), rgba(10,12,16,0.75)), url('${heroImg}');">
      <div class="container hero-content">
        <span class="badge">Premium Cars</span>
        <h1>${input.heroTitle}</h1>
        <p>${input.heroSubtitle}</p>
        <div class="hero-actions">
          <a href="#services" class="btn btn-primary">${ctaText}</a>
          <a href="#contact" class="btn btn-secondary">Get an Offer</a>
        </div>
      </div>
    </section>

    <!-- Services Grid -->
    <section id="services" class="section">
      <div class="container">
        <div class="section-header">
          <h2>${servicesTitle}</h2>
          <p>${servicesSubtitle}</p>
        </div>
        <div class="grid grid-4">
          ${features.map((feat, i) => `
            <div class="card card-vehicle">
              <img src="${getDefaultFeatureImg(i)}" class="vehicle-img" alt="${feat}" />
              <div class="card-body">
                <h3>${feat}</h3>
                <p>Excellent mechanical condition, full manufacturer service history.</p>
                <div class="vehicle-meta">
                  <span>⚡ 380 HP</span>
                  <span>⚙️ Auto</span>
                </div>
                <div class="vehicle-footer">
                  <span class="price">$${49000 + i * 15000}</span>
                  <a href="#contact" class="btn btn-sm btn-primary">Inquire</a>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section id="about" class="section bg-light">
      <div class="container grid grid-2 align-center">
        <div>
          <h2>${aboutTitle}</h2>
          <p>${aboutText}</p>
          <a href="#contact" class="btn btn-primary">Schedule Test Drive</a>
        </div>
        <div>
          <img src="${aboutImg}" class="img-responsive rounded shadow" alt="Showroom" />
        </div>
      </div>
    </section>
    `;
  } else if (input.niche === 'restaurant') {
    nicheBody = `
    <!-- Hero Section -->
    <section id="hero" class="hero" style="background-image: linear-gradient(135deg, rgba(20,15,10,0.95), rgba(20,15,10,0.85)), url('${heroImg}');">
      <div class="container hero-content">
        <span class="badge">Fine Dining</span>
        <h1>${input.heroTitle}</h1>
        <p>${input.heroSubtitle}</p>
        <div class="hero-actions">
          <a href="#services" class="btn btn-primary">${ctaText}</a>
          <a href="#contact" class="btn btn-secondary">Reserve Table</a>
        </div>
      </div>
    </section>

    <!-- Menu Grid -->
    <section id="services" class="section">
      <div class="container">
        <div class="section-header">
          <h2>${servicesTitle}</h2>
          <p>${servicesSubtitle}</p>
        </div>
        <div class="grid grid-4">
          ${features.map((feat, i) => `
            <div class="card card-food">
              <img src="${getDefaultFeatureImg(i)}" class="food-img" alt="${feat}" />
              <div class="card-body">
                <h3>${feat}</h3>
                <p>Artisanal compilation of seasonal flavors and exquisite custom toppings.</p>
                <div class="food-footer">
                  <span class="price">$${14.99 + i * 4}</span>
                  <a href="#contact" class="btn btn-sm btn-primary">Order Now</a>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section id="about" class="section bg-light">
      <div class="container grid grid-2 align-center">
        <div>
          <img src="${aboutImg}" class="img-responsive rounded shadow" alt="Kitchen Prep" />
        </div>
        <div>
          <h2>${aboutTitle}</h2>
          <p>${aboutText}</p>
          <a href="#contact" class="btn btn-primary">Book Private Event</a>
        </div>
      </div>
    </section>
    `;
  } else if (input.niche === 'blog') {
    nicheBody = `
    <!-- Hero Section -->
    <section id="hero" class="hero" style="background-image: linear-gradient(135deg, rgba(20,24,33,0.96), rgba(20,24,33,0.85)), url('${heroImg}');">
      <div class="container hero-content">
        <span class="badge">Featured Publication</span>
        <h1>${input.heroTitle}</h1>
        <p>${input.heroSubtitle}</p>
        <div class="hero-actions">
          <a href="#services" class="btn btn-primary">${ctaText}</a>
          <a href="#contact" class="btn btn-secondary">Subscribe</a>
        </div>
      </div>
    </section>

    <!-- Articles Grid -->
    <section id="services" class="section">
      <div class="container">
        <div class="section-header">
          <h2>${servicesTitle}</h2>
          <p>${servicesSubtitle}</p>
        </div>
        <div class="grid grid-4">
          ${features.map((feat, i) => `
            <div class="card card-blog">
              <img src="${getDefaultFeatureImg(i)}" class="blog-img" alt="${feat}" />
              <div class="card-body">
                <span class="post-date">May ${18 - i}, 2026</span>
                <h3>${feat}</h3>
                <p>Deep-dive research exploring modular architecture patterns and scalable database integrations.</p>
                <a href="#" class="btn-text" style="color: ${primaryColor};">Read Article &rarr;</a>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Newsletter Section -->
    <section id="about" class="section bg-light text-center">
      <div class="container max-w-sm">
        <h2>${aboutTitle}</h2>
        <p>${aboutText}</p>
        <form class="newsletter-form" onsubmit="event.preventDefault(); alert('Subscribed successfully!');">
          <input type="email" placeholder="Enter your email address" required class="form-input" />
          <button type="submit" class="btn btn-primary" style="background: ${primaryColor};">${ctaText}</button>
        </form>
      </div>
    </section>
    `;
  } else if (input.niche === 'auto_mechanic') {
    nicheBody = `
    <!-- Hero Section -->
    <section id="hero" class="hero" style="background-image: linear-gradient(135deg, rgba(15,15,20,0.92), rgba(15,15,20,0.8)), url('${heroImg}');">
      <div class="container hero-content">
        <span class="badge">Expert Car Care</span>
        <h1>${input.heroTitle}</h1>
        <p>${input.heroSubtitle}</p>
        <div class="hero-actions">
          <a href="#services" class="btn btn-primary">${ctaText}</a>
          <a href="#contact" class="btn btn-secondary">Get a Quote</a>
        </div>
      </div>
    </section>

    <!-- Services Grid -->
    <section id="services" class="section">
      <div class="container">
        <div class="section-header">
          <h2>${servicesTitle}</h2>
          <p>${servicesSubtitle}</p>
        </div>
        <div class="grid grid-4">
          ${features.map((feat, i) => `
            <div class="card">
              <div class="card-icon" style="color: ${primaryColor};">🔧</div>
              <h3>${feat}</h3>
              <p>Top-tier certified mechanic solutions backed by our comprehensive service warranty.</p>
              <span class="price">From $49</span>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section id="about" class="section bg-light">
      <div class="container grid grid-2 align-center">
        <div>
          <h2>${aboutTitle}</h2>
          <p>${aboutText}</p>
          <a href="#contact" class="btn btn-primary">Schedule Appointment</a>
        </div>
        <div>
          <img src="${aboutImg}" class="img-responsive rounded shadow" alt="Auto Shop Repair Garage" />
        </div>
      </div>
    </section>
    `;
  } else {
    // perfumes niche
    nicheBody = `
    <!-- Hero Section -->
    <section id="hero" class="hero" style="background-image: linear-gradient(135deg, rgba(20,15,20,0.95), rgba(20,15,20,0.85)), url('${heroImg}');">
      <div class="container hero-content">
        <span class="badge">Luxury Fragrances</span>
        <h1>${input.heroTitle}</h1>
        <p>${input.heroSubtitle}</p>
        <div class="hero-actions">
          <a href="#services" class="btn btn-primary">${ctaText}</a>
          <a href="#contact" class="btn btn-secondary">Explore Scents</a>
        </div>
      </div>
    </section>

    <!-- Collection Grid -->
    <section id="services" class="section">
      <div class="container">
        <div class="section-header">
          <h2>${servicesTitle}</h2>
          <p>${servicesSubtitle}</p>
        </div>
        <div class="grid grid-4">
          ${features.map((feat, i) => `
            <div class="card card-food">
              <img src="${getDefaultFeatureImg(i)}" class="food-img" alt="${feat}" style="height: 220px; object-fit: cover;" />
              <div class="card-body">
                <h3>${feat}</h3>
                <p>Curated botanical blend combining top, heart, and base aroma notes.</p>
                <div class="food-footer">
                  <span class="price">$75.00</span>
                  <a href="#contact" class="btn btn-sm btn-primary">Order Bottle</a>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section id="about" class="section bg-light">
      <div class="container grid grid-2 align-center">
        <div>
          <img src="${aboutImg}" class="img-responsive rounded shadow" alt="Perfume Bottles Ingredients" />
        </div>
        <div>
          <h2>${aboutTitle}</h2>
          <p>${aboutText}</p>
          <a href="#contact" class="btn btn-primary">Fragrance Consultation</a>
        </div>
      </div>
    </section>
    `;
  }

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${input.name} - ${input.heroTitle}</title>
  <link rel="stylesheet" href="style.css">
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet">
</head>
<body>
  ${commonHeader}
  ${nicheBody}

  <!-- Contact Form Section -->
  <section id="contact" class="section">
    <div class="container max-w-sm">
      <div class="section-header">
        <h2>Get in Touch</h2>
        <p>Drop us a line and our dedicated client services coordinator will get back to you shortly.</p>
      </div>
      <!-- 
        TIP: To connect this contact form to receive real emails:
        1. Register for free at Web3Forms (https://web3forms.com) or Formspree (https://formspree.io) to get an API Access Key.
        2. Change the form tag below to submit to their endpoint, e.g.:
           <form action="https://api.web3forms.com/submit" method="POST" class="contact-form">
             <input type="hidden" name="access_key" value="YOUR_ACCESS_KEY_HERE">
             ...
        3. Or, if hosting on a server with PHP support, change the action to your custom mailer script.
      -->
      <form class="contact-form" onsubmit="event.preventDefault(); alert('Message sent successfully!'); this.reset();">
        <div class="form-group">
          <label>Your Name</label>
          <input type="text" required class="form-input" placeholder="John Doe" />
        </div>
        <div class="form-group">
          <label>Your Email</label>
          <input type="email" required class="form-input" placeholder="john@example.com" />
        </div>
        <div class="form-group">
          <label>Message / Notes</label>
          <textarea rows="4" required class="form-input" placeholder="How can we help you?"></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block" style="background: ${primaryColor}; border-color: ${primaryColor};">Send Message</button>
      </form>
    </div>
  </section>

  ${commonFooter}
  
  ${chatWidgetHtml}

  <script src="script.js"></script>
</body>
</html>
  `.trim();

  // Generate style.css
  const css = `
/* Global styles and CSS Resets */
:root {
  --primary: ${primaryColor};
  --primary-glow: ${primaryGlow};
  --primary-glow-lg: ${primaryGlowLg};
  --bg: ${bg};
  --light: ${light};
  --card-bg: ${cardBg};
  --text: ${text};
  --grey: ${grey};
  --border: ${border};
  --border-hover: ${borderHover};
  --navbar-bg: ${navbarBg};
  --navbar-border: ${navbarBorder};
  --dark: ${dark};
  --font: 'Outfit', sans-serif;
  --radius: 12px;
  --shadow: 0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03);
  --shadow-hover: 0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: var(--font);
  color: var(--text);
  background-color: var(--bg);
  background-image: radial-gradient(circle at 10% 20%, var(--primary-glow) 0%, transparent 40%), 
                    radial-gradient(circle at 90% 80%, var(--primary-glow) 0%, transparent 40%);
  background-attachment: fixed;
  line-height: 1.6;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.max-w-sm {
  max-width: 600px;
}

/* Navbar */
.navbar {
  background-color: var(--navbar-bg);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  border-bottom: 1px solid var(--navbar-border);
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);
  transition: all 0.3s ease;
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 80px;
}

.brand-logo {
  font-size: 24px;
  font-weight: 700;
  color: var(--text);
  text-decoration: none;
  background: linear-gradient(135deg, var(--text) 40%, var(--primary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav-links {
  display: flex;
  gap: 32px;
  align-items: center;
}

.nav-links a {
  color: var(--grey);
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s ease;
}

.nav-links a:hover {
  color: var(--primary);
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.nav-cta {
  display: inline-block;
}

.nav-cta-mobile {
  display: none;
}

.mobile-toggle {
  display: none;
  flex-direction: column;
  gap: 6px;
  background: transparent;
  border: none;
  cursor: pointer;
}

.mobile-toggle span {
  width: 24px;
  height: 2px;
  background-color: var(--text);
  transition: all 0.3s ease;
}

/* Sections */
.section {
  padding: 100px 0;
}

.section-header {
  text-align: center;
  margin-bottom: 50px;
}

.section-header h2 {
  font-size: 38px;
  font-weight: 800;
  color: var(--text);
  margin-bottom: 12px;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, var(--text) 40%, var(--primary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.section-header p {
  color: var(--grey);
  font-size: 18px;
}

.bg-light {
  background-color: var(--light);
}

/* Buttons */
.btn {
  display: inline-block;
  padding: 12px 28px;
  font-weight: 600;
  border-radius: var(--radius);
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.btn-sm {
  padding: 8px 16px;
  font-size: 14px;
}

.btn-primary {
  background-color: var(--primary);
  color: white;
}

.btn-primary:hover {
  box-shadow: 0 0 20px var(--primary-glow);
  transform: translateY(-2px);
}

.btn-secondary {
  background-color: transparent;
  color: var(--text);
  border-color: var(--border);
}

.btn-secondary:hover {
  background-color: var(--text);
  color: var(--bg);
  transform: translateY(-2px);
}

.btn-block {
  display: block;
  width: 100%;
}

.btn-text {
  display: inline-flex;
  align-items: center;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.2s ease;
}

.btn-text:hover {
  transform: translateX(4px);
}

/* Hero */
.hero {
  padding: 220px 0 140px;
  background-size: cover;
  background-position: center;
  color: white;
  position: relative;
  overflow: hidden;
}

.hero::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 150px;
  background: linear-gradient(to top, var(--bg), transparent);
  pointer-events: none;
}

.hero-content {
  max-width: 800px;
  position: relative;
  z-index: 2;
}

.badge {
  display: inline-block;
  background: var(--primary-glow);
  border: 1px solid var(--primary);
  padding: 6px 14px;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 24px;
  color: var(--primary);
  backdrop-filter: blur(4px);
}

.hero h1 {
  font-size: 60px;
  line-height: 1.1;
  font-weight: 800;
  margin-bottom: 20px;
  letter-spacing: -0.03em;
  background: linear-gradient(135deg, #ffffff 50%, var(--primary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero p {
  font-size: 20px;
  margin-bottom: 36px;
  opacity: 0.9;
}

.hero-actions {
  display: flex;
  gap: 16px;
}

/* Grid Framework */
.grid {
  display: grid;
  gap: 32px;
}

.grid-2 {
  grid-template-columns: repeat(2, 1fr);
}

.grid-4 {
  grid-template-columns: repeat(4, 1fr);
}

.align-center {
  align-items: center;
}

.text-center {
  text-align: center;
}

/* Card */
.card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 32px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: var(--shadow);
  position: relative;
  overflow: hidden;
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, transparent, var(--primary), transparent);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15), 0 0 30px var(--primary-glow);
  border-color: var(--primary);
}

.card:hover::before {
  opacity: 1;
}

.card-icon {
  font-size: 36px;
  margin-bottom: 20px;
}

.card h3 {
  font-size: 20px;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 12px;
}

.card p {
  color: var(--grey);
  font-size: 15px;
  margin-bottom: 16px;
}

.price {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: var(--primary);
}

/* Vehicle and Food Cards */
.card-vehicle, .card-food, .card-blog {
  padding: 0;
  overflow: hidden;
}

.vehicle-img, .food-img, .blog-img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.card-body {
  padding: 24px;
}

.vehicle-meta {
  display: flex;
  gap: 16px;
  color: var(--grey);
  font-size: 14px;
  margin-bottom: 16px;
}

.vehicle-footer, .food-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.post-date {
  font-size: 13px;
  color: var(--grey);
  display: block;
  margin-bottom: 8px;
}

/* Forms */
.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 8px;
  font-size: 14px;
}

.form-input {
  width: 100%;
  padding: 14px 18px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  font-family: var(--font);
  font-size: 15px;
  background: var(--card-bg);
  color: var(--text);
  transition: all 0.2s ease;
}

.form-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-glow);
}

.newsletter-form {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.newsletter-form .form-input {
  flex: 1;
}

/* Images & Styling Utilities */
.img-responsive {
  width: 100%;
  height: auto;
}

.rounded {
  border-radius: var(--radius);
}

.shadow {
  box-shadow: var(--shadow);
}

/* Footer */
.footer {
  background: var(--light);
  color: var(--text);
  border-top: 1px solid var(--border);
  padding: 80px 0 24px;
}

.footer-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 2fr;
  gap: 60px;
  margin-bottom: 60px;
}

.footer-col h3 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 16px;
}

.footer-col h4 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
}

.footer-col p {
  color: var(--grey);
  margin-bottom: 12px;
}

.footer-links {
  list-style: none;
}

.footer-links li {
  margin-bottom: 12px;
}

.footer-links a {
  color: var(--grey);
  text-decoration: none;
  transition: color 0.2s ease;
}

.footer-links a:hover {
  color: var(--primary);
}

.footer-bottom {
  border-top: 1px solid var(--border);
  padding-top: 24px;
  text-align: center;
  color: var(--grey);
}

/* Responsive adjustments */
@media (max-width: 1024px) {
  .grid-4 {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .navbar-container {
    height: 70px;
  }
  .nav-links {
    display: none;
    position: absolute;
    top: 70px;
    left: 0;
    right: 0;
    background: var(--bg);
    flex-direction: column;
    padding: 24px;
    border-bottom: 1px solid var(--border);
    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1);
    gap: 16px;
  }
  .nav-links.active {
    display: flex;
  }
  .mobile-toggle {
    display: flex;
  }
  .hero h1 {
    font-size: 40px;
  }
  .grid-2, .grid-4 {
    grid-template-columns: 1fr;
  }
  .hero-actions {
    flex-direction: column;
  }
  .footer-grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }
  .newsletter-form {
    flex-direction: column;
  }
  .nav-cta {
    display: none;
  }
  .nav-cta-mobile {
    display: block;
    text-align: center;
    width: 100%;
  }
}

${chatWidgetCss}
  `.trim();

  // Generate script.js
  const js = `
document.addEventListener('DOMContentLoaded', function() {
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function() {
      navLinks.classList.toggle('active');
      const spans = menuToggle.querySelectorAll('span');
      spans[0].style.transform = navLinks.classList.contains('active') ? 'rotate(45deg) translate(6px, 6px)' : 'none';
      spans[1].style.opacity = navLinks.classList.contains('active') ? '0' : '1';
      spans[2].style.transform = navLinks.classList.contains('active') ? 'rotate(-45deg) translate(5px, -5px)' : 'none';
    });
  }

  // Smooth scroll offsets for sticky header
  const links = document.querySelectorAll('nav a');
  links.forEach(link => {
    link.addEventListener('click', function(e) {
      if (navLinks.classList.contains('active')) {
        navLinks.classList.remove('active');
        const spans = menuToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });
  });

  ${chatWidgetScript}
});
  `.trim();

  return { html, css, js };
}

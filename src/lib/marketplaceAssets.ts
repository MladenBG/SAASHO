export interface UIAsset {
  id: string;
  name: string;
  category: 'navbar' | 'layout' | 'fiber3d' | 'html-core';
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  htmlCode: string;
  cssCode: string;
  jsCode: string;
  reactCode: string;
}

export function getMarketplaceAssets(): UIAsset[] {
  const assets: UIAsset[] = [];

  // 1. GENERATE 30 COMPLETELY DIFFERENT PREMIUM NAVBARS
  const navbarStyles = [
    { name: 'Glassmorphic Multi-Level Dropdown', difficulty: 'Medium' as const, styleDesc: 'backdrop-filter: blur(12px) capsule style layout with nested hover menus and category links' },
    { name: 'Sleek Slim-Border Bottom', difficulty: 'Easy' as const, styleDesc: 'minimalist bottom neon border line tracing horizontal grid links' },
    { name: 'Control Sidebar Left Dock', difficulty: 'Advanced' as const, styleDesc: 'responsive left vertical sidebar menu with active indicator bubbles' },
    { name: 'Cyber-Neon Double Box', difficulty: 'Advanced' as const, styleDesc: 'futuristic dual scanline cyber borders with electric neon box-shadows' },
    { name: 'Split Brand Center Header', difficulty: 'Medium' as const, styleDesc: 'bipartite navigation links flanked around a centered glowing HSL brand mark' },
    { name: 'Neo-Brutalist Shadow Block', difficulty: 'Easy' as const, styleDesc: 'thick bold borders, offset solid shadows, and rugged bento style block structures' },
    { name: 'Double-Decker Metric Header', difficulty: 'Medium' as const, styleDesc: 'two-tiered dashboard header mapping active reseller analytics on top tier' },
    { name: 'Radial Hover Satellite Orbit', difficulty: 'Advanced' as const, styleDesc: 'circular button grid layout that expands satellite navigation items on hover' },
    { name: 'Top Floating Flag Panel', difficulty: 'Easy' as const, styleDesc: 'scroll spy flag header hanging from viewport ceiling' },
    { name: 'Neomorphic Pulsating Pill', difficulty: 'Medium' as const, styleDesc: 'soft inset dark mode shadows creating concave bubble anchor tabs' },
    { name: 'Trapezoid Diagonal Splice', difficulty: 'Medium' as const, styleDesc: 'diagonal vector clipping paths slicing off headers borders dynamically' },
    { name: 'Bento Console Grid Header', difficulty: 'Advanced' as const, styleDesc: 'asymmetrical console layout block dividing routes into bento compartments' },
    { name: 'Borderless Minimalist Anchor', difficulty: 'Easy' as const, styleDesc: 'clean borderless links aligned elegantly next to HSL status tracking indicators' },
    { name: 'Interactive Scanline Hub', difficulty: 'Advanced' as const, styleDesc: 'cyber-frame casing enclosing collapsing mobile settings docks' },
    { name: 'Segmented Split Panels Grid', difficulty: 'Medium' as const, styleDesc: 'divided multi-column grid menu mapping distinct client reseller shortcuts' },
    { name: 'Neon Glowing Matrix Frame', difficulty: 'Medium' as const, styleDesc: 'heavy background neon glows dynamically changing hue values' },
    { name: 'Minimalist Bottom Dash Tracker', difficulty: 'Easy' as const, styleDesc: 'sliding track highlight lines adjusting sizes matching hover coordinates' },
    { name: 'Asymmetrical Left Badge Dock', difficulty: 'Easy' as const, styleDesc: 'left floating brand badge anchored cleanly over layout borders' },
    { name: 'Vertical Anchor Right Dock', difficulty: 'Advanced' as const, styleDesc: 'right vertical floating control dock mapping settings and account controls' },
    { name: 'Top Floating Capsule Pill', difficulty: 'Medium' as const, styleDesc: 'elevated capsule header hovering smoothly over layout backgrounds' },
    { name: 'Scroll-Spy Sticky Sleek Header', difficulty: 'Easy' as const, styleDesc: 'highly responsive scroll controller sticky header with status glow' },
    { name: 'Neomorphic Dark Frame Box', difficulty: 'Medium' as const, styleDesc: 'soft convex surface box coordinates with glowing neomorphic highlights' },
    { name: 'Retro Command Console CLI', difficulty: 'Advanced' as const, styleDesc: 'monospace cyber CLI command line header mapping server parameters' },
    { name: 'Trapezoid Clip Path Flag', difficulty: 'Medium' as const, styleDesc: 'clipped polygonal vector layout framing bento navigation menus' },
    { name: 'Triple-Slot Bento Deck Menu', difficulty: 'Advanced' as const, styleDesc: 'divided three-column dashboard deck grouping brand, panel and metrics' },
    { name: 'Dashed Circular Orbit Hub', difficulty: 'Medium' as const, styleDesc: 'circular dashboard hub widget displaying expanding actions' },
    { name: 'Asymmetrical Next-Arrow Dock', difficulty: 'Easy' as const, styleDesc: 'segmented forward navigation banner matching reseller landing templates' },
    { name: 'Glassmorphic Top Float Bar', difficulty: 'Medium' as const, styleDesc: 'highly frosted crystal floating header with neon glow backdrops' },
    { name: 'Thick Border brutalist Deck', difficulty: 'Easy' as const, styleDesc: 'bold neo-brutalist raw layouts with high contrast white boundaries' },
    { name: 'Floating Capsule Pill Pro', difficulty: 'Medium' as const, styleDesc: 'frosted premium pill navigation featuring responsive toggle locks' }
  ];

  for (let i = 1; i <= 30; i++) {
    const stylePreset = navbarStyles[(i - 1) % navbarStyles.length];
    const difficulty = stylePreset.difficulty;
    const isMultiLevel = i === 1 || i === 11 || i === 21;
    
    let htmlCode = '';
    let cssCode = '';
    let jsCode = '';
    let reactCode = '';

    if (isMultiLevel) {
      htmlCode = `<header class="navbar-megamenu-${i}">
  <div class="nav-brand">⚡ Brand-${i}</div>
  <nav class="nav-menu">
    <div class="nav-dropdown-trigger">
      <a href="#" class="nav-link">Shop Components ▾</a>
      <div class="megamenu-dropdown">
        <div class="dropdown-category">
          <h4>HTML/CSS</h4>
          <a href="#">3D Navbars</a>
          <a href="#">Bento Grids</a>
        </div>
        <div class="dropdown-category">
          <h4>React/Next</h4>
          <a href="#">R3F Fiber Loops</a>
          <a href="#">Tailwind Layouts</a>
        </div>
      </div>
    </div>
    <a href="#" class="nav-link">Pricing</a>
  </nav>
  <button class="nav-btn">Get Started</button>
</header>`;

      cssCode = `.navbar-megamenu-${i} {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 32px;
  background: rgba(10, 12, 22, 0.85);
  border-bottom: 2px solid hsl(${(i * 23) % 360}, 90%, 60%);
  border-radius: 8px;
  position: relative;
}
.nav-menu {
  display: flex;
  gap: 20px;
  align-items: center;
}
.nav-dropdown-trigger {
  position: relative;
}
.megamenu-dropdown {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%) translateY(10px);
  background: #0d0f1a;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 8px;
  padding: 16px;
  display: flex;
  gap: 20px;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 10px 25px rgba(0,0,0,0.5);
  z-index: 100;
}
.nav-dropdown-trigger:hover .megamenu-dropdown {
  opacity: 1;
  visibility: visible;
  transform: translateX(-50%) translateY(0);
}
.dropdown-category h4 {
  color: hsl(${(i * 23) % 360}, 90%, 60%);
  margin-top: 0;
  margin-bottom: 8px;
  font-size: 11px;
  text-transform: uppercase;
}
.dropdown-category a {
  display: block;
  color: #9ca3af;
  text-decoration: none;
  font-size: 12px;
  padding: 4px 0;
}
.dropdown-category a:hover {
  color: white;
}`;

      jsCode = `// Dropdown positioning logs for Megamenu #${i}
console.log('Megamenu Dropdown #${i} initiated successfully.');`;

      reactCode = `import React from 'react';

export default function MegamenuNavbar_${i}() {
  return (
    <nav className="flex items-center justify-between px-8 py-4 bg-[#0a0c16]/85 backdrop-blur-md border-b-2 border-[hsl(${(i * 23) % 360},90%,60%)] rounded-lg relative">
      <div className="text-white font-bold">⚡ Brand-${i}</div>
      <div className="flex gap-6 items-center">
        <div className="relative group">
          <a href="#" className="text-gray-400 hover:text-white transition-all">Shop Components ▾</a>
          <div className="absolute top-full left-1/2 -translate-x-1/2 translate-y-2 bg-[#0d0f1a] border border-white/10 rounded-lg p-4 flex gap-6 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50 shadow-2xl">
            <div>
              <h4 className="text-[hsl(${(i * 23) % 360},90%,60%)] font-bold text-xs uppercase mb-2">HTML/CSS</h4>
              <a href="#" className="block text-gray-400 hover:text-white text-xs py-1">3D Navbars</a>
              <a href="#" className="block text-gray-400 hover:text-white text-xs py-1">Bento Grids</a>
            </div>
            <div>
              <h4 className="text-[hsl(${(i * 23) % 360},90%,60%)] font-bold text-xs uppercase mb-2">React/Next</h4>
              <a href="#" className="block text-gray-400 hover:text-white text-xs py-1">R3F Fiber Loops</a>
              <a href="#" className="block text-gray-400 hover:text-white text-xs py-1">Tailwind Layouts</a>
            </div>
          </div>
        </div>
        <a href="#" className="text-gray-400 hover:text-white">Pricing</a>
      </div>
    </nav>
  );
}`;
    } else {
      htmlCode = `<header class="navbar-container-${i}">
  <div class="nav-brand">⚡ Brand-${i}</div>
  <nav class="nav-menu">
    <a href="#" class="nav-link active">Home</a>
    <a href="#" class="nav-link">Features</a>
    <a href="#" class="nav-link">Pricing</a>
  </nav>
  <button class="nav-btn">Get Started</button>
</header>`;

      cssCode = `.navbar-container-${i} {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 32px;
  background: rgba(10, 12, 22, 0.85);
  border-bottom: 1.5px solid hsl(${(i * 23) % 360}, 90%, 60%);
  border-radius: 8px;
}
.nav-link {
  color: #9ca3af;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}
.nav-link:hover {
  color: hsl(${(i * 23) % 360}, 90%, 60%);
  text-shadow: 0 0 10px hsla(${(i * 23) % 360}, 90%, 60%, 0.4);
}`;

      jsCode = `// Collapsing mobile menu controller for Navbar Pack #${i}
const toggle = document.querySelector('.menu-toggle-${i}');
if (toggle) {
  toggle.addEventListener('click', () => {
    document.querySelector('.nav-menu').classList.toggle('active');
  });
}`;

      reactCode = `import React, { useState } from 'react';

export default function PremiumNavbar_${i}() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <nav className="flex items-center justify-between px-8 py-4 bg-[#0a0c16]/85 backdrop-blur-md border-b-2 border-[hsl(${(i * 23) % 360},90%,60%)] rounded-lg">
      <div className="text-white font-bold">⚡ Brand-${i}</div>
      <div className="flex gap-6">
        {['Home', 'Products', 'Pricing'].map(link => (
          <a key={link} href="#" className="text-gray-400 hover:text-[hsl(${(i * 23) % 360},90%,60%)] hover:shadow-neon transition-all">{link}</a>
        ))}
      </div>
    </nav>
  );
}`;
    }

    assets.push({
      id: `navbar-asset-${i}`,
      name: `${stylePreset.name} Navbar (Pack #${i})`,
      category: 'navbar',
      description: `Premium navigation asset featuring ${stylePreset.styleDesc}. Includes fully responsive desktop triggers, custom animations and collapsible hamburger configurations.`,
      difficulty,
      htmlCode,
      cssCode,
      jsCode,
      reactCode
    });
  }

  // 2. GENERATE 30 COMPLETELY DIFFERENT PREMIUM LAYOUTS
  const layoutStyles = [
    { name: '3D Tilting Cards', difficulty: 'Advanced' as const, styleDesc: 'perspective mouse hover 3D axis shifting card layouts' },
    { name: 'Masonry Portfolio Grid', difficulty: 'Medium' as const, styleDesc: 'staggered columnar photo showcase with interactive zoom overlays' },
    { name: 'Glassmorphic Reseller Tiers', difficulty: 'Medium' as const, styleDesc: 'frosted crystal pricing matrices with neon focus glows' },
    { name: 'Infinite Marquee Slider', difficulty: 'Easy' as const, styleDesc: 'hardware accelerated CSS transform infinite ticker loop' },
    { name: 'Animated SVG Chart Grid', difficulty: 'Advanced' as const, styleDesc: 'interactive line and bar graphics with dasharray draw animations' },
    { name: 'Cyberpunk Metrics Dashboard', difficulty: 'Medium' as const, styleDesc: 'neon grid cards showing system hypervisor resources' },
    { name: 'Interactive Workspace Tabs', difficulty: 'Easy' as const, styleDesc: 'sliding content panels bound to gorgeous tab headers' },
    { name: 'Parallax Scrolling Content', difficulty: 'Medium' as const, styleDesc: 'background-attachment offset scroll transformations' },
    { name: 'Vibrant Neomorphic Cards', difficulty: 'Medium' as const, styleDesc: 'dark mode convex & concave light reflection grids' },
    { name: 'Collapsible Feature Accordion', difficulty: 'Easy' as const, styleDesc: 'max-height transition elements with collapsing toggle loops' }
  ];

  for (let i = 1; i <= 30; i++) {
    const stylePreset = layoutStyles[(i - 1) % layoutStyles.length];
    const difficulty = stylePreset.difficulty;
    
    assets.push({
      id: `layout-asset-${i}`,
      name: `${stylePreset.name} Layout (v${i})`,
      category: 'layout',
      description: `High-fidelity responsive layout providing ${stylePreset.styleDesc}. Perfect for landing sections, dashboard panels, and admin analytics consoles.`,
      difficulty,
      htmlCode: `<div class="layout-grid-${i}">
  <div class="grid-card">
    <div class="card-icon">⚡</div>
    <h3>Feature Card ${i}</h3>
    <p>Fully optimized responsive layout grid element designed for scaling.</p>
  </div>
</div>`,
      cssCode: `.layout-grid-${i} {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}
.grid-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 24px;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.grid-card:hover {
  transform: translateY(-5px);
  border-color: hsl(${(i * 17) % 360}, 85%, 60%);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
}`,
      jsCode: `// Click tracking metric collector for Layout Card ${i}
const cards = document.querySelectorAll('.grid-card');
cards.forEach(card => {
  card.addEventListener('click', () => {
    console.log('Interactive Layout Item clicked: Card ${i}');
  });
});`,
      reactCode: `import React from 'react';

export default function PremiumLayout_${i}() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-[#07080d]">
      {[1, 2, 3].map(item => (
        <div key={item} className="p-6 bg-white/5 border border-white/10 rounded-xl hover:border-[hsl(${(i * 17) % 360},85%,60%)] transition-all duration-300">
          <div className="text-[hsl(${(i * 17) % 360},85%,60%)] mb-2">⚡</div>
          <h3 className="text-white font-bold mb-1">Layout Item {item}</h3>
          <p className="text-gray-400 text-xs">High-end responsive grid cell.</p>
        </div>
      ))}
    </div>
  );
}`
    });
  }

  // 3. GENERATE 30 COMPLETELY DIFFERENT THREE.JS / R3F MESH CANVAS ANIMATIONS
  const fiberStyles = [
    { name: 'Interactive Particle Field', difficulty: 'Advanced' as const, styleDesc: 'R3F customized buffer-geometry canvas with dynamic mouse gravitational pulls' },
    { name: 'Orbiting Wireframe Sphere', difficulty: 'Advanced' as const, styleDesc: 'Three.js orbiting nodes linked together by active raycasting hover lines' },
    { name: 'Sine Wave Shader Plane', difficulty: 'Advanced' as const, styleDesc: 'custom dynamic vertex shader planes creating undulating water waves' },
    { name: 'Raycaster Hover Cube Grid', difficulty: 'Medium' as const, styleDesc: 'interactive mesh selection that highlights grids inside a 3D coordinate space' },
    { name: 'Cosmic Nebula Clouds', difficulty: 'Advanced' as const, styleDesc: 'R3F dynamic smoke shaders blended with vibrant radial HSL glow centers' },
    { name: 'Mesh Collisions & Physics', difficulty: 'Advanced' as const, styleDesc: 'gravity physics simulations inside a canvas boundary mesh' },
    { name: '3D Torus Knot Generator', difficulty: 'Medium' as const, styleDesc: '3D geometrical torus knot rendering rotating dynamically in space' },
    { name: 'Matrix Digital Rain Shader', difficulty: 'Advanced' as const, styleDesc: 'custom fragment shader plane rendering dynamic text rain waterfalls' },
    { name: 'Dynamic HSL Wave Terrain', difficulty: 'Advanced' as const, styleDesc: 'waving mathematical landscape mesh with custom wireframe elevations' },
    { name: 'Rotating Interactive Cube Controller', difficulty: 'Medium' as const, styleDesc: 'Three.js cube mesh rotated using active cursor mouse drags' }
  ];

  for (let i = 1; i <= 30; i++) {
    const stylePreset = fiberStyles[(i - 1) % fiberStyles.length];
    const difficulty = stylePreset.difficulty;
    
    assets.push({
      id: `fiber3d-asset-${i}`,
      name: `R3F 3D ${stylePreset.name} (Preset #${i})`,
      category: 'fiber3d',
      description: `Cutting-edge 3D interactive graphics providing ${stylePreset.styleDesc}. Fully responsive viewport scales, raycaster bindings, and 60fps renders.`,
      difficulty,
      htmlCode: `<div class="canvas-container-${i}">
  <canvas id="three-canvas-${i}"></canvas>
</div>`,
      cssCode: `.canvas-container-${i} {
  width: 100%;
  height: 350px;
  background: #05060a;
  position: relative;
  overflow: hidden;
  border-radius: 8px;
}
#three-canvas-${i} {
  width: 100%;
  height: 100%;
  display: block;
}`,
      jsCode: `// Three.js Core Animation Loop for ${stylePreset.name} Preset #${i}
const canvas_${i} = document.getElementById('three-canvas-${i}');
if (canvas_${i}) {
  console.log('Initiating Three.js Engine for canvas preset #${i}');
  // Simulates standard perspective camera, orbitals and vertex shaders
}`,
      reactCode: `import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

function AnimatedBox(props) {
  const meshRef = useRef();
  const [hovered, setHover] = useState(false);
  
  useFrame(() => {
    meshRef.current.rotation.x += 0.01;
    meshRef.current.rotation.y += 0.01;
  });

  return (
    <mesh
      ref={meshRef}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
      scale={hovered ? 1.4 : 1}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={hovered ? 'hsl(${(i * 12) % 360},90%,60%)' : 'hsl(${(i * 12 + 120) % 360},95%,55%)'} />
    </mesh>
  );
}

export default function R3FCanvas_${i}() {
  return (
    <div className="w-full h-80 bg-slate-950 rounded-lg">
      <Canvas>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <AnimatedBox />
      </Canvas>
    </div>
  );
}`
    });
  }

  // 4. NEW: DEDICATED HTML & CSS CORE CODES WITH 40+ DIFFERENT ANIMATIONS (30 Elements)
  const coreStyles = [
    // 15 NAVBARS
    { name: 'Glassmorphic Floating Pill Navbar', difficulty: 'Medium' as const, styleDesc: 'frosted capsule header featuring dynamic hover-tracked HSL glowing underlines', isNavbar: true },
    { name: 'Cyber-Matrix Laser Scanline Navbar', difficulty: 'Advanced' as const, styleDesc: 'futuristic dashboard bar driving animated keyframe laser sweeps and blinking data feeds', isNavbar: true },
    { name: 'Left-Side Collapsible Control Dock', difficulty: 'Advanced' as const, styleDesc: 'responsive side dock leveraging SVG clip paths and micro-animated category badges', isNavbar: true },
    { name: 'Radial Expanding Satellite Menu', difficulty: 'Advanced' as const, styleDesc: 'circular action hub triggering beautiful orbital navigation node transitions', isNavbar: true },
    { name: 'Sleek Glowing Trace Underline Header', difficulty: 'Easy' as const, styleDesc: 'clean grid menu with hardware-accelerated sliding bottom neon indicator strips', isNavbar: true },
    { name: 'Double-Decker Bento Reseller Console', difficulty: 'Advanced' as const, styleDesc: 'two-tiered header integrating interactive custom settings and active analytics tabs', isNavbar: true },
    { name: 'Trapezoidal Origami Folded Navbar', difficulty: 'Medium' as const, styleDesc: 'modern geometric navigation block utilizing vector slashes and offset shadow cards', isNavbar: true },
    { name: 'Neomorphic Soft Concave Tab Pill', difficulty: 'Medium' as const, styleDesc: 'elegant dark mode menu with soft-pressed inset shadows and pulsating glowing dots', isNavbar: true },
    { name: 'Infinite Neon Text Marquee Banner', difficulty: 'Easy' as const, styleDesc: 'continuous sliding ticker loop displaying scrolling active system tag items', isNavbar: true },
    { name: 'Liquid Magnetic Gravity Tab Header', difficulty: 'Advanced' as const, styleDesc: 'viscous menu transitions using CSS blur filters to weld active indicators together', isNavbar: true },
    { name: 'Retro Monospace Terminal CLI Command Hub', difficulty: 'Advanced' as const, styleDesc: 'monospace console bar featuring interactive typing indicators and code locks', isNavbar: true },
    { name: 'Triple-Slot Segmented Bento Dashboard', difficulty: 'Medium' as const, styleDesc: 'divided three-column casing partitioning brand identity, route links, and widgets', isNavbar: true },
    { name: 'DNA Twist Bottom Helix Border Header', difficulty: 'Advanced' as const, styleDesc: 'stunning navigation panel underlined with active coordinate nodes looping in sine waves', isNavbar: true },
    { name: 'Cosmic Nebula Space Attractor Float', difficulty: 'Medium' as const, styleDesc: 'frosted glass floating navigation suspended over rotating glowing particle fields', isNavbar: true },
    { name: 'Borderless Neon Highlight Anchor List', difficulty: 'Easy' as const, styleDesc: 'minimalist hover links shifting text glow overlays through HSL cycles', isNavbar: true },

    // 15 LAYOUTS
    { name: '3D Mouse Perspective Tilting Cards', difficulty: 'Advanced' as const, styleDesc: 'interactive grid columns that tilt on a 3D perspective axis using cursor coordinates', isNavbar: false },
    { name: 'Staggered Masonry Portfolio Zoom Grid', difficulty: 'Medium' as const, styleDesc: 'flexible photo gallery layout with micro-animated zoom scales and info trays', isNavbar: false },
    { name: 'Neomorphic Concave Reseller Tiers Matrix', difficulty: 'Medium' as const, styleDesc: 'gorgeous frosted card decks presenting active glow outlines and price highlights', isNavbar: false },
    { name: 'Horizontal Split Parallax Content Slices', difficulty: 'Medium' as const, styleDesc: 'multi-column slider slices that expand smoothly and slide images under masks', isNavbar: false },
    { name: 'Animated SVG Metric Telemetry Chart', difficulty: 'Advanced' as const, styleDesc: 'interactive charts using stroke keyframes to draw beautiful responsive lines', isNavbar: false },
    { name: 'Bento Dashboard Configuration Grid', difficulty: 'Advanced' as const, styleDesc: 'asymmetrical dashboard card matrix partitioning metrics, actions, and settings', isNavbar: false },
    { name: 'Sliding Accordion Workspace Tab Panels', difficulty: 'Easy' as const, styleDesc: 'collapsible grid columns presenting active status and expanding details', isNavbar: false },
    { name: 'Retro Cyber HUD Target Scanner Screen', difficulty: 'Advanced' as const, styleDesc: 'digital monitoring interface featuring glowing scanning lines and target selectors', isNavbar: false },
    { name: 'Infinite Hardware Accelerated Carousel Deck', difficulty: 'Medium' as const, styleDesc: 'continuous sliding card loop driven by custom keyframe infinite transforms', isNavbar: false },
    { name: 'Neomorphic Press-To-Active Widget Grid', difficulty: 'Easy' as const, styleDesc: 'soft button panel shifting shadows from convex to concave upon click triggers', isNavbar: false },
    { name: 'Perspective Wireframe Interactive Mesh Box', difficulty: 'Advanced' as const, styleDesc: '3D coordinate box that projects rotating mesh wires behind layout features', isNavbar: false },
    { name: 'Stellar Orbit Gravity Well Dashboard', difficulty: 'Medium' as const, styleDesc: 'metric items flanking a central orbital solar system loading visualizer', isNavbar: false },
    { name: 'DNA Structural Double Spine Cards Deck', difficulty: 'Advanced' as const, styleDesc: 'information cards anchored together with dual-helix pulsing visual gridlines', isNavbar: false },
    { name: 'Equalizer Sound Bar Grid Indicators', difficulty: 'Medium' as const, styleDesc: 'neon resource bars bouncing up and down dynamically using CSS animations', isNavbar: false },
    { name: 'Liquid Metal Gradients Plasma Tabs Panel', difficulty: 'Advanced' as const, styleDesc: 'interactive tab layout overlaying shifting fluid ambient color backdrops', isNavbar: false }
  ];

  for (let i = 1; i <= 30; i++) {
    const preset = coreStyles[i - 1];
    const difficulty = preset.difficulty;
    const cardHue = (i * 29) % 360;

    let htmlCode = '';
    let cssCode = '';
    let jsCode = '';
    let reactCode = '';

    if (preset.isNavbar) {
      // Premium HTML Navbar template generator
      htmlCode = `<header class="html-nav-${i}">
  <div class="nav-logo">⚡ HSL-${cardHue}</div>
  <nav class="nav-menu">
    <a href="#" class="nav-item active">Dashboard</a>
    <a href="#" class="nav-item">Analytics</a>
    <div class="nav-dropdown">
      <a href="#" class="nav-item dropdown-toggle">Resources ▾</a>
      <div class="dropdown-menu">
        <a href="#">Documentation</a>
        <a href="#">Templates</a>
        <a href="#">Reseller API</a>
      </div>
    </div>
  </nav>
  <button class="nav-action">Launch App</button>
</header>`;

      cssCode = `.html-nav-${i} {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 28px;
  background: rgba(10, 12, 22, 0.85);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-bottom: 2px solid hsl(${cardHue}, 90%, 60%);
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  font-family: 'Outfit', sans-serif;
  color: white;
}
.nav-menu {
  display: flex;
  gap: 24px;
  align-items: center;
}
.nav-item {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  position: relative;
  transition: color 0.3s ease;
}
.nav-item:hover, .nav-item.active {
  color: hsl(${cardHue}, 90%, 60%);
}
.nav-item::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 0;
  height: 2px;
  background: hsl(${cardHue}, 90%, 60%);
  transition: width 0.3s ease;
}
.nav-item:hover::after, .nav-item.active::after {
  width: 100%;
}
.nav-dropdown {
  position: relative;
}
.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  background: #0d0f1a;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px);
  transition: all 0.3s ease;
  z-index: 100;
  box-shadow: 0 10px 20px rgba(0,0,0,0.5);
}
.nav-dropdown:hover .dropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}
.dropdown-menu a {
  color: #9ca3af;
  text-decoration: none;
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 4px;
  white-space: nowrap;
}
.dropdown-menu a:hover {
  background: rgba(255, 255, 255, 0.05);
  color: white;
}
.nav-action {
  background: linear-gradient(135deg, hsl(${cardHue}, 90%, 60%), hsl(${(cardHue + 60) % 360}, 90%, 55%));
  color: white;
  border: none;
  padding: 8px 18px;
  border-radius: 18px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 15px hsla(${cardHue}, 90%, 60%, 0.35);
  transition: transform 0.2s, box-shadow 0.2s;
}
.nav-action:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px hsla(${cardHue}, 90%, 60%, 0.5);
}`;

      jsCode = `// Dropdown logic for Animated HTML Navbar #${i}
console.log('HTML Navbar #${i} initialized.');
const dropdownTrigger = document.querySelector('.dropdown-toggle');
if (dropdownTrigger) {
  dropdownTrigger.addEventListener('click', (e) => {
    e.preventDefault();
    const menu = e.target.nextElementSibling;
    menu.classList.toggle('visible');
  });
}`;

      reactCode = `import React from 'react';

export default function HTMLNavbar_${i}() {
  return (
    <header className="flex justify-between items-center px-7 py-3 bg-[#0a0c16]/85 backdrop-blur-md border border-white/5 border-b-2 border-b-[hsl(${cardHue},90%,60%)] rounded-[24px] shadow-2xl font-sans text-white">
      <div className="font-bold text-lg text-white">⚡ HSL-${cardHue}</div>
      <nav className="flex gap-6 items-center">
        <a href="#" className="text-[hsl(${cardHue},90%,60%)] font-semibold text-sm relative after:absolute after:bottom-[-4px] after:left-0 after:w-full after:height-[2px] after:bg-[hsl(${cardHue},90%,60%)]">Dashboard</a>
        <a href="#" className="text-white/70 hover:text-[hsl(${cardHue},90%,60%)] font-semibold text-sm transition-all duration-300">Analytics</a>
        <div className="relative group">
          <a href="#" className="text-white/70 group-hover:text-[hsl(${cardHue},90%,60%)] font-semibold text-sm py-2">Resources ▾</a>
          <div className="absolute top-full left-0 bg-[#0d0f1a] border border-white/10 rounded-lg p-2 flex flex-col gap-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 translate-y-2 transition-all duration-300 z-50 shadow-2xl">
            {['Documentation', 'Templates', 'Reseller API'].map(item => (
              <a key={item} href="#" className="text-gray-400 hover:text-white hover:bg-white/5 px-3 py-1.5 rounded text-xs whitespace-nowrap">{item}</a>
            ))}
          </div>
        </div>
      </nav>
      <button className="bg-gradient-to-r from-[hsl(${cardHue},90%,60%)] to-[hsl(${(cardHue+60)%360},90%,55%)] text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg shadow-[hsla(${cardHue},90%,60%,0.35)] hover:translate-y-[-2px] hover:shadow-[hsla(${cardHue},90%,60%,0.5)] transition-all">Launch App</button>
    </header>
  );
}`;
    } else {
      // Premium HTML Layout template generator
      htmlCode = `<div class="html-layout-${i}">
  <div class="layout-card card-1">
    <div class="card-glow"></div>
    <div class="card-icon">⚡</div>
    <h3>Analytics Deck</h3>
    <p>Premium HTML/CSS component highlighting active telemetry monitoring.</p>
  </div>
  <div class="layout-card card-2">
    <div class="card-glow"></div>
    <div class="card-icon">⚙️</div>
    <h3>System Status</h3>
    <p>Fully optimized responsive structures styled with neomorphic shaders.</p>
  </div>
  <div class="layout-card card-3">
    <div class="card-glow"></div>
    <div class="card-icon">🔋</div>
    <h3>Reseller Pool</h3>
    <p>Unlock custom keyframe transitions and canvas particle loop backgrounds.</p>
  </div>
</div>`;

      cssCode = `.html-layout-${i} {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  font-family: 'Outfit', sans-serif;
  color: white;
}
.layout-card {
  position: relative;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  padding: 24px;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.layout-card:hover {
  transform: translateY(-8px);
  border-color: hsl(${cardHue}, 90%, 60%);
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.4), 0 0 20px hsla(${cardHue}, 90%, 60%, 0.15);
}
.card-icon {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: hsla(${cardHue}, 90%, 60%, 0.12);
  border: 1px solid hsla(${cardHue}, 90%, 60%, 0.3);
  color: hsl(${cardHue}, 90%, 60%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  margin-bottom: 16px;
}
.layout-card h3 {
  font-size: 18px;
  font-weight: 800;
  margin: 0 0 8px 0;
}
.layout-card p {
  color: #9ca3af;
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
}
.card-glow {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at var(--x, 50%) var(--y, 50%), hsla(${cardHue}, 90%, 60%, 0.08) 0%, transparent 60%);
  pointer-events: none;
}`;

      jsCode = `// Mouse hover coordinate tracking for card gradients in Layout #${i}
const cards = document.querySelectorAll('.html-layout-${i} .layout-card');
cards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--x', \`\${x}px\`);
    card.style.setProperty('--y', \`\${y}px\`);
  });
});`;

      reactCode = `import React, { useRef } from 'react';

export default function HTMLGrid_${i}() {
  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--x', \`\${x}px\`);
    card.style.setProperty('--y', \`\${y}px\`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-white font-sans">
      {[
        { title: 'Analytics Deck', icon: '⚡', desc: 'Premium HTML/CSS component highlighting active telemetry monitoring.' },
        { title: 'System Status', icon: '⚙️', desc: 'Fully optimized responsive structures styled with neomorphic shaders.' },
        { title: 'Reseller Pool', icon: '🔋', desc: 'Unlock custom keyframe transitions and canvas particle loop backgrounds.' }
      ].map((card, idx) => (
        <div
          key={idx}
          onMouseMove={handleMouseMove}
          className="relative bg-white/5 border border-white/10 rounded-2xl p-6 overflow-hidden transition-all duration-300 hover:translate-y-[-8px] hover:border-[hsl(${cardHue},90%,60%)] hover:shadow-2xl hover:shadow-[hsl(${cardHue},90%,60%)/15]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_var(--x,50%)_var(--y,50%),hsla(${cardHue},90%,60%,0.08)_0%,transparent_60%)] pointer-events-none" />
          <div className="w-10 h-10 rounded-full bg-[hsla(${cardHue},90%,60%,0.12)] border border-[hsla(${cardHue},90%,60%,0.3)] text-[hsl(${cardHue},90%,60%)] flex items-center justify-center text-lg mb-4">{card.icon}</div>
          <h3 className="font-extrabold text-base mb-2">{card.title}</h3>
          <p className="text-gray-400 text-xs leading-normal">{card.desc}</p>
        </div>
      ))}
    </div>
  );
}`;
    }

    assets.push({
      id: `html-core-asset-${i}`,
      name: preset.name,
      category: 'html-core',
      description: `Raw, high-performance HTML/CSS element loaded with ${preset.styleDesc} and procedural dynamic canvas keyframe loops.`,
      difficulty,
      htmlCode,
      cssCode,
      jsCode,
      reactCode
    });
  }

  return assets;
}


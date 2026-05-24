'use client';

import React, { useState, useEffect, useRef } from 'react';
import GlassCard from '@/components/GlassCard';
import { getMarketplaceAssets, UIAsset } from '@/lib/marketplaceAssets';
import { 
  Package, 
  Code, 
  Sparkles, 
  Copy, 
  Check, 
  Lock, 
  Unlock, 
  ShoppingCart,
  Zap,
  Layers,
  Menu,
  Grid
} from 'lucide-react';

// DYNAMIC 60FPS NON-REPETITIVE PREVIEW ENGINE (Shared logic)
function DynamicPreviewBox({ category, index }: { category: 'navbar' | 'layout' | 'fiber3d'; index: number }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>('Home');
  const [radialHover, setRadialHover] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Unique HSL spectrum variables based on index
  const cardHue = (index * 13) % 360;
  const primaryColor = `hsl(${cardHue}, 85%, 60%)`;
  const primaryGlow = `hsla(${cardHue}, 85%, 60%, 0.18)`;
  const secondaryColor = `hsl(${(cardHue + 50) % 360}, 85%, 55%)`;

  const icons = ['📊', '📁', '⚙️', '🔍', '💾', '🔒', '🔑', '☁️', '🌍', '🖥️', '✉️', '📈', '🔔', '🔋', '🏆', '💎', '🚀', '🔮', '🎧', '📸'];
  const getIcon = (offset: number) => icons[(index + offset) % icons.length];

  // 60FPS animation loops
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    let time = 0;

    const render = () => {
      time += 0.025;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      // ==========================================
      // NAVBARS: 8 COMPLETELY DIFFERENT BACKGROUND ANIMATIONS
      // ==========================================
      if (category === 'navbar') {
        const animMode = index % 8;

        if (animMode === 0) {
          ctx.fillStyle = `hsla(${cardHue}, 80%, 55%, 0.12)`;
          for (let j = 0; j < 10; j++) {
            const x = (centerX + Math.cos(time * 0.4 + j * 1.5) * (width * 0.35)) % width;
            const y = (centerY + Math.sin(time * 0.2 + j * 2) * 20) % height;
            const radius = 12 + Math.sin(time + j) * 6;
            ctx.beginPath();
            ctx.arc(x < 0 ? x + width : x, y < 0 ? y + height : y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        else if (animMode === 1) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.25)`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let x = 0; x < width; x += 10) {
            const y = height - 20 + Math.sin(x * 0.04 + time * 1.8) * 8;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        else if (animMode === 2) {
          ctx.fillStyle = `hsla(${cardHue}, 90%, 70%, 0.35)`;
          for (let j = 0; j < 15; j++) {
            const r = ((j * 15 + time * 40) % 150);
            const angle = j * 0.4;
            const x = centerX + Math.cos(angle) * r;
            const y = centerY + Math.sin(angle) * r * 0.4;
            const size = 0.5 + (r * 0.015);
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        else if (animMode === 3) {
          ctx.fillStyle = `hsla(${cardHue}, 85%, 55%, 0.25)`;
          ctx.font = '8px monospace';
          for (let col = 0; col < 10; col++) {
            const x = centerX - 100 + col * 20;
            const y = (time * 45 + col * 12) % height;
            ctx.fillText(Math.random() > 0.5 ? '1' : '0', x, y);
          }
        }
        else if (animMode === 4) {
          const laserY = (time * 50) % height;
          ctx.strokeStyle = `hsla(${cardHue}, 90%, 60%, 0.35)`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, laserY);
          ctx.lineTo(width, laserY);
          ctx.stroke();
          ctx.fillStyle = `hsla(${cardHue}, 90%, 60%, 0.05)`;
          ctx.fillRect(0, laserY - 8, width, 16);
        }
        else if (animMode === 5) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.25)`;
          ctx.lineWidth = 1.5;
          for (let r = 0; r < 3; r++) {
            const radius = ((r * 40 + time * 35) % 120);
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        else if (animMode === 6) {
          ctx.fillStyle = primaryColor;
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.15)`;
          const pts: {x: number, y: number}[] = [];
          for (let j = 0; j < 8; j++) {
            const x = centerX - 120 + j * 34 + Math.sin(time + j) * 8;
            const y = centerY + Math.cos(time * 0.5 + j) * 15;
            pts.push({ x, y });
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.beginPath();
          for (let j = 0; j < pts.length - 1; j++) {
            ctx.moveTo(pts[j].x, pts[j].y);
            ctx.lineTo(pts[j+1].x, pts[j+1].y);
          }
          ctx.stroke();
        }
        else {
          ctx.fillStyle = `hsla(${cardHue}, 80%, 55%, 0.08)`;
          for (let j = 0; j < 2; j++) {
            const angle = time * 0.4 + j * Math.PI;
            const r = 35 + Math.sin(time + j) * 8;
            ctx.beginPath();
            ctx.arc(centerX + Math.cos(angle) * 30, centerY, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // ==========================================
      // LAYOUTS BACKGROUND: Cyberpunk Matrix dots
      // ==========================================
      else if (category === 'layout') {
        ctx.fillStyle = `hsla(${cardHue}, 80%, 60%, 0.08)`;
        const spacing = 14;
        const scrollOffset = (time * 8) % spacing;
        for (let x = 0; x < width; x += spacing) {
          for (let y = 0; y < height; y += spacing) {
            ctx.beginPath();
            ctx.arc(x, (y + scrollOffset) % height, 1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // ==========================================
      // 3D/FIBER: 12 HIGHLY DISTINCT 3D ANIMATION ENGINES
      // ==========================================
      else if (category === 'fiber3d') {
        const mode = index % 12;
        ctx.lineWidth = 1.5;

        if (mode === 0) {
          ctx.fillStyle = primaryColor;
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.18)`;
          const points: {x: number, y: number}[] = [];
          const count = 18;
          for (let j = 0; j < count; j++) {
            const angle = time * 0.8 + j * (Math.PI * 2 / count);
            const rX = 65 + Math.sin(time * 0.5 + j) * 20;
            const rY = 35 + Math.cos(time * 0.3 + j) * 15;
            const x = centerX + Math.cos(angle) * rX;
            const y = centerY + Math.sin(angle) * rY;
            points.push({ x, y });
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.beginPath();
          for (let j = 0; j < points.length; j++) {
            for (let k = j + 1; k < points.length; k++) {
              const d = Math.hypot(points[j].x - points[k].x, points[j].y - points[k].y);
              if (d < 45) {
                ctx.moveTo(points[j].x, points[j].y);
                ctx.lineTo(points[k].x, points[k].y);
              }
            }
          }
          ctx.stroke();
        }
        else if (mode === 1) {
          ctx.strokeStyle = primaryColor;
          const size = 30;
          const angle = time * 0.9;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          
          const vertices = [
            { x: -size, y: -size, z: -size }, { x: size, y: -size, z: -size },
            { x: size, y: size, z: -size }, { x: -size, y: size, z: -size },
            { x: -size, y: -size, z: size }, { x: size, y: -size, z: size },
            { x: size, y: size, z: size }, { x: -size, y: size, z: size }
          ];

          const projected = vertices.map(v => {
            let x1 = v.x * cosA - v.z * sinA;
            let z1 = v.x * sinA + v.z * cosA;
            let y2 = v.y * cosA - z1 * sinA;
            let z2 = v.y * sinA + z1 * cosA;
            
            const depth = 220 / (220 + z2);
            return {
              x: centerX + x1 * depth,
              y: centerY + y2 * depth
            };
          });

          const drawLine = (a: number, b: number) => {
            ctx.beginPath();
            ctx.moveTo(projected[a].x, projected[a].y);
            ctx.lineTo(projected[b].x, projected[b].y);
            ctx.stroke();
          };

          ctx.strokeStyle = primaryColor;
          drawLine(0, 1); drawLine(1, 2); drawLine(2, 3); drawLine(3, 0);
          ctx.strokeStyle = secondaryColor;
          drawLine(4, 5); drawLine(5, 6); drawLine(6, 7); drawLine(7, 4);
          ctx.strokeStyle = `rgba(255,255,255,0.15)`;
          drawLine(0, 4); drawLine(1, 5); drawLine(2, 6); drawLine(3, 7);
        }
        else if (mode === 2) {
          const count = 16;
          for (let j = 0; j < count; j++) {
            const t = j * 0.4 + time * 1.5;
            const x = centerX - 100 + j * 14;
            const y1 = centerY + Math.sin(t) * 24;
            const y2 = centerY - Math.sin(t) * 24;

            ctx.strokeStyle = `hsla(${(cardHue + j * 5) % 360}, 80%, 60%, 0.25)`;
            ctx.beginPath();
            ctx.moveTo(x, y1);
            ctx.lineTo(x, y2);
            ctx.stroke();

            ctx.fillStyle = primaryColor;
            ctx.beginPath();
            ctx.arc(x, y1, 3, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = secondaryColor;
            ctx.beginPath();
            ctx.arc(x, y2, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        else if (mode === 3) {
          for (let row = -2; row <= 2; row++) {
            ctx.beginPath();
            const yOffset = row * 12;
            ctx.strokeStyle = `hsla(${cardHue}, 85%, ${50 + row * 8}%, ${0.7 - Math.abs(row) * 0.15})`;
            for (let x = 0; x < width; x += 8) {
              const y = centerY + yOffset + Math.sin(x * 0.03 + time * 1.6 + row * 0.4) * 14;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
        }
        else if (mode === 4) {
          ctx.strokeStyle = primaryColor;
          ctx.beginPath();
          const R = 45;
          const r = 18;
          const p = 12 + Math.sin(time) * 8;
          for (let theta = 0; theta < Math.PI * 4; theta += 0.05) {
            const x = centerX + (R - r) * Math.cos(theta) + p * Math.cos(((R - r) * theta) / r + time);
            const y = centerY + (R - r) * Math.sin(theta) - p * Math.sin(((R - r) * theta) / r + time);
            if (theta === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        else if (mode === 5) {
          ctx.fillStyle = `hsla(${cardHue}, 85%, 60%, 0.85)`;
          ctx.font = '9px monospace';
          const cols = 12;
          for (let col = 0; col < cols; col++) {
            const x = centerX - 120 + col * 22;
            const speed = 0.5 + (col % 3) * 0.3;
            const y = (time * 60 * speed + col * 15) % height;
            ctx.fillText(Math.random() > 0.5 ? '1' : '0', x, y);
            ctx.fillStyle = `hsla(${cardHue}, 85%, 60%, 0.2)`;
            ctx.fillText(Math.random() > 0.5 ? '1' : '0', x, (y - 12 + height) % height);
            ctx.fillStyle = `hsla(${cardHue}, 85%, 60%, 0.85)`;
          }
        }
        else if (mode === 6) {
          ctx.strokeStyle = primaryColor;
          ctx.beginPath();
          const p = 3;
          const q = 7;
          const radius = 32;
          for (let t = 0; t < Math.PI * 2; t += 0.02) {
            const rOffset = radius + 12 * Math.sin(q * t + time * 1.5);
            const x = centerX + rOffset * Math.cos(p * t + time * 0.5);
            const y = centerY + rOffset * Math.sin(p * t + time * 0.5) * 0.6;
            if (t === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        else if (mode === 7) {
          const count = 35;
          for (let j = 0; j < count; j++) {
            const t = time * 0.8 + j * 0.2;
            const dist = 60 - (j * 1.5);
            if (dist < 2) continue;
            const x = centerX + Math.cos(t) * dist;
            const y = centerY + Math.sin(t) * dist * 0.5;
            ctx.fillStyle = `hsla(${(cardHue + j * 4) % 360}, 85%, 60%, ${dist / 60})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.5 + dist * 0.04, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        else if (mode === 8) {
          for (let j = 0; j < 25; j++) {
            const t = (time + j * 0.1) % 2;
            const angle = -Math.PI / 2 + Math.sin(j * 10) * 0.4;
            const speed = 1.6 + Math.cos(j) * 0.5;
            const x = centerX + Math.cos(angle) * (speed * t * 45);
            const y = centerY + Math.sin(angle) * (speed * t * 45) + (t * t * 15);
            const opacity = 1 - (t / 2);
            ctx.fillStyle = `hsla(${(cardHue + j * 12) % 360}, 95%, 65%, ${opacity})`;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        else if (mode === 9) {
          ctx.fillStyle = `hsla(${cardHue}, 80%, 55%, 0.35)`;
          for (let j = 0; j < 3; j++) {
            const angle = time * 0.5 + j * (Math.PI * 2 / 3);
            ctx.beginPath();
            ctx.arc(centerX + Math.cos(angle) * 15, centerY + Math.sin(angle) * 8, 25 + Math.sin(time + j * 2) * 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        else if (mode === 10) {
          ctx.strokeStyle = primaryColor;
          ctx.fillStyle = `hsla(${cardHue}, 85%, 60%, 0.15)`;
          ctx.beginPath();
          for (let x = 0; x < width; x += 10) {
            const y1 = centerY + Math.sin(x * 0.03 + time) * 20;
            const y2 = centerY + Math.cos(x * 0.03 + time) * 20;
            if (x === 0) ctx.moveTo(x, y1);
            else ctx.lineTo(x, y1);
            ctx.fillRect(x - 2, y2 - 2, 4, 4);
          }
          ctx.stroke();
        }
        else {
          ctx.strokeStyle = `hsla(${cardHue}, 80%, 60%, 0.25)`;
          ctx.beginPath();
          ctx.arc(centerX, centerY, 40, 0, Math.PI * 2);
          ctx.stroke();

          for (let j = 0; j < 3; j++) {
            const angle = time * 1.2 + (j * Math.PI * 2) / 3;
            const satX = centerX + Math.cos(angle) * 40;
            const satY = centerY + Math.sin(angle) * 40;
            ctx.fillStyle = j === 0 ? primaryColor : secondaryColor;
            ctx.beginPath();
            ctx.arc(satX, satY, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      animFrame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animFrame);
  }, [category, index, cardHue, primaryColor, secondaryColor]);

  // RENDERS 8 COMPLETELY DIFFERENT NAVBAR SHAPES & LAYOUT DESIGNS (STRUCTURAL SHAPES)
  if (category === 'navbar') {
    const shapeMode = index % 8;

    return (
      <div style={{ padding: '0', background: '#090a12', borderRadius: '12px', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        {/* Unique Background Canvas Animation */}
        <canvas
          ref={canvasRef}
          width={400}
          height={140}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1, pointerEvents: 'none' }}
        />
        
        {/* SHAPE 1: Frosted Glass Floating Capsule */}
        {shapeMode === 0 && (
          <div style={{ width: '90%', height: '48px', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifySpace: 'between', justifyContent: 'space-between', padding: '0 16px', boxShadow: '0 10px 25px rgba(0,0,0,0.4)', zIndex: 2, position: 'relative' }}>
            <div style={{ fontWeight: 800, color: 'white', fontSize: '10px' }}>💊 PILL-{index}</div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '9px', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
              <span style={{ color: 'white' }}>Link1</span>
              <span>Link2</span>
            </div>
            <button style={{ padding: '4px 10px', borderRadius: '12px', background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`, border: 'none', color: 'white', fontSize: '9px', fontWeight: 700 }}>Act</button>
          </div>
        )}

        {/* SHAPE 2: Sleek Full-Width Border Header */}
        {shapeMode === 1 && (
          <div style={{ width: '100%', height: '40px', background: 'rgba(7, 8, 13, 0.85)', borderBottom: `2px solid ${primaryColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', zIndex: 2, position: 'absolute', top: 0 }}>
            <div style={{ fontWeight: 800, color: 'white', fontSize: '10px', letterSpacing: '1px' }}>➖ SLIM-{index}</div>
            <div style={{ display: 'flex', gap: '12px', fontSize: '9px', color: 'white', fontWeight: 500 }}>
              <span>Home</span>
              <span>Fleet</span>
              <span>Price</span>
            </div>
          </div>
        )}

        {/* SHAPE 3: Left Vertical Control Sidebar Dock */}
        {shapeMode === 2 && (
          <div style={{ width: '42px', height: '90%', background: 'rgba(18, 20, 36, 0.9)', borderRight: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', zIndex: 2, position: 'absolute', left: '10px', boxShadow: '5px 0 15px rgba(0,0,0,0.5)' }}>
            <div style={{ fontWeight: 800, color: primaryColor, fontSize: '12px' }}>⚓</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '10px' }}>
              <span>🏠</span>
              <span>📦</span>
              <span>⚙️</span>
            </div>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: secondaryColor }}></div>
          </div>
        )}

        {/* SHAPE 4: Cyber-Neon Square Box */}
        {shapeMode === 3 && (
          <div style={{ width: '88%', height: '52px', background: 'rgba(7,8,13,0.9)', border: `2px double ${primaryColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', zIndex: 2, position: 'relative', boxShadow: `0 0 15px ${primaryGlow}` }}>
            <div style={{ fontWeight: 800, color: 'white', fontSize: '11px', textShadow: `0 0 8px ${primaryColor}` }}>⚡ CYBER-{index}</div>
            <div style={{ display: 'flex', gap: '10px', fontSize: '8px', color: '#00ffcc', fontWeight: 700, textTransform: 'uppercase' }}>
              <span>[Main]</span>
              <span>[Docs]</span>
            </div>
            <button style={{ padding: '4px 8px', background: 'transparent', border: `1px solid ${secondaryColor}`, color: secondaryColor, fontSize: '9px', fontWeight: 700, cursor: 'pointer' }}>INIT</button>
          </div>
        )}

        {/* SHAPE 5: Center Logo Split Header */}
        {shapeMode === 4 && (
          <div style={{ width: '92%', height: '46px', background: 'rgba(20,20,30,0.8)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', padding: '0 15px', zIndex: 2, position: 'relative' }}>
            <div style={{ display: 'flex', gap: '8px', fontSize: '9px', color: 'rgba(255,255,255,0.6)' }}>
              <span>About</span>
              <span>Blog</span>
            </div>
            <div style={{ fontWeight: 800, color: 'white', fontSize: '12px', background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>🎯 SPLIT-{index}</div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '9px', color: 'rgba(255,255,255,0.6)', justifyContent: 'flex-end' }}>
              <span>Shop</span>
              <span>Contact</span>
            </div>
          </div>
        )}

        {/* SHAPE 6: Neo-Brutalist Thick Offset Block */}
        {shapeMode === 5 && (
          <div style={{ width: '85%', height: '48px', background: '#1e293b', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', zIndex: 2, position: 'relative', boxShadow: `4px 4px 0px ${primaryColor}` }}>
            <div style={{ fontWeight: 900, color: 'white', fontSize: '11px' }}>📟 RAW-{index}</div>
            <div style={{ display: 'flex', gap: '10px', fontSize: '9px', color: 'white', fontWeight: 800 }}>
              <u>index</u>
              <u>items</u>
            </div>
            <button style={{ padding: '3px 8px', background: 'white', border: '1.5px solid black', color: 'black', fontSize: '9px', fontWeight: 900 }}>BUY</button>
          </div>
        )}

        {/* SHAPE 7: Double-Decker Deck Header */}
        {shapeMode === 6 && (
          <div style={{ width: '92%', height: '58px', background: 'rgba(15,15,25,0.85)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', display: 'flex', flexDirection: 'column', padding: '4px 10px', zIndex: 2, position: 'relative', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', pb: '2px', fontSize: '8px', color: 'rgba(255,255,255,0.4)' }}>
              <span>System active</span>
              <span>reseller: {index * 3}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 800, color: 'white', fontSize: '10px' }}>🥞 DECK-{index}</div>
              <div style={{ display: 'flex', gap: '6px', fontSize: '8px', color: primaryColor, fontWeight: 700 }}>
                <span>[Overview]</span>
                <span>[Console]</span>
              </div>
            </div>
          </div>
        )}

        {/* SHAPE 8: Circular Floating Hub Menu */}
        {shapeMode === 7 && (
          <div 
            onMouseEnter={() => setRadialHover(true)}
            onMouseLeave={() => setRadialHover(false)}
            style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, position: 'relative' }}
          >
            {/* Extended orbital dots on hover */}
            {['🏠', '💬', '⚙️'].map((ico, idxOffset) => {
              const angle = (idxOffset * 45 * Math.PI) / 180;
              const radius = radialHover ? 40 : 0;
              const tx = Math.cos(angle) * radius;
              const ty = Math.sin(angle) * radius;
              return (
                <div
                  key={idxOffset}
                  style={{
                    position: 'absolute',
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: '#1d2038',
                    border: `1.5px solid ${primaryColor}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    transform: `translate(${tx}px, ${ty}px) scale(${radialHover ? 1 : 0})`,
                    opacity: radialHover ? 1 : 0,
                    boxShadow: `0 0 10px ${primaryGlow}`,
                    zIndex: 5
                  }}
                >
                  {ico}
                </div>
              );
            })}
            
            <button
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                border: 'none',
                color: 'white',
                fontSize: '15px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: `0 0 12px ${primaryGlow}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
                transform: radialHover ? 'rotate(135deg)' : 'none',
                transition: 'transform 0.4s ease'
              }}
            >
              +
            </button>
            <span style={{ position: 'absolute', bottom: '8px', fontSize: '8px', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>Hover Trigger Hub!</span>
          </div>
        )}
      </div>
    );
  }

  // Renders Card Grid Sandbox layout
  if (category === 'layout') {
    return (
      <div style={{ padding: '24px 15px', background: '#090a12', borderRadius: '12px', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          width={400}
          height={140}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1, pointerEvents: 'none' }}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', width: '100%', zIndex: 2, position: 'relative' }}>
          {[0, 1, 2].map(i => (
            <div
              key={i}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{
                padding: '10px 8px',
                background: 'rgba(18, 20, 36, 0.9)',
                borderRadius: '8px',
                border: `1px solid ${hoveredIndex === i ? primaryColor : 'rgba(255,255,255,0.03)'}`,
                boxShadow: hoveredIndex === i ? `0 0 12px ${primaryGlow}` : 'none',
                transform: hoveredIndex === i ? 'translateY(-3px)' : 'none',
                transition: 'var(--transition)',
                cursor: 'pointer',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '11px', marginBottom: '3px' }}>{getIcon(i)}</div>
              <div style={{ fontSize: '9px', fontWeight: 700, color: hoveredIndex === i ? primaryColor : 'white', transition: 'color 0.2s' }}>Item-{index + i}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 3D FIBER PREVIEW PRESET (12 distinct modes)
  return (
    <div style={{ padding: '10px', background: '#05060a', borderRadius: '12px', height: '140px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      <canvas
        ref={canvasRef}
        width={380}
        height={100}
        style={{ width: '100%', height: '100px', display: 'block', borderRadius: '8px', zIndex: 2 }}
      />
      <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', zIndex: 3 }}>
        <span style={{ color: primaryColor }}>●</span>
        <span>R3F Canvas Preset Mode #{index % 12 + 1}</span>
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  const [userPlan, setUserPlan] = useState<'starter' | 'agency'>('starter');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTabMap, setActiveTabMap] = useState<Record<string, 'html-css-js' | 'react-tailwind'>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load the 90 programmatically generated premium components
  const assets: UIAsset[] = getMarketplaceAssets();

  // Fetch plan from API session
  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.success && data.user) {
          setUserPlan(data.user.plan || 'starter');
        }
      } catch (e) {
        console.error('Error fetching plan:', e);
      }
    };
    fetchPlan();
  }, []);

  const handleUpgradePlan = () => {
    setUserPlan('agency');
    alert("⚡ Demo Upgrade Successful! Reseller plan upgraded to AGENCY PREMIUM. Enjoy unlimited code downloads and copying!");
  };

  const handleBuyAsset = (assetName: string) => {
    const confirmBuy = window.confirm(`Unlock "${assetName}" for $9.99? (Demo Mode - No real card charged)`);
    if (confirmBuy) {
      setUserPlan('agency');
      alert(`🎉 Asset unlocked! You have been upgraded to Agency Premium to access all code packages!`);
    }
  };

  const handleCopyCode = (id: string, text: string) => {
    if (userPlan === 'starter') {
      alert("🔒 Code Copy Restricted! Please upgrade to Agency Premium to copy production-ready source code!");
      return;
    }
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtering assets
  const filteredAssets = selectedCategory === 'all' 
    ? assets 
    : assets.filter(a => a.category === selectedCategory);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      {/* Top Header Section */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px'
        }}
      >
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Package style={{ color: 'var(--primary)' }} /> Code Packages Marketplace
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Premium copy-pasteable HTML, CSS, JS and React layout components designed to accelerate your client customizers.
          </p>
        </div>

        {/* Dynamic Demo Plan Switcher */}
        <div 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border-glass)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-lg)'
          }}
        >
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Demo Mode Reseller Plan:</span>
          <div style={{ display: 'flex', gap: '4px', background: '#0b0c15', padding: '3px', borderRadius: 'var(--radius-md)' }}>
            <button
              onClick={() => setUserPlan('starter')}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                background: userPlan === 'starter' ? '#1f2937' : 'transparent',
                color: userPlan === 'starter' ? '#ef4444' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 700,
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Lock size={10} /> Starter (Locked)
            </button>
            <button
              onClick={() => setUserPlan('agency')}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                background: userPlan === 'agency' ? 'var(--primary)' : 'transparent',
                color: userPlan === 'agency' ? 'white' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 700,
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Unlock size={10} /> Agency (Unlocked)
            </button>
          </div>
        </div>
      </div>

      {/* Categories Filter Tabs */}
      <div 
        style={{ 
          display: 'flex', 
          gap: '8px', 
          overflowX: 'auto',
          paddingBottom: '10px',
          borderBottom: '1px solid var(--border-glass)' 
        }}
      >
        {[
          { id: 'all', label: 'Show All Assets', icon: Layers },
          { id: 'navbar', label: '30 Navbars & Headers', icon: Menu },
          { id: 'layout', label: '30 Grids & Layouts', icon: Grid },
          { id: 'fiber3d', label: '30 Fiber 3D Animations', icon: Sparkles }
        ].map(cat => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: 'var(--radius-md)',
                background: selectedCategory === cat.id ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'rgba(255,255,255,0.02)',
                border: selectedCategory === cat.id ? 'none' : '1px solid var(--border-glass)',
                color: 'white',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'var(--transition)',
                whiteSpace: 'nowrap',
                boxShadow: selectedCategory === cat.id ? 'var(--shadow-neon)' : 'none'
              }}
            >
              <Icon size={14} />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Main Grid Marketplace */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(480px, 1fr))', gap: '30px' }}>
        {filteredAssets.map((asset, idx) => {
          const activeTab = activeTabMap[asset.id] || 'html-css-js';
          
          let codeToShow = '';
          if (activeTab === 'html-css-js') {
            codeToShow = `/* === HTML === */\n${asset.htmlCode}\n\n/* === CSS === */\n${asset.cssCode}\n\n/* === JS === */\n${asset.jsCode}`;
          } else {
            codeToShow = asset.reactCode;
          }

          const cardHue = (idx * 17) % 360;
          const primaryColor = `hsl(${cardHue}, 85%, 60%)`;
          const primaryGlow = `hsla(${cardHue}, 85%, 60%, 0.15)`;

          return (
            <GlassCard key={asset.id} style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
              {/* Header inside Card */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'white', margin: 0 }}>{asset.name}</h3>
                    <span 
                      style={{
                        padding: '2px 8px',
                        borderRadius: '10px',
                        fontSize: '9px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        background: 'rgba(255,255,255,0.02)',
                        color: primaryColor,
                        border: `1px solid ${primaryGlow}`
                      }}
                    >
                      {asset.difficulty}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
                    {asset.description}
                  </p>
                </div>
              </div>

              {/* LIVE DEMO SANDBOX PREVIEW CONTAINER */}
              <div>
                <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                  Live Component Canvas
                </span>
                <DynamicPreviewBox category={asset.category} index={idx} />
              </div>

              {/* CODE AND TOGGLES SECTION */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', padding: '3px', borderRadius: 'var(--radius-md)' }}>
                    <button
                      onClick={() => setActiveTabMap({ ...activeTabMap, [asset.id]: 'html-css-js' })}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: activeTab === 'html-css-js' ? '#1e2030' : 'transparent',
                        color: activeTab === 'html-css-js' ? 'white' : 'var(--text-secondary)',
                        border: 'none',
                        fontWeight: 600,
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                    >
                      HTML/CSS/JS
                    </button>
                    <button
                      onClick={() => setActiveTabMap({ ...activeTabMap, [asset.id]: 'react-tailwind' })}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: activeTab === 'react-tailwind' ? '#1e2030' : 'transparent',
                        color: activeTab === 'react-tailwind' ? 'white' : 'var(--text-secondary)',
                        border: 'none',
                        fontWeight: 600,
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                    >
                      React/Tailwind
                    </button>
                  </div>

                  <button
                    onClick={() => handleCopyCode(asset.id, codeToShow)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-md)',
                      background: copiedId === asset.id ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${copiedId === asset.id ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-glass)'}`,
                      color: copiedId === asset.id ? '#10b981' : 'white',
                      fontWeight: 600,
                      fontSize: '11px',
                      cursor: 'pointer',
                      transition: 'var(--transition)'
                    }}
                  >
                    {copiedId === asset.id ? <Check size={12} /> : <Copy size={12} />}
                    {copiedId === asset.id ? 'Copied' : 'Copy Code'}
                  </button>
                </div>

                {/* TEXTAREA PREVIEW BLOCK */}
                <div style={{ height: '220px', position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                  <textarea
                    readOnly
                    value={
                      userPlan === 'starter'
                        ? codeToShow.split('\n').slice(0, 5).join('\n') + `\n\n... [🔒 SOURCE CODE LOCKED - UPGRADE TO AGENCY PLAN]`
                        : codeToShow
                    }
                    style={{
                      width: '100%',
                      height: '100%',
                      background: '#07080d',
                      color: activeTab === 'react-tailwind' ? '#c0caf5' : '#ff007f',
                      border: 'none',
                      fontFamily: 'monospace',
                      fontSize: '11px',
                      padding: '16px',
                      resize: 'none',
                      outline: 'none',
                      filter: userPlan === 'starter' ? 'blur(6px)' : 'none',
                      userSelect: userPlan === 'starter' ? 'none' : 'auto',
                      pointerEvents: userPlan === 'starter' ? 'none' : 'auto',
                      lineHeight: 1.6
                    }}
                  />

                  {/* Locked Paywall Glass Layer */}
                  {userPlan === 'starter' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(7, 8, 13, 0.8)',
                        backdropFilter: 'blur(8px)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '20px',
                        gap: '12px',
                        zIndex: 10,
                        textAlign: 'center'
                      }}
                    >
                      <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        🔒 Component Code Locked
                      </h4>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0, maxWidth: '280px', lineHeight: 1.4 }}>
                        Free trial accounts are restricted from accessing copyable UI asset libraries.
                      </p>
                      
                      <div style={{ display: 'flex', gap: '8px', width: '100%', justifyContent: 'center', marginTop: '4px' }}>
                        <button
                          onClick={() => handleBuyAsset(asset.name)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '10px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <ShoppingCart size={10} /> Buy Asset $9.99
                        </button>
                        <button
                          onClick={handleUpgradePlan}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                            border: 'none',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '10px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            boxShadow: 'var(--shadow-neon)'
                          }}
                        >
                          <Zap size={10} /> Upgrade Reseller Plan
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}

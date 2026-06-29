import React, { useState, useEffect, useRef } from 'react';

interface DynamicPreviewBoxProps {
  category: 'navbar' | 'layout' | 'fiber3d' | 'html-core';
  index: number;
}

export default function DynamicPreviewBox({ category, index }: DynamicPreviewBoxProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>('Home');
  const [radialHover, setRadialHover] = useState<boolean>(false);
  const [previewDevice, setPreviewDevice] = useState<'laptop' | 'tablet' | 'mobile'>('laptop');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInViewport, setIsInViewport] = useState<boolean>(false);

  // Generate a distinct hue spectrum bound directly to index (1 to 30)
  const cardHue = (index * 23) % 360;
  const primaryColor = `hsl(${cardHue}, 90%, 60%)`;
  const primaryGlow = `hsla(${cardHue}, 90%, 60%, 0.25)`;
  const secondaryColor = `hsl(${(cardHue + 80) % 360}, 90%, 55%)`;

  const icons = ['📊', '📁', '⚙️', '🔍', '💾', '🔒', '🔑', '☁️', '🌍', '🖥️', '✉️', '📈', '🔔', '🔋', '🏆', '💎', '🚀', '🔮', '🎧', '📸', '🎨', '🚀', '⚡', '✨', '🔥', '👾', '🌀', '🎮', '💡', '🎵'];
  const getIcon = (offset: number) => icons[(index + offset) % icons.length];

  const wrapResponsive = (content: React.ReactNode) => {
    const widthVal = previewDevice === 'laptop' ? '100%' : previewDevice === 'tablet' ? '380px' : '240px';
    return (
      <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
        {/* Device resizer toolbar */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px', marginBottom: '4px' }}>
          {[
            { id: 'laptop', label: '💻 Laptop' },
            { id: 'tablet', label: '📟 Tablet' },
            { id: 'mobile', label: '📱 Phone' }
          ].map(dev => (
            <button
              key={dev.id}
              onClick={() => setPreviewDevice(dev.id as any)}
              style={{
                padding: '2px 8px',
                borderRadius: '6px',
                background: previewDevice === dev.id ? 'var(--primary)' : 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-glass)',
                color: 'white',
                fontWeight: 600,
                fontSize: '9px',
                cursor: 'pointer',
                transition: 'var(--transition)'
              }}
            >
              {dev.label}
            </button>
          ))}
        </div>
        {/* Responsive centered wrapper */}
        <div 
          style={{ 
            width: widthVal, 
            margin: '0 auto', 
            transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            position: 'relative'
          }}
        >
          {content}
        </div>
      </div>
    );
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(([entry]) => {
      setIsInViewport(entry.isIntersecting);
    }, { threshold: 0.05 });
    observer.observe(container);
    return () => {
      observer.unobserve(container);
    };
  }, []);

  useEffect(() => {
    if (!isInViewport) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    let animFrame: number;
    let active = true;
    let renderer: any;

    if (category === 'fiber3d') {
      const loadThree = () => {
        if ((window as any).THREE) return Promise.resolve();
        
        let globalWin = window as any;
        if (!globalWin.threeLoadingPromise) {
          globalWin.threeLoadingPromise = new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js';
            script.onload = () => resolve();
            script.onerror = (err) => {
              globalWin.threeLoadingPromise = null;
              reject(err);
            };
            document.head.appendChild(script);
          });
        }
        return globalWin.threeLoadingPromise;
      };

      loadThree().then(() => {
        if (!active) return;
        const THREE = (window as any).THREE;
        if (!THREE) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
        renderer.setSize(canvas.clientWidth, canvas.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);
        const pointLight = new THREE.PointLight(0xffffff, 0.8);
        pointLight.position.set(10, 10, 10);
        scene.add(pointLight);

        let mesh: any;
        let animateCallback = (time: number) => {};

        const mode = index % 30;

        if (mode === 0) {
          const count = 300;
          const geometry = new THREE.BufferGeometry();
          const positions = new Float32Array(count * 3);
          for (let j = 0; j < count * 3; j++) {
            positions[j] = (Math.random() - 0.5) * 5;
          }
          geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          const material = new THREE.PointsMaterial({ color: 0x00ffcc, size: 0.05 });
          mesh = new THREE.Points(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.y = time * 0.1;
            mesh.rotation.x = Math.sin(time * 0.05) * 0.2;
          };
        } else if (mode === 1) {
          const geometry = new THREE.SphereGeometry(1.2, 16, 16);
          const material = new THREE.MeshStandardMaterial({ color: 0x3b82f6, wireframe: true });
          mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.x = time * 0.2;
            mesh.rotation.y = time * 0.3;
          };
        } else if (mode === 2) {
          const geometry = new THREE.PlaneGeometry(3.5, 2, 24, 24);
          const material = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, wireframe: true, side: THREE.DoubleSide });
          mesh = new THREE.Mesh(geometry, material);
          mesh.rotation.x = -Math.PI / 3;
          scene.add(mesh);
          const pos = geometry.attributes.position;
          animateCallback = (time) => {
            for (let j = 0; j < pos.count; j++) {
              const u = pos.getX(j);
              const v = pos.getY(j);
              const z = Math.sin(u * 2 + time * 2) * 0.2 + Math.cos(v * 2 + time * 1.5) * 0.15;
              pos.setZ(j, z);
            }
            pos.needsUpdate = true;
          };
        } else if (mode === 3) {
          const group = new THREE.Group();
          const geometry = new THREE.BoxGeometry(0.4, 0.4, 0.4);
          const material = new THREE.MeshStandardMaterial({ color: 0xec4899, wireframe: true });
          for (let x = -1; x <= 1; x += 1) {
            for (let y = -1; y <= 1; y += 1) {
              const box = new THREE.Mesh(geometry, material);
              box.position.set(x * 0.6, y * 0.6, 0);
              group.add(box);
            }
          }
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.x = time * 0.3;
            mesh.rotation.y = time * 0.2;
            mesh.children.forEach((child: any, idx: number) => {
              child.scale.setScalar(1 + Math.sin(time * 2 + idx) * 0.15);
            });
          };
        } else if (mode === 4) {
          const count = 400;
          const geometry = new THREE.BufferGeometry();
          const positions = new Float32Array(count * 3);
          const colors = new Float32Array(count * 3);
          for (let j = 0; j < count; j++) {
            const angle = (j / count) * Math.PI * 2 * 4;
            const dist = (j / count) * 2;
            positions[j * 3] = Math.cos(angle) * dist + (Math.random() - 0.5) * 0.3;
            positions[j * 3 + 1] = Math.sin(angle) * dist * 0.6 + (Math.random() - 0.5) * 0.3;
            positions[j * 3 + 2] = (Math.random() - 0.5) * 0.4;
            colors[j * 3] = 0.9;
            colors[j * 3 + 1] = 0.3 + (j / count) * 0.5;
            colors[j * 3 + 2] = 0.7;
          }
          geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
          const material = new THREE.PointsMaterial({ size: 0.05, vertexColors: true });
          mesh = new THREE.Points(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.z = time * 0.08;
            mesh.rotation.x = Math.sin(time * 0.04) * 0.1;
          };
        } else if (mode === 5) {
          const group = new THREE.Group();
          const spheres: any[] = [];
          const geom = new THREE.SphereGeometry(0.2, 8, 8);
          const colors = [0xff3b30, 0x34c759, 0x007aff];
          for (let j = 0; j < 3; j++) {
            const mat = new THREE.MeshStandardMaterial({ color: colors[j], wireframe: true });
            const sphere = new THREE.Mesh(geom, mat);
            sphere.position.set((j - 1) * 0.8, 0, 0);
            group.add(sphere);
            spheres.push({
              mesh: sphere,
              vel: new THREE.Vector3((Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.04, 0)
            });
          }
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            spheres.forEach(s => {
              s.mesh.position.add(s.vel);
              if (Math.abs(s.mesh.position.x) > 1.5) s.vel.x *= -1;
              if (Math.abs(s.mesh.position.y) > 0.8) s.vel.y *= -1;
              s.mesh.rotation.x += 0.02;
              s.mesh.rotation.y += 0.01;
            });
          };
        } else if (mode === 6) {
          const geometry = new THREE.TorusKnotGeometry(0.7, 0.22, 64, 8, 3, 5);
          const material = new THREE.MeshStandardMaterial({ color: 0xa855f7, wireframe: true });
          mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.x = time * 0.15;
            mesh.rotation.y = time * 0.2;
          };
        } else if (mode === 7) {
          const count = 250;
          const geometry = new THREE.BufferGeometry();
          const positions = new Float32Array(count * 3);
          const speeds: number[] = [];
          for (let j = 0; j < count; j++) {
            positions[j * 3] = (Math.random() - 0.5) * 4;
            positions[j * 3 + 1] = (Math.random() - 0.5) * 3;
            positions[j * 3 + 2] = (Math.random() - 0.5) * 1;
            speeds.push(0.01 + Math.random() * 0.02);
          }
          geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          const material = new THREE.PointsMaterial({ color: 0x39ff14, size: 0.04 });
          mesh = new THREE.Points(geometry, material);
          scene.add(mesh);
          const pos = geometry.attributes.position;
          animateCallback = (time) => {
            for (let j = 0; j < count; j++) {
              let y = pos.getY(j);
              y -= speeds[j];
              if (y < -1.5) y = 1.5;
              pos.setY(j, y);
            }
            pos.needsUpdate = true;
          };
        } else if (mode === 8) {
          const geometry = new THREE.PlaneGeometry(4, 3, 20, 20);
          const material = new THREE.MeshStandardMaterial({ color: 0x06b6d4, wireframe: true, side: THREE.DoubleSide });
          mesh = new THREE.Mesh(geometry, material);
          mesh.rotation.x = -Math.PI / 2.5;
          mesh.position.y = -0.3;
          scene.add(mesh);
          const pos = geometry.attributes.position;
          animateCallback = (time) => {
            for (let j = 0; j < pos.count; j++) {
              const u = pos.getX(j);
              const v = pos.getY(j);
              const z = Math.sin(u * 1.5 + time) * 0.25 + Math.cos(v * 1.5 + time * 0.8) * 0.2;
              pos.setZ(j, z);
            }
            pos.needsUpdate = true;
            material.color.setHSL((time * 0.05) % 1.0, 0.8, 0.5);
          };
        } else if (mode === 9) {
          const geometry = new THREE.BoxGeometry(1.3, 1.3, 1.3);
          const material = new THREE.MeshStandardMaterial({ color: 0xff007f, wireframe: true });
          mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.x = time * 0.25;
            mesh.rotation.y = time * 0.35;
          };
        } else if (mode === 10) {
          const group = new THREE.Group();
          const geometry = new THREE.ConeGeometry(0.8, 1.2, 4);
          const material = new THREE.MeshStandardMaterial({ color: 0x00ffcc, wireframe: true });
          const py1 = new THREE.Mesh(geometry, material);
          py1.position.y = 0.6;
          const py2 = new THREE.Mesh(geometry, material);
          py2.position.y = -0.6;
          py2.rotation.z = Math.PI;
          group.add(py1, py2);
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.y = time * 0.4;
            mesh.rotation.x = Math.sin(time) * 0.25;
          };
        } else if (mode === 11) {
          const count = 300;
          const geometry = new THREE.BufferGeometry();
          const positions = new Float32Array(count * 3);
          for (let j = 0; j < count; j++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 1.0 + Math.random() * 1.5;
            positions[j * 3] = Math.cos(angle) * dist;
            positions[j * 3 + 1] = Math.sin(angle) * dist;
            positions[j * 3 + 2] = (Math.random() - 0.5) * 0.5;
          }
          geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          const material = new THREE.PointsMaterial({ color: 0x06b6d4, size: 0.04 });
          mesh = new THREE.Points(geometry, material);
          scene.add(mesh);
          const pos = geometry.attributes.position;
          animateCallback = (time) => {
            const center = new THREE.Vector3(Math.cos(time) * 0.4, Math.sin(time) * 0.4, 0);
            for (let j = 0; j < count; j++) {
              let px = pos.getX(j);
              let py = pos.getY(j);
              const dx = center.x - px;
              const dy = center.y - py;
              px += dx * 0.01;
              py += dy * 0.01;
              pos.setX(j, px);
              pos.setY(j, py);
            }
            pos.needsUpdate = true;
            mesh.rotation.z = time * 0.15;
          };
        } else if (mode === 12) {
          const group = new THREE.Group();
          const count = 30;
          const geom = new THREE.SphereGeometry(0.08, 8, 8);
          const mat1 = new THREE.MeshBasicMaterial({ color: 0x8b5cf6 });
          const mat2 = new THREE.MeshBasicMaterial({ color: 0xec4899 });
          for (let j = 0; j < count; j++) {
            const angle = (j / count) * Math.PI * 4;
            const z = -1.2 + (j / count) * 2.4;
            const node1 = new THREE.Mesh(geom, mat1);
            node1.position.set(Math.cos(angle) * 0.6, Math.sin(angle) * 0.6, z);
            const node2 = new THREE.Mesh(geom, mat2);
            node2.position.set(Math.cos(angle + Math.PI) * 0.6, Math.sin(angle + Math.PI) * 0.6, z);
            group.add(node1, node2);
          }
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.y = time * 0.3;
            mesh.rotation.x = time * 0.1;
          };
        } else if (mode === 13) {
          const group = new THREE.Group();
          const material = new THREE.LineBasicMaterial({ color: 0x6366f1 });
          for (let x = -1.5; x <= 1.5; x += 0.5) {
            const points = [];
            for (let y = -1; y <= 1; y += 0.1) {
              points.push(new THREE.Vector3(x, y, 0));
            }
            const geom = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geom, material);
            group.add(line);
          }
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.children.forEach((child: any, idx: number) => {
              const pos = child.geometry.attributes.position;
              for (let j = 0; j < pos.count; j++) {
                const y = pos.getY(j);
                const z = Math.sin(y * 3 + time * 2 + idx) * 0.25;
                pos.setZ(j, z);
              }
              pos.needsUpdate = true;
            });
            mesh.rotation.y = time * 0.25;
          };
        } else if (mode === 14) {
          const count = 350;
          const geometry = new THREE.BufferGeometry();
          const positions = new Float32Array(count * 3);
          for (let j = 0; j < count; j++) {
            const angle = Math.random() * Math.PI * 2;
            const r = 0.5 + Math.random() * 2.5;
            positions[j * 3] = Math.cos(angle) * r;
            positions[j * 3 + 1] = Math.sin(angle) * r;
            positions[j * 3 + 2] = -5 + Math.random() * 5;
          }
          geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          const material = new THREE.PointsMaterial({ color: 0xffffff, size: 0.035 });
          mesh = new THREE.Points(geometry, material);
          scene.add(mesh);
          const pos = geometry.attributes.position;
          animateCallback = (time) => {
            for (let j = 0; j < count; j++) {
              let z = pos.getZ(j);
              z += 0.04;
              if (z > 1) z = -5;
              pos.setZ(j, z);
            }
            pos.needsUpdate = true;
            mesh.rotation.z = time * 0.05;
          };
        } else if (mode === 15) {
          const geometry = new THREE.SphereGeometry(1.2, 8, 8);
          const material = new THREE.MeshStandardMaterial({ color: 0x38bdf8, wireframe: true });
          mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.y = time * 0.2;
            mesh.rotation.z = time * 0.1;
          };
        } else if (mode === 16) {
          const group = new THREE.Group();
          const count = 40;
          const geom = new THREE.BoxGeometry(0.08, 0.08, 0.08);
          const mat1 = new THREE.MeshBasicMaterial({ color: 0xf472b6 });
          const mat2 = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
          for (let j = 0; j < count; j++) {
            const t = (j / count) * Math.PI * 2;
            const x = -1.5 + (j / count) * 3;
            const box1 = new THREE.Mesh(geom, mat1);
            box1.position.set(x, Math.sin(t * 2) * 0.6, Math.cos(t * 2) * 0.6);
            const box2 = new THREE.Mesh(geom, mat2);
            box2.position.set(x, -Math.sin(t * 2) * 0.6, -Math.cos(t * 2) * 0.6);
            group.add(box1, box2);
          }
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.x = time * 0.4;
            mesh.rotation.y = time * 0.1;
          };
        } else if (mode === 17) {
          const count = 200;
          const geometry = new THREE.BufferGeometry();
          const positions = new Float32Array(count * 3);
          const speeds: number[] = [];
          for (let j = 0; j < count; j++) {
            positions[j * 3] = -2 + Math.random() * 4;
            positions[j * 3 + 1] = -1.5 + Math.random() * 3;
            positions[j * 3 + 2] = (Math.random() - 0.5) * 0.2;
            speeds.push(0.015 + Math.random() * 0.02);
          }
          geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          const material = new THREE.PointsMaterial({ color: 0x22c55e, size: 0.03 });
          mesh = new THREE.Points(geometry, material);
          scene.add(mesh);
          const pos = geometry.attributes.position;
          animateCallback = (time) => {
            for (let j = 0; j < count; j++) {
              let y = pos.getY(j);
              y -= speeds[j];
              if (y < -1.5) y = 1.5;
              pos.setY(j, y);
            }
            pos.needsUpdate = true;
          };
        } else if (mode === 18) {
          const geometry = new THREE.ConeGeometry(0.6, 1.4, 8);
          const group = new THREE.Group();
          const material = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, wireframe: true });
          const cone1 = new THREE.Mesh(geometry, material);
          cone1.position.y = 0.35;
          const cone2 = new THREE.Mesh(geometry, material);
          cone2.position.y = -0.35;
          cone2.rotation.z = Math.PI;
          group.add(cone1, cone2);
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.x = time * 0.2;
            mesh.rotation.y = time * 0.35;
            mesh.rotation.z = time * 0.15;
          };
        } else if (mode === 19) {
          const points = [];
          const count = 120;
          for (let j = 0; j < count; j++) {
            const t = (j / count) * Math.PI * 2;
            const x = Math.cos(t) * 0.8 + Math.cos(t * 6) * 0.3;
            const y = Math.sin(t) * 0.8 + Math.sin(t * 6) * 0.3;
            points.push(new THREE.Vector3(x, y, 0));
          }
          const geometry = new THREE.BufferGeometry().setFromPoints(points);
          const material = new THREE.LineBasicMaterial({ color: 0xc084fc });
          mesh = new THREE.LineLoop(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.z = time * 0.3;
            mesh.scale.setScalar(1 + Math.sin(time * 3.0) * 0.08);
          };
        } else if (mode === 20) {
          const geometry = new THREE.ConeGeometry(1.0, 1.2, 3);
          const material = new THREE.MeshStandardMaterial({ color: 0xfb7185, wireframe: true });
          mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.x = time * 0.35;
            mesh.rotation.y = time * 0.2;
          };
        } else if (mode === 21) {
          const group = new THREE.Group();
          const geometry = new THREE.BoxGeometry(1.0, 1.0, 1.0);
          const material = new THREE.MeshStandardMaterial({ color: 0x818cf8, wireframe: true });
          for (let j = 0; j < 3; j++) {
            const box = new THREE.Mesh(geometry, material);
            box.scale.setScalar(0.4 + j * 0.4);
            group.add(box);
          }
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.y = time * 0.25;
            mesh.rotation.x = time * 0.15;
            mesh.children.forEach((child: any, idx: number) => {
              child.scale.setScalar((0.4 + idx * 0.4) * (1 + Math.sin(time * 2 + idx) * 0.12));
            });
          };
        } else if (mode === 22) {
          const count = 60;
          const geometry = new THREE.BufferGeometry();
          const positions = new Float32Array(count * 3);
          for (let j = 0; j < count / 2; j++) {
            const t = (j / (count / 2)) * Math.PI * 4;
            const z = -1.2 + (j / (count / 2)) * 2.4;
            positions[j * 6] = Math.cos(t) * 0.55;
            positions[j * 6 + 1] = Math.sin(t) * 0.55;
            positions[j * 6 + 2] = z;
            positions[j * 6 + 3] = Math.cos(t + Math.PI) * 0.55;
            positions[j * 6 + 4] = Math.sin(t + Math.PI) * 0.55;
            positions[j * 6 + 5] = z;
          }
          geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          const material = new THREE.PointsMaterial({ color: 0x34d399, size: 0.05 });
          mesh = new THREE.Points(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.y = time * 0.35;
            mesh.rotation.x = Math.sin(time * 0.1) * 0.25;
          };
        } else if (mode === 23) {
          const group = new THREE.Group();
          const count = 5;
          const material = new THREE.LineBasicMaterial({ color: 0xec4899 });
          for (let i = 0; i < count; i++) {
            const points = [];
            for (let x = -1.5; x <= 1.5; x += 0.05) {
              points.push(new THREE.Vector3(x, 0, 0));
            }
            const geom = new THREE.BufferGeometry().setFromPoints(points);
            const line = new THREE.Line(geom, material);
            line.position.y = -0.4 + i * 0.2;
            group.add(line);
          }
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.children.forEach((line: any, idx: number) => {
              const pos = line.geometry.attributes.position;
              for (let j = 0; j < pos.count; j++) {
                const x = pos.getX(j);
                const y = Math.sin(x * 4 + time * 3 + idx) * (0.1 + (idx * 0.04));
                pos.setY(j, y);
              }
              pos.needsUpdate = true;
            });
          };
        } else if (mode === 24) {
          const count = 100;
          const points = [];
          let x = 0.1, y = 0, z = 0;
          const dt = 0.01;
          for (let j = 0; j < count; j++) {
            const dx = 10 * (y - x) * dt;
            const dy = (x * (28 - z) - y) * dt;
            const dz = (x * y - (8/3) * z) * dt;
            x += dx; y += dy; z += dz;
            points.push(new THREE.Vector3(x * 0.07, y * 0.07, (z - 15) * 0.07));
          }
          const geometry = new THREE.BufferGeometry().setFromPoints(points);
          const material = new THREE.LineBasicMaterial({ color: 0xf59e0b });
          mesh = new THREE.Line(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.y = time * 0.4;
            mesh.rotation.z = time * 0.1;
          };
        } else if (mode === 25) {
          const group = new THREE.Group();
          const geometry = new THREE.RingGeometry(0.1, 0.15, 16);
          const material = new THREE.MeshBasicMaterial({ color: 0x06b6d4, wireframe: true, side: THREE.DoubleSide });
          for (let j = 0; j < 3; j++) {
            const ring = new THREE.Mesh(geometry, material);
            group.add(ring);
          }
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.children.forEach((child: any, idx: number) => {
              const scale = ((time * 0.8 + idx * 0.5) % 1.5) + 0.1;
              child.scale.setScalar(scale);
            });
            mesh.rotation.z = time * 0.1;
          };
        } else if (mode === 26) {
          const group = new THREE.Group();
          const counts = [100, 150, 200];
          const radii = [0.6, 1.0, 1.4];
          const colors = [0xa78bfa, 0x8b5cf6, 0x6d28d9];
          for (let i = 0; i < 3; i++) {
            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(counts[i] * 3);
            for (let j = 0; j < counts[i]; j++) {
              const u = Math.random();
              const v = Math.random();
              const theta = u * 2.0 * Math.PI;
              const phi = Math.acos(2.0 * v - 1.0);
              const r = radii[i];
              positions[j * 3] = r * Math.sin(phi) * Math.cos(theta);
              positions[j * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
              positions[j * 3 + 2] = r * Math.cos(phi);
            }
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            const material = new THREE.PointsMaterial({ color: colors[i], size: 0.03 });
            const points = new THREE.Points(geometry, material);
            group.add(points);
          }
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.children[0].rotation.y = time * 0.2;
            mesh.children[1].rotation.x = -time * 0.15;
            mesh.children[2].rotation.z = time * 0.1;
          };
        } else if (mode === 27) {
          const group = new THREE.Group();
          const grid = new THREE.GridHelper(3, 10, 0x10b981, 0x047857);
          grid.rotation.x = Math.PI / 3;
          group.add(grid);
          const geomLine = new THREE.BoxGeometry(3.0, 0.05, 0.05);
          const matLine = new THREE.MeshBasicMaterial({ color: 0x00ffcc });
          const scanBar = new THREE.Mesh(geomLine, matLine);
          group.add(scanBar);
          mesh = group;
          scene.add(mesh);
          animateCallback = (time) => {
            scanBar.position.y = Math.sin(time * 2) * 1.0;
            mesh.rotation.y = Math.sin(time * 0.2) * 0.15;
          };
        } else if (mode === 28) {
          const count = 300;
          const geometry = new THREE.BufferGeometry();
          const positions = new Float32Array(count * 3);
          for (let j = 0; j < count; j++) {
            const angle = (j / count) * Math.PI * 2 * 5;
            const dist = 0.4 + (j / count) * 1.8;
            positions[j * 3] = Math.cos(angle) * dist;
            positions[j * 3 + 1] = Math.sin(angle) * dist * 0.6;
            positions[j * 3 + 2] = (Math.random() - 0.5) * 0.15;
          }
          geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          const material = new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.04 });
          mesh = new THREE.Points(geometry, material);
          scene.add(mesh);
          animateCallback = (time) => {
            mesh.rotation.z = time * 0.15;
          };
        } else {
          const geometry = new THREE.SphereGeometry(1.0, 16, 16);
          const material = new THREE.MeshStandardMaterial({ color: 0xec4899, wireframe: true });
          mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);
          const pos = geometry.attributes.position;
          const origPositions = pos.clone();
          animateCallback = (time) => {
            for (let j = 0; j < pos.count; j++) {
              const ox = origPositions.getX(j);
              const oy = origPositions.getY(j);
              const oz = origPositions.getZ(j);
              const factor = 1.0 + Math.sin(ox * 3 + time * 3) * 0.15 + Math.cos(oy * 3 + time * 2) * 0.1;
              pos.setX(j, ox * factor);
              pos.setY(j, oy * factor);
              pos.setZ(j, oz * factor);
            }
            pos.needsUpdate = true;
            mesh.rotation.y = time * 0.2;
          };
        }

        camera.position.z = 3.5;

        let time = 0;
        const tick = () => {
          if (!active) return;
          time += 0.02;
          animateCallback(time);
          renderer.render(scene, camera);
          animFrame = requestAnimationFrame(tick);
        };
        tick();
      });

      return () => {
        active = false;
        cancelAnimationFrame(animFrame);
        if (renderer && renderer.dispose) {
          renderer.dispose();
        }
      };
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.lineWidth = 1.5;

      const animIndex = index % 30;

      // 30 DISTINCT MATHEMATICAL CANVAS PHYSICS / BACKGROUND ENGINES
      if (category === 'navbar' || (category === 'html-core' && (index % 30) < 15)) {
        // Anim 0: Flowing ambient HSL particles
        if (animIndex === 0) {
          ctx.fillStyle = `hsla(${cardHue}, 80%, 55%, 0.15)`;
          for (let j = 0; j < 8; j++) {
            const x = (cx + Math.cos(time * 0.5 + j * 1.8) * (w * 0.35)) % w;
            const y = (cy + Math.sin(time * 0.3 + j * 2) * 20) % h;
            const r = 10 + Math.sin(time + j) * 5;
            ctx.beginPath();
            ctx.arc(x < 0 ? x + w : x, y < 0 ? y + h : y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Anim 1: Waving Horizon Sine Loops
        else if (animIndex === 1) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.3)`;
          ctx.beginPath();
          for (let x = 0; x < w; x += 8) {
            const y = h - 25 + Math.sin(x * 0.035 + time * 1.5) * 8;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        // Anim 2: Expanding cosmic nebula particles
        else if (animIndex === 2) {
          ctx.fillStyle = `hsla(${cardHue}, 90%, 70%, 0.35)`;
          for (let j = 0; j < 12; j++) {
            const r = ((j * 15 + time * 35) % 160);
            const angle = j * 0.5;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r * 0.35;
            ctx.beginPath();
            ctx.arc(x, y, 1 + r * 0.012, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Anim 3: Binary Matrix Rain waterfall drops
        else if (animIndex === 3) {
          ctx.fillStyle = `hsla(${cardHue}, 85%, 55%, 0.3)`;
          ctx.font = '8px monospace';
          for (let col = 0; col < 12; col++) {
            const x = cx - 110 + col * 20;
            const y = (time * 50 + col * 15) % h;
            ctx.fillText(Math.random() > 0.5 ? '1' : '0', x, y);
          }
        }
        // Anim 4: Scanning vertical dual lasers
        else if (animIndex === 4) {
          const l1 = (time * 45) % h;
          const l2 = (h - (time * 45)) % h;
          ctx.strokeStyle = `hsla(${cardHue}, 90%, 60%, 0.3)`;
          ctx.beginPath(); ctx.moveTo(0, l1); ctx.lineTo(w, l1); ctx.stroke();
          ctx.strokeStyle = `hsla(${(cardHue + 120) % 360}, 90%, 60%, 0.3)`;
          ctx.beginPath(); ctx.moveTo(0, l2); ctx.lineTo(w, l2); ctx.stroke();
        }
        // Anim 5: Concentric expanding HSL radar ripples
        else if (animIndex === 5) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.25)`;
          for (let r = 0; r < 4; r++) {
            const rad = ((r * 30 + time * 25) % 120);
            ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
          }
        }
        // Anim 6: Moving network nodes and vertex connector meshes
        else if (animIndex === 6) {
          ctx.fillStyle = primaryColor;
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.2);`;
          const pts: {x: number, y: number}[] = [];
          for (let j = 0; j < 9; j++) {
            const x = cx - 130 + j * 32 + Math.sin(time + j) * 10;
            const y = cy + Math.cos(time * 0.4 + j) * 12;
            pts.push({ x, y });
            ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
          }
          ctx.beginPath();
          for (let j = 0; j < pts.length - 1; j++) {
            ctx.moveTo(pts[j].x, pts[j].y);
            ctx.lineTo(pts[j+1].x, pts[j+1].y);
          }
          ctx.stroke();
        }
        // Anim 7: Rotating twin fluid plasma morphing hubs
        else if (animIndex === 7) {
          ctx.fillStyle = `hsla(${cardHue}, 80%, 55%, 0.12)`;
          for (let j = 0; j < 3; j++) {
            const angle = time * 0.5 + j * (Math.PI * 2 / 3);
            const r = 25 + Math.sin(time + j) * 6;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(angle) * 35, cy + Math.sin(angle) * 10, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Anim 8: Grid laser perspective sweeps
        else if (animIndex === 8) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.18)`;
          for (let x = -60; x <= 60; x += 20) {
            ctx.beginPath();
            ctx.moveTo(cx, cy - 20);
            ctx.lineTo(cx + x * 3, h);
            ctx.stroke();
          }
          const gy = cy - 20 + ((time * 30) % (cy + 20));
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
        }
        // Anim 9: Infinite vertical falling bubbles
        else if (animIndex === 9) {
          ctx.fillStyle = `hsla(${cardHue}, 85%, 65%, 0.15)`;
          for (let j = 0; j < 15; j++) {
            const x = (cx - 100 + (j * 15) + Math.cos(time + j) * 5) % w;
            const y = (h - (time * 20 + j * 12) % h) % h;
            ctx.beginPath(); ctx.arc(x < 0 ? x + w : x, y < 0 ? y + h : y, 3 + (j % 4), 0, Math.PI * 2); ctx.fill();
          }
        }
        // Anim 10: Horizontal cyber scanning laser sweeps
        else if (animIndex === 10) {
          const lx = (time * 120) % w;
          ctx.strokeStyle = `hsla(${cardHue}, 95%, 60%, 0.28)`;
          ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, h); ctx.stroke();
        }
        // Anim 11: DNA twisting helix lines
        else if (animIndex === 11) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.22)`;
          for (let j = 0; j < 12; j++) {
            const tx = cx - 90 + j * 16;
            const ty1 = cy + Math.sin(time * 1.5 + j * 0.5) * 15;
            const ty2 = cy - Math.sin(time * 1.5 + j * 0.5) * 15;
            ctx.beginPath(); ctx.moveTo(tx, ty1); ctx.lineTo(tx, ty2); ctx.stroke();
          }
        }
        // Anim 12: Diagonal neon matrix speed drops
        else if (animIndex === 12) {
          ctx.fillStyle = `hsla(${cardHue}, 85%, 60%, 0.25)`;
          ctx.font = '7px monospace';
          for (let col = 0; col < 8; col++) {
            const x = (cx - 80 + col * 20 + time * 30) % w;
            const y = (time * 40 + col * 10) % h;
            ctx.fillText('⚡', x, y);
          }
        }
        // Anim 13: Spiral galaxies point clusters
        else if (animIndex === 13) {
          ctx.fillStyle = primaryColor;
          for (let j = 0; j < 30; j++) {
            const a = time * 0.8 + j * 0.25;
            const dist = j * 2.8;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist * 0.5, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Anim 14: Neomorphic pulsating radial glow rings
        else if (animIndex === 14) {
          const pulse = 40 + Math.sin(time * 2) * 12;
          ctx.strokeStyle = `hsla(${cardHue}, 90%, 65%, 0.25)`;
          ctx.beginPath(); ctx.arc(cx, cy, pulse, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, pulse + 15, 0, Math.PI * 2); ctx.stroke();
        }
        // Anim 15: Cyber-Matrix scan scanline indicator
        else if (animIndex === 15) {
          ctx.strokeStyle = `hsla(${cardHue}, 90%, 60%, 0.22)`;
          const lx = (time * 110) % w;
          ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, h); ctx.stroke();
        }
        // Anim 16: Twin vertical parallel scanlines
        else if (animIndex === 16) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.2)`;
          const lx1 = (time * 80) % w;
          const lx2 = (w - (time * 80)) % w;
          ctx.beginPath(); ctx.moveTo(lx1, 0); ctx.lineTo(lx1, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(lx2, 0); ctx.lineTo(lx2, h); ctx.stroke();
        }
        // Anim 17: Triple vertical sliding coordinate grids
        else if (animIndex === 17) {
          ctx.strokeStyle = `hsla(${cardHue}, 90%, 65%, 0.15)`;
          for (let j = 0; j < 3; j++) {
            const lx = (time * 40 + j * 60) % w;
            ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, h); ctx.stroke();
          }
        }
        // Anim 18: DNA helix rotating loops
        else if (animIndex === 18) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.25)`;
          for (let j = 0; j < 10; j++) {
            const tx = cx - 80 + j * 18;
            const ty = cy + Math.sin(time * 2 + j * 0.6) * 12;
            ctx.beginPath(); ctx.arc(tx, ty, 2, 0, Math.PI * 2); ctx.stroke();
          }
        }
        // Anim 19: Pulse attractor molecular coordinates
        else if (animIndex === 19) {
          ctx.fillStyle = `hsla(${cardHue}, 80%, 55%, 0.15)`;
          ctx.beginPath(); ctx.arc(cx, cy, 30 + Math.sin(time * 2.5) * 6, 0, Math.PI * 2); ctx.fill();
        }
        // Anim 20: Starfield space zooming stars
        else if (animIndex === 20) {
          ctx.fillStyle = primaryColor;
          for (let j = 0; j < 12; j++) {
            const r = ((j * 20 + time * 40) % 180);
            const a = j * 0.52;
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.45, 1.5, 0, Math.PI * 2); ctx.fill();
          }
        }
        // Anim 21: Rotating coordinate vector sweep line
        else if (animIndex === 21) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.25)`;
          const sweep = time * 1.5;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sweep) * 45, cy + Math.sin(sweep) * 45); ctx.stroke();
        }
        // Anim 22: Orbiting dual moons
        else if (animIndex === 22) {
          ctx.fillStyle = primaryColor;
          ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
          for (let j = 0; j < 2; j++) {
            const a = time * 2 + j * Math.PI;
            ctx.fillStyle = secondaryColor;
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 32, cy + Math.sin(a) * 12, 4, 0, Math.PI * 2); ctx.fill();
          }
        }
        // Anim 23: Spirograph oscilloscope line
        else if (animIndex === 23) {
          ctx.strokeStyle = primaryColor;
          ctx.beginPath();
          for (let t = 0; t < Math.PI * 2; t += 0.08) {
            const x = cx + Math.cos(t) * 35 + Math.cos(t * 6 + time) * 6;
            const y = cy + Math.sin(t) * 35 + Math.sin(t * 6 + time) * 6;
            if (t === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        // Anim 24: DNA ribbon coordinate sweeps
        else if (animIndex === 24) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.25)`;
          ctx.beginPath();
          for (let x = cx - 80; x <= cx + 80; x += 10) {
            const y = cy + Math.sin(x * 0.04 + time * 2) * 14;
            if (x === cx - 80) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        // Anim 25: Triple layer floating particle shells
        else if (animIndex === 25) {
          ctx.fillStyle = primaryColor;
          for (let j = 0; j < 3; j++) {
            const a = time * 1.2 + j * (Math.PI * 2 / 3);
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 32, cy + Math.sin(a) * 15, 5, 0, Math.PI * 2); ctx.fill();
          }
        }
        // Anim 26: Cyberpunk matrix grid scanner lines
        else if (animIndex === 26) {
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.15)`;
          for (let x = cx - 80; x <= cx + 80; x += 20) {
            ctx.beginPath(); ctx.moveTo(x, cy - 25); ctx.lineTo(x, cy + 25); ctx.stroke();
          }
          const sweep = cy - 25 + ((time * 30) % 50);
          ctx.strokeStyle = secondaryColor;
          ctx.beginPath(); ctx.moveTo(cx - 80, sweep); ctx.lineTo(cx + 80, sweep); ctx.stroke();
        }
        // Anim 27: Rising digital code matrix characters
        else if (animIndex === 27) {
          ctx.fillStyle = `hsla(${cardHue}, 90%, 65%, 0.28)`;
          ctx.font = '8px monospace';
          const chars = ['[', ']', '{', '}', '+', '=', '<', '>', 'X', 'Y', 'Z'];
          for (let j = 0; j < 8; j++) {
            const x = cx - 80 + j * 24;
            const y = (h - (time * 35 + j * 8) % h) % h;
            ctx.fillText(chars[(j + Math.floor(time)) % chars.length], x, y);
          }
        }
        // Anim 28: Interactive gravitational target dots
        else if (animIndex === 28) {
          ctx.fillStyle = primaryColor;
          ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = `hsla(${cardHue}, 85%, 60%, 0.2)`;
          const r = 25 + Math.sin(time) * 10;
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        }
        // Anim 29: Expanding matrix border loops
        else {
          ctx.strokeStyle = `hsla(${cardHue}, 90%, 65%, 0.25)`;
          const boxSize = 80 + Math.sin(time * 1.5) * 20;
          ctx.strokeRect(cx - boxSize / 2, cy - boxSize * 0.35, boxSize, boxSize * 0.7);
        }
      }

      // ==========================================
      // LAYOUTS BACKGROUND: 30 DISTINCT TECH GRIDS
      // ==========================================
      else if (category === 'layout' || (category === 'html-core' && (index % 30) >= 15)) {
        const layoutMode = index % 30;
        ctx.fillStyle = `hsla(${cardHue}, 80%, 60%, 0.08)`;
        const spacing = 12 + (layoutMode % 6);
        const scrollOffset = (time * (10 + (layoutMode % 5))) % spacing;

        if (layoutMode % 3 === 0) {
          // Grid Dots
          for (let x = 0; x < w; x += spacing) {
            for (let y = 0; y < h; y += spacing) {
              ctx.beginPath(); ctx.arc(x, (y + scrollOffset) % h, 1, 0, Math.PI * 2); ctx.fill();
            }
          }
        } else if (layoutMode % 3 === 1) {
          // Horizontal scanning grid slices
          for (let y = 0; y < h; y += spacing) {
            ctx.fillRect(0, (y + scrollOffset) % h, w, 1);
          }
        } else {
          // Diagonal scanning crosshatch matrix
          ctx.strokeStyle = `hsla(${cardHue}, 80%, 60%, 0.06)`;
          for (let x = -h; x < w; x += spacing * 1.5) {
            ctx.beginPath();
            ctx.moveTo(x + scrollOffset, 0);
            ctx.lineTo(x + scrollOffset + h, h);
            ctx.stroke();
          }
        }
      }

      animFrame = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animFrame);
  }, [category, index, cardHue, primaryColor, secondaryColor, isInViewport]);

  // RENDERS DEDICATED HTML & CSS ANIMATED NAVBARS AND LAYOUTS
  if (category === 'html-core') {
    const isNavbar = (index % 30) < 15;
    const shapeMode = index % 15; // 0 to 14

    return wrapResponsive(
      <div style={{ padding: '0', background: '#090a12', borderRadius: '12px', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        {/* Dynamic Procedural Background Canvas */}
        <canvas
          ref={canvasRef}
          width={400}
          height={140}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1, pointerEvents: 'none' }}
        />

        {/* HTML / CSS Animated Components Visual Previews */}
        {isNavbar ? (
          <div style={{ width: '92%', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 2, position: 'relative' }}>
            {/* 15 Premium Animated Navbars Shapes */}
            {/* Shape 0: Frosted floating capsule pill */}
            {shapeMode === 0 && (
              <div style={{ height: '42px', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', boxShadow: `0 4px 15px ${primaryGlow}` }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>⚡ PILL-NAV</span>
                <span style={{ fontSize: '8px', color: primaryColor }}>Home • Products</span>
                <span style={{ fontSize: '8px', padding: '4px 8px', borderRadius: '12px', background: primaryColor, color: 'white', fontWeight: 800 }}>Start</span>
              </div>
            )}
            {/* Shape 1: Cyber-Matrix Scanline */}
            {shapeMode === 1 && (
              <div style={{ height: '42px', background: '#07080d', border: `1.5px solid ${primaryColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', boxShadow: `0 0 10px ${primaryGlow}` }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: '#00ffcc', textShadow: `0 0 5px ${primaryColor}` }}>⚡ CYBER-HUD</span>
                <span style={{ fontSize: '8px', color: 'white', fontFamily: 'monospace' }}>[SYSTEM ONLINE]</span>
              </div>
            )}
            {/* Shape 2: Left-Side Collapsible Dock */}
            {shapeMode === 2 && (
              <div style={{ width: '38px', height: '80px', background: 'rgba(15,15,25,0.9)', borderRight: `2px solid ${primaryColor}`, borderRadius: '6px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-around', padding: '6px 0' }}>
                <span style={{ fontSize: '10px' }}>🏠</span>
                <span style={{ fontSize: '10px' }}>📊</span>
                <span style={{ fontSize: '6px', width: '6px', height: '6px', borderRadius: '50%', background: secondaryColor }}></span>
              </div>
            )}
            {/* Shape 3: Radial Satellite Menu */}
            {shapeMode === 3 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>+</div>
                <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: '#1d2038', border: '1px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px' }}>⚙️</div>
              </div>
            )}
            {/* Shape 4: Sleek Glowing Trace */}
            {shapeMode === 4 && (
              <div style={{ height: '40px', background: 'rgba(10,12,22,0.85)', borderBottom: `2.5px solid ${primaryColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 15px' }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>➖ SLIM-TRACE</span>
                <span style={{ fontSize: '8px', color: primaryColor }}>active track</span>
              </div>
            )}
            {/* Shape 5: Double-Decker Bento Reseller Console */}
            {shapeMode === 5 && (
              <div style={{ background: 'rgba(15,15,25,0.9)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', display: 'flex', flexDirection: 'column', padding: '4px 10px', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '2px', fontSize: '7px', color: primaryColor }}>
                  <span>Telemetry: active</span>
                  <span>{index * 2}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>🥞 BENTO-NAV</span>
                  <span style={{ fontSize: '8px', color: secondaryColor }}>Setup</span>
                </div>
              </div>
            )}
            {/* Shape 6: Trapezoidal Origami Folded */}
            {shapeMode === 6 && (
              <div style={{ height: '40px', background: 'rgba(15,17,30,0.95)', border: `1px solid ${primaryColor}`, clipPath: 'polygon(0% 0%, 90% 0%, 100% 100%, 10% 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>📐 ORIGAMI</span>
                <span style={{ fontSize: '8px', color: secondaryColor }}>Fold v{index}</span>
              </div>
            )}
            {/* Shape 7: Neomorphic Soft Concave Tab Pill */}
            {shapeMode === 7 && (
              <div style={{ height: '42px', background: '#0a0c16', borderRadius: '20px', boxShadow: `inset 3px 3px 6px rgba(0,0,0,0.8), inset -3px -3px 6px ${primaryGlow}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px' }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: primaryColor }}>🔵 NEOMORPHIC</span>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: secondaryColor }}></span>
              </div>
            )}
            {/* Shape 8: Infinite Neon Text Marquee Banner */}
            {shapeMode === 8 && (
              <div style={{ height: '36px', background: '#07080d', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '8px', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
                <div style={{ display: 'flex', gap: '10px', fontSize: '8px', color: primaryColor, whiteSpace: 'nowrap', width: '100%' }}>
                  <span>🚀 NEW RELEASES • DYNAMIC LAYOUTS • ACTIVE NAVBARS</span>
                </div>
              </div>
            )}
            {/* Shape 9: Liquid Magnetic Gravity Tab */}
            {shapeMode === 9 && (
              <div style={{ height: '40px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                <span style={{ padding: '4px 8px', borderRadius: '6px', background: primaryColor, color: 'white', fontSize: '8px', fontWeight: 800 }}>Active</span>
                <span style={{ fontSize: '8px', color: 'white' }}>Weld-Item</span>
              </div>
            )}
            {/* Shape 10: Retro Monospace Terminal CLI Command Hub */}
            {shapeMode === 10 && (
              <div style={{ height: '42px', background: '#020205', border: '1px solid #00ff66', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px', fontFamily: 'monospace' }}>
                <span style={{ color: '#00ff66', fontSize: '9px' }}>&gt; CLI v{index}</span>
                <span style={{ fontSize: '8px', color: '#00ff66' }}>[LOCK]</span>
              </div>
            )}
            {/* Shape 11: Triple-Slot Segmented Bento */}
            {shapeMode === 11 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: '5px', height: '42px' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: 'white' }}>Brand</div>
                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: primaryColor, fontWeight: 800 }}>BENTO-{index}</div>
                <div style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`, borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px' }}>⚡</div>
              </div>
            )}
            {/* Shape 12: DNA Twist Bottom Helix */}
            {shapeMode === 12 && (
              <div style={{ height: '40px', background: 'rgba(10,12,22,0.9)', borderBottom: `2.5px dotted ${primaryColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 15px' }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>🧬 HELIX-NAV</span>
                <span style={{ fontSize: '8px', color: secondaryColor }}>twisting nodes</span>
              </div>
            )}
            {/* Shape 13: Cosmic Nebula Float */}
            {shapeMode === 13 && (
              <div style={{ height: '42px', background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(15px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px' }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>🔮 NEBULA</span>
                <span style={{ fontSize: '8px', color: primaryColor }}>galactic float</span>
              </div>
            )}
            {/* Shape 14: Borderless Neon Anchor List */}
            {shapeMode === 14 && (
              <div style={{ height: '36px', background: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px' }}>
                <span style={{ fontSize: '9px', fontWeight: 800, color: primaryColor, textShadow: `0 0 8px ${primaryGlow}` }}>Anchor-1</span>
                <span style={{ fontSize: '9px', fontWeight: 800, color: 'rgba(255,255,255,0.6)' }}>Anchor-2</span>
              </div>
            )}
          </div>
        ) : (
          <div style={{ width: '92%', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 2, position: 'relative' }}>
            {/* 15 Premium Animated Layouts Shapes */}
            {/* Shape 0: 3D Mouse Perspective Tilting Cards */}
            {shapeMode === 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {[1, 2, 3].map(c => (
                  <div key={c} style={{ padding: '10px 4px', background: 'rgba(18,20,36,0.9)', borderRadius: '8px', border: `1px solid ${c === 1 ? primaryColor : 'rgba(255,255,255,0.03)'}`, textAlign: 'center', boxShadow: c === 1 ? `0 0 10px ${primaryGlow}` : 'none' }}>
                    <div style={{ fontSize: '9px', fontWeight: 700, color: c === 1 ? primaryColor : 'white' }}>Tilt-{c}</div>
                  </div>
                ))}
              </div>
            )}
            {/* Shape 1: Staggered Masonry Portfolio Zoom Grid */}
            {shapeMode === 1 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <div style={{ background: 'rgba(18,20,36,0.9)', borderRadius: '8px', padding: '12px', border: `1px solid ${primaryColor}`, fontSize: '8px', color: 'white', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>🔍</span> <span>Masonry Item</span>
                </div>
                <div style={{ background: 'rgba(18,20,36,0.9)', borderRadius: '8px', padding: '12px', border: '1px solid rgba(255,255,255,0.03)', fontSize: '8px', color: 'rgba(255,255,255,0.5)' }}>Zoom Grid</div>
              </div>
            )}
            {/* Shape 2: Neomorphic Pricing Matrix */}
            {shapeMode === 2 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px' }}>
                {[1, 2, 3].map(c => (
                  <div key={c} style={{ padding: '8px 4px', background: '#0a0c16', borderRadius: '6px', border: `1px solid ${c === 2 ? primaryColor : 'rgba(255,255,255,0.03)'}`, textAlign: 'center' }}>
                    <div style={{ fontSize: '8px', color: 'white' }}>${c * 9}</div>
                    <div style={{ fontSize: '6px', color: primaryColor }}>Tier {c}</div>
                  </div>
                ))}
              </div>
            )}
            {/* Shape 3: Horizontal Split Parallax */}
            {shapeMode === 3 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '6px' }}>
                <div style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`, borderRadius: '6px', height: '40px' }}></div>
                <div style={{ background: 'rgba(15,15,25,0.9)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '6px', fontSize: '8px', color: 'white' }}>Parallax Slide</div>
              </div>
            )}
            {/* Shape 4: Animated SVG Chart */}
            {shapeMode === 4 && (
              <div style={{ background: 'rgba(10,12,22,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ fontSize: '8px', color: 'white', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Metrics telemetry</span>
                  <span style={{ color: primaryColor }}>⚡ LIVE</span>
                </div>
                <div style={{ height: '2px', background: 'rgba(255,255,255,0.05)', borderRadius: '1px', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '75%', height: '100%', background: primaryColor }}></div>
                </div>
              </div>
            )}
            {/* Shape 5: Bento Dashboard Grid */}
            {shapeMode === 5 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '4px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: primaryColor }}>Logs</div>
                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '4px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: 'white' }}>Billing</div>
                <div style={{ background: primaryColor, borderRadius: '4px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: 'white' }}>Settings</div>
              </div>
            )}
            {/* Shape 6: Sliding Workspace Tabs */}
            {shapeMode === 6 && (
              <div style={{ background: 'rgba(10,12,22,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', padding: '6px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', gap: '4px', fontSize: '7px' }}>
                  <span style={{ padding: '2px 6px', background: primaryColor, borderRadius: '4px', color: 'white' }}>Tab A</span>
                  <span style={{ padding: '2px 6px', color: 'rgba(255,255,255,0.4)' }}>Tab B</span>
                </div>
                <div style={{ fontSize: '8px', color: 'rgba(255,255,255,0.6)' }}>Workspace container active.</div>
              </div>
            )}
            {/* Shape 7: Retro Cyber HUD target scanner */}
            {shapeMode === 7 && (
              <div style={{ height: '42px', background: 'rgba(5,5,10,0.9)', border: `1.5px solid ${primaryColor}`, borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                <span style={{ color: primaryColor, fontSize: '12px' }}>🎯</span>
                <span style={{ position: 'absolute', top: '2px', left: '4px', fontSize: '6px', color: 'rgba(255,255,255,0.3)', fontFamily: 'monospace' }}>SCANNING MARGINS...</span>
              </div>
            )}
            {/* Shape 8: Infinite transform carousel */}
            {shapeMode === 8 && (
              <div style={{ display: 'flex', gap: '8px', overflow: 'hidden' }}>
                {[1, 2, 3].map(c => (
                  <div key={c} style={{ minWidth: '60px', padding: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', textAlign: 'center' }}>
                    <span style={{ fontSize: '8px', color: 'white' }}>Card {c}</span>
                  </div>
                ))}
              </div>
            )}
            {/* Shape 9: Neomorphic click widget */}
            {shapeMode === 9 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <div style={{ background: '#0a0c16', height: '36px', borderRadius: '8px', boxShadow: `3px 3px 6px rgba(0,0,0,0.8), -3px -3px 6px ${primaryGlow}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: 'white' }}>Convex</div>
                <div style={{ background: '#0a0c16', height: '36px', borderRadius: '8px', boxShadow: `inset 2px 2px 4px rgba(0,0,0,0.8), inset -2px -2px 4px ${primaryGlow}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: primaryColor }}>Concave</div>
              </div>
            )}
            {/* Shape 10: Perspective Wireframe Cube */}
            {shapeMode === 10 && (
              <div style={{ background: 'rgba(10,12,22,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <span style={{ fontSize: '10px', color: primaryColor }}>🧊</span>
                <span style={{ fontSize: '8px', color: 'white' }}>Perspective Wireframe Grid</span>
              </div>
            )}
            {/* Shape 11: Solar Orbits resource loading */}
            {shapeMode === 11 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', height: '40px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: primaryColor }}></div>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: secondaryColor }}></div>
                <span style={{ fontSize: '8px', color: 'white' }}>Solar telemetry loaded</span>
              </div>
            )}
            {/* Shape 12: DNA Twist Cards deck */}
            {shapeMode === 12 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                <div style={{ borderLeft: `3.5px solid ${primaryColor}`, background: 'rgba(255,255,255,0.02)', padding: '6px', borderRadius: '4px', fontSize: '7px', color: 'white' }}>Double Helix Deck A</div>
                <div style={{ borderLeft: `3.5px solid ${secondaryColor}`, background: 'rgba(255,255,255,0.02)', padding: '6px', borderRadius: '4px', fontSize: '7px', color: 'white' }}>Double Helix Deck B</div>
              </div>
            )}
            {/* Shape 13: Neon equalizer sound waves */}
            {shapeMode === 13 && (
              <div style={{ background: 'rgba(15,15,25,0.9)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-around', height: '42px' }}>
                {[1, 2, 3, 4, 5].map(b => (
                  <div key={b} style={{ width: '4px', height: `${12 + (b * 4)}px`, background: primaryColor, borderRadius: '2px' }}></div>
                ))}
                <span style={{ fontSize: '8px', color: 'white' }}>Equalizer frequency tracking</span>
              </div>
            )}
            {/* Shape 14: Liquid metal plasma panel tabs */}
            {shapeMode === 14 && (
              <div style={{ background: `linear-gradient(135deg, ${primaryGlow}, rgba(255,255,255,0.01))`, border: '1px solid rgba(255,255,255,0.08)', borderRadius: '10px', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '8px', color: 'white', fontWeight: 800 }}>Liquid Metal Plasma UI</span>
                <span style={{ padding: '2px 6px', background: primaryColor, borderRadius: '6px', color: 'white', fontSize: '7px' }}>90fps</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // RENDERS 30 STRUCTURALLY DISTINCT NAVBAR SHAPES & LAYOUTS
  if (category === 'navbar') {
    const shapeMode = index % 30;

    return wrapResponsive(
      <div style={{ padding: '0', background: '#090a12', borderRadius: '12px', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
        {/* Dynamic Procedural Background Canvas */}
        <canvas
          ref={canvasRef}
          width={400}
          height={140}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1, pointerEvents: 'none' }}
        />

        {/* 30 ARCHITECTURALLY DIFFERENT NAVBAR SHAPES */}
        {/* Shape 0: Frosted Capsule Megamenu with Nested Subcategories & Dropdowns */}
        {shapeMode === 0 && (
          <div 
            onMouseEnter={() => setRadialHover(true)}
            onMouseLeave={() => setRadialHover(false)}
            style={{ width: '92%', height: '48px', background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(15px)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)', zIndex: 50, position: 'relative' }}
          >
            <div style={{ fontWeight: 900, color: 'white', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ color: primaryColor }}>⚡</span> MEGAMENU
            </div>
            
            <div style={{ display: 'flex', gap: '14px', fontSize: '9px', color: 'rgba(255,255,255,0.6)', fontWeight: 700, position: 'relative' }}>
              <span style={{ cursor: 'pointer', color: radialHover ? 'white' : 'inherit', display: 'flex', alignItems: 'center', gap: '3px' }}>
                Dropdown ▾
              </span>
              <span style={{ cursor: 'pointer' }}>Pricing</span>
              
              {/* Premium Subcategory Panel */}
              <div 
                style={{
                  position: 'absolute',
                  top: '25px',
                  left: '-40px',
                  background: '#0d0f1a',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '10px',
                  padding: '12px',
                  display: 'flex',
                  gap: '15px',
                  opacity: radialHover ? 1 : 0,
                  visibility: radialHover ? 'visible' : 'hidden',
                  transform: radialHover ? 'translateY(0)' : 'translateY(8px)',
                  transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.15)',
                  boxShadow: `0 10px 30px rgba(0,0,0,0.6), 0 0 15px ${primaryGlow}`,
                  zIndex: 100,
                  width: '210px'
                }}
              >
                <div>
                  <h4 style={{ color: primaryColor, fontSize: '8px', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>HTML Templates</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '8px', color: 'rgba(255,255,255,0.5)' }}>
                    <span>🔲 Bento Grid layouts</span>
                    <span>🔋 3D Canvas Previews</span>
                  </div>
                </div>
                <div style={{ borderLeft: '1px solid rgba(255,255,255,0.05)', paddingLeft: '10px' }}>
                  <h4 style={{ color: secondaryColor, fontSize: '8px', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>React / Next</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '8px', color: 'rgba(255,255,255,0.5)' }}>
                    <span>🌀 Fiber Attractors</span>
                    <span>💊 Neomorphic Cards</span>
                  </div>
                </div>
              </div>
            </div>
            
            <button style={{ padding: '5px 12px', borderRadius: '12px', background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`, border: 'none', color: 'white', fontSize: '9px', fontWeight: 800, cursor: 'pointer', boxShadow: `0 4px 12px ${primaryGlow}` }}>Get Pro</button>
          </div>
        )}

        {/* Shape 1: Slim Border Bottom Header */}
        {shapeMode === 1 && (
          <div style={{ width: '100%', height: '42px', background: 'rgba(7, 8, 13, 0.85)', borderBottom: `2px solid ${primaryColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px', zIndex: 2, position: 'absolute', top: 0 }}>
            <div style={{ fontWeight: 800, color: 'white', fontSize: '10px', letterSpacing: '1px' }}>➖ SLIM-{index}</div>
            <div style={{ display: 'flex', gap: '12px', fontSize: '9px', color: 'white', fontWeight: 500 }}>
              <span>Home</span>
              <span>Blog</span>
              <span>Rates</span>
            </div>
          </div>
        )}

        {/* Shape 2: Left Control Sidebar Dock */}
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

        {/* Shape 3: Cyber-Neon Square Box */}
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

        {/* Shape 4: Split Header Center Brand */}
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

        {/* Shape 5: Neo-Brutalist Thick Offset Block */}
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

        {/* Shape 6: Double-Decker Deck Header */}
        {shapeMode === 6 && (
          <div style={{ width: '92%', height: '58px', background: 'rgba(15,15,25,0.85)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', display: 'flex', flexDirection: 'column', padding: '4px 10px', zIndex: 2, position: 'relative', gap: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '2px', fontSize: '8px', color: 'rgba(255,255,255,0.4)' }}>
              <span>System active</span>
              <span>metric: {index * 3}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontWeight: 800, color: 'white', fontSize: '10px' }}>🥞 DECK-{index}</div>
              <div style={{ display: 'flex', gap: '6px', fontSize: '8px', color: primaryColor, fontWeight: 700 }}>
                <span>[Dashboard]</span>
                <span>[Settings]</span>
              </div>
            </div>
          </div>
        )}

        {/* Shape 7: Radial Hover Anchor Hub */}
        {shapeMode === 7 && (
          <div 
            onMouseEnter={() => setRadialHover(true)}
            onMouseLeave={() => setRadialHover(false)}
            style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, position: 'relative' }}
          >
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
          </div>
        )}

        {/* Shape 8: Top Floating Flag Dock */}
        {shapeMode === 8 && (
          <div style={{ width: '80%', height: '40px', background: 'rgba(10,12,22,0.9)', border: `1px solid ${primaryColor}`, borderTop: 'none', borderRadius: '0 0 12px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', zIndex: 2, position: 'absolute', top: 0 }}>
            <div style={{ fontWeight: 800, color: 'white', fontSize: '9px' }}>⛳ FLAG-{index}</div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '8px', color: 'rgba(255,255,255,0.6)' }}>
              <span>Setup</span>
              <span>License</span>
            </div>
          </div>
        )}

        {/* Shape 9: Neomorphic Soft Pill */}
        {shapeMode === 9 && (
          <div style={{ width: '86%', height: '48px', background: '#0a0c16', borderRadius: '30px', boxShadow: `inset 3px 3px 6px rgba(0,0,0,0.8), inset -3px -3px 6px ${primaryGlow}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', zIndex: 2, position: 'relative' }}>
            <div style={{ fontWeight: 800, color: primaryColor, fontSize: '10px' }}>🔵 SOFT-{index}</div>
            <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>Settings Tab</span>
          </div>
        )}

        {/* Shape 10: Diagonal Slice Cyber Header */}
        {shapeMode === 10 && (
          <div style={{ width: '92%', height: '44px', background: 'rgba(15,17,30,0.95)', border: `1px solid ${primaryColor}`, clipPath: 'polygon(0% 0%, 90% 0%, 100% 100%, 10% 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', zIndex: 2, position: 'relative', padding: '0 30px' }}>
            <div style={{ fontWeight: 800, color: 'white', fontSize: '10px' }}>📐 CLIP-{index}</div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '8px', color: 'rgba(255,255,255,0.6)' }}>
              <span>Dashboard</span>
              <span>Settings</span>
            </div>
          </div>
        )}

        {/* Shape 11: Bento Header Block */}
        {shapeMode === 11 && (
          <div style={{ width: '94%', height: '54px', display: 'grid', gridTemplateColumns: '80px 1fr 60px', gap: '6px', zIndex: 2, position: 'relative' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: primaryColor, fontWeight: 800 }}>BENTO</div>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px', fontSize: '8px', color: 'white' }}>
              <span>Main Panel</span>
              <span>Active</span>
            </div>
            <div style={{ background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`, borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px' }}>⚡</div>
          </div>
        )}

        {/* Shape 12: Minimal Anchor Dots */}
        {shapeMode === 12 && (
          <div style={{ width: '90%', height: '40px', background: 'transparent', border: '1px dashed rgba(255,255,255,0.15)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 15px', zIndex: 2, position: 'relative' }}>
            <span style={{ fontSize: '10px', fontWeight: 800, color: 'white' }}>⚪ DOTS-{index}</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: primaryColor }}></span>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: secondaryColor }}></span>
            </div>
          </div>
        )}

        {/* Shape 13: Neon Border Glow Frame */}
        {shapeMode === 13 && (
          <div style={{ width: '88%', height: '48px', background: '#0a0c16', border: `1.5px solid ${primaryColor}`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', zIndex: 2, position: 'relative', boxShadow: `0 0 15px ${primaryGlow}` }}>
            <div style={{ fontWeight: 800, color: 'white', fontSize: '10px' }}>🎇 GLOW-{index}</div>
            <button style={{ padding: '3px 8px', borderRadius: '8px', background: 'transparent', border: `1px solid ${secondaryColor}`, color: secondaryColor, fontSize: '8px', fontWeight: 700 }}>Run</button>
          </div>
        )}

        {/* Shape 14: Center Capsule Float */}
        {shapeMode === 14 && (
          <div style={{ width: '70%', height: '42px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', zIndex: 2, position: 'relative' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: primaryColor }}></div>
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>CENTER-{index}</span>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: secondaryColor }}></div>
          </div>
        )}

        {/* Shape 15: Grid Split Panels */}
        {shapeMode === 15 && (
          <div style={{ width: '92%', height: '52px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', zIndex: 2, position: 'relative' }}>
            <div style={{ background: 'rgba(18,20,36,0.9)', borderLeft: `3px solid ${primaryColor}`, borderRadius: '4px', padding: '6px', display: 'flex', alignItems: 'center', fontSize: '8px', color: 'white' }}>Panel Left</div>
            <div style={{ background: 'rgba(18,20,36,0.9)', borderRight: `3px solid ${secondaryColor}`, borderRadius: '4px', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: '8px', color: 'white' }}>Panel Right</div>
          </div>
        )}

        {/* Shape 16: Cyber HUD Frame */}
        {shapeMode === 16 && (
          <div style={{ width: '88%', height: '48px', background: 'rgba(5,5,10,0.85)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', zIndex: 2, position: 'relative' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '4px', background: primaryColor }}></div>
            <div style={{ position: 'absolute', bottom: 0, right: 0, width: '4px', height: '4px', background: secondaryColor }}></div>
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'white', letterSpacing: '2px' }}>🖥️ HUD-{index}</span>
            <span style={{ fontSize: '8px', color: primaryColor }}>ACTIVE</span>
          </div>
        )}

        {/* Shape 17: Double Border Wireframe */}
        {shapeMode === 17 && (
          <div style={{ width: '90%', height: '44px', background: 'transparent', border: `1px solid ${primaryColor}`, padding: '2px', borderRadius: '4px', zIndex: 2, position: 'relative' }}>
            <div style={{ width: '100%', height: '100%', background: 'rgba(10,12,22,0.9)', border: `1px solid ${secondaryColor}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px' }}>
              <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>🔲 WIRE-{index}</span>
              <span style={{ fontSize: '8px', color: 'rgba(255,255,255,0.4)' }}>v{index}</span>
            </div>
          </div>
        )}

        {/* Shape 18: Left Logo Segment Dock */}
        {shapeMode === 18 && (
          <div style={{ width: '92%', height: '46px', background: 'rgba(15,15,25,0.85)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', display: 'flex', alignItems: 'center', padding: '0 12px', gap: '15px', zIndex: 2, position: 'relative' }}>
            <div style={{ background: primaryColor, color: 'white', padding: '3px 8px', borderRadius: '4px', fontSize: '9px', fontWeight: 900 }}>LOGO</div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '8px', color: 'rgba(255,255,255,0.6)' }}>
              <span>Index</span>
              <span>Logs</span>
            </div>
          </div>
        )}

        {/* Shape 19: Vertical Anchor Sidebar RIGHT */}
        {shapeMode === 19 && (
          <div style={{ width: '42px', height: '90%', background: 'rgba(18, 20, 36, 0.9)', borderLeft: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', zIndex: 2, position: 'absolute', right: '10px', boxShadow: '-5px 0 15px rgba(0,0,0,0.5)' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: primaryColor }}></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '10px' }}>
              <span>📊</span>
              <span>💾</span>
              <span>🔒</span>
            </div>
            <div style={{ fontWeight: 800, color: secondaryColor, fontSize: '12px' }}>⚙️</div>
          </div>
        )}

        {/* Shape 20: Floating Capsule Pill Borderless */}
        {shapeMode === 20 && (
          <div style={{ width: '85%', height: '44px', background: 'rgba(255,255,255,0.03)', borderRadius: '22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', zIndex: 2, position: 'relative' }}>
            <div style={{ fontWeight: 800, color: primaryColor, fontSize: '10px' }}>🚀 SHUTTLE-{index}</div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '8px', color: 'white' }}>
              <span>Home</span>
              <span>Pricing</span>
            </div>
          </div>
        )}

        {/* Shape 21: Full Width Minimal Slim */}
        {shapeMode === 21 && (
          <div style={{ width: '100%', height: '36px', background: 'rgba(7, 8, 13, 0.9)', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', zIndex: 2, position: 'absolute', top: 0 }}>
            <span style={{ fontSize: '9px', fontWeight: 600, color: primaryColor }}>⚡ STICKY HEADER</span>
            <span style={{ fontSize: '8px', color: 'rgba(255,255,255,0.4)' }}>Scroll spying active</span>
          </div>
        )}

        {/* Shape 22: Neomorphic Dark Box */}
        {shapeMode === 22 && (
          <div style={{ width: '84%', height: '50px', background: '#0a0c16', borderRadius: '8px', boxShadow: `3px 3px 6px rgba(0,0,0,0.9), -3px -3px 6px ${primaryGlow}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', zIndex: 2, position: 'relative' }}>
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>🔳 DARKBOX-{index}</span>
            <span style={{ fontSize: '8px', color: primaryColor }}>ENABLED</span>
          </div>
        )}

        {/* Shape 23: Retro Console Line */}
        {shapeMode === 23 && (
          <div style={{ width: '92%', height: '48px', background: '#020205', border: '1px solid #00ff66', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', zIndex: 2, position: 'relative', fontFamily: 'monospace' }}>
            <div style={{ color: '#00ff6 green', fontSize: '9px' }}>&gt; CONSOLE v{index}</div>
            <div style={{ fontSize: '8px', color: '#00ff66' }}>[ ONLINE ]</div>
          </div>
        )}

        {/* Shape 24: Trapezoid Diagonal Slice */}
        {shapeMode === 24 && (
          <div style={{ width: '85%', height: '44px', background: 'rgba(18, 20, 36, 0.95)', border: `1px solid ${primaryColor}`, clipPath: 'polygon(5% 0%, 95% 0%, 100% 100%, 0% 100%)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 25px', zIndex: 2, position: 'relative' }}>
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>📐 TRAP-{index}</span>
            <span style={{ fontSize: '8px', color: secondaryColor }}>DESIGN</span>
          </div>
        )}

        {/* Shape 25: Triple Grid Bento Slots */}
        {shapeMode === 25 && (
          <div style={{ width: '92%', height: '50px', display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: '5px', zIndex: 2, position: 'relative' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: 'white' }}>L</div>
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: primaryColor, fontWeight: 700 }}>CENTER-{index}</div>
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: 'white' }}>R</div>
          </div>
        )}

        {/* Shape 26: Dashed Circular Hub */}
        {shapeMode === 26 && (
          <div style={{ width: '90%', height: '46px', background: 'rgba(10,12,22,0.9)', border: `1px dashed ${primaryColor}`, borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', zIndex: 2, position: 'relative' }}>
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>🌀 VORTEX-{index}</span>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: secondaryColor }}></div>
          </div>
        )}

        {/* Shape 27: Right Segmented Arrow Box */}
        {shapeMode === 27 && (
          <div style={{ width: '92%', height: '46px', background: 'rgba(15,15,25,0.9)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', zIndex: 2, position: 'relative' }}>
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>🏹 ARROW-{index}</span>
            <div style={{ padding: '3px 8px', background: primaryColor, color: 'white', borderRadius: '4px', fontSize: '8px', fontWeight: 900 }}>NEXT &rarr;</div>
          </div>
        )}

        {/* Shape 28: Glassmorphic Floating Top Bar */}
        {shapeMode === 28 && (
          <div style={{ width: '90%', height: '42px', background: 'rgba(255,255,255,0.02)', backdropFilter: 'blur(15px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', zIndex: 2, position: 'absolute', top: '10px' }}>
            <span style={{ fontSize: '9px', fontWeight: 800, color: 'white' }}>🔮 GLASS-{index}</span>
            <div style={{ display: 'flex', gap: '8px', fontSize: '8px', color: primaryColor }}>
              <span>Home</span>
              <span>About</span>
            </div>
          </div>
        )}

        {/* Shape 29: Thick Raw Border Brutalist */}
        {shapeMode === 29 && (
          <div style={{ width: '84%', height: '46px', background: '#0f172a', border: '3.5px solid white', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', zIndex: 2, position: 'relative' }}>
            <span style={{ fontSize: '10px', fontWeight: 900, color: 'white' }}>🔋 BATTERY-{index}</span>
            <button style={{ padding: '2px 8px', background: 'white', border: '2px solid black', color: 'black', fontSize: '8px', fontWeight: 900 }}>ON</button>
          </div>
        )}
      </div>
    );
  }

  // Renders Card Grid Sandbox layout
  if (category === 'layout') {
    return wrapResponsive(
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
                transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                cursor: 'pointer',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '11px', marginBottom: '3px' }}>{getIcon(i)}</div>
              <div style={{ fontSize: '9px', fontWeight: 700, color: hoveredIndex === i ? primaryColor : 'white', transition: 'color 0.2s' }}>Cell-{index + i}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const presetNames = [
    'Interactive Particle Field',
    'Orbiting Wireframe Sphere',
    'Sine Wave Shader Plane',
    'Raycaster Hover Cube Grid',
    'Cosmic Nebula Clouds',
    'Mesh Collisions & Physics',
    '3D Torus Knot Generator',
    'Matrix Digital Rain Shader',
    'Dynamic HSL Wave Terrain',
    'Rotating Interactive Cube Controller',
    'Spinning 3D Double Pyramids',
    'Interactive Gravitational Matrix Dust',
    'Twisted Ribbon DNA Strands',
    'Waving Digital Coordinate Vectors',
    'Starfield Depth Vortex',
    '3D Wireframe Sphere Coordinates',
    'Twin Sine Helix Loops',
    'Matrix Numeric Coding Drop Cascades',
    'Spanning 3D Rotating Capsule',
    'Dynamic Spirograph Oscilloscope',
    'Rotating Interactive Wireframe Tetrahedron',
    'Hyper-Pulsating Concentric Square Loops',
    'Helix DNA Twisting Dots',
    'Dynamic Wavy Sound Tracks',
    'Lorenz Attractor Fractal Loops',
    'Expanding Target Vector Coordinates',
    'Triple Layer Floating Particle Shells',
    'Cyberpunk Matrix Grid Scanner Lines',
    'Spiral Orbital Stellar Loop',
    'Morphing Plasma Mesh Nodes'
  ];

  // 3D/FIBER CANVAS RENDERING BLOCK (30 distinct simulation modes)
  return wrapResponsive(
    <div style={{ padding: '10px', background: '#05060a', borderRadius: '12px', height: '140px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      <canvas
        ref={canvasRef}
        width={380}
        height={100}
        style={{ width: '100%', height: '100px', display: 'block', borderRadius: '8px', zIndex: 2 }}
      />
      <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px', zIndex: 3 }}>
        <span style={{ color: primaryColor }}>●</span>
        <span>R3F 3D {presetNames[index % 30]} (Preset #{index % 30 + 1})</span>
      </div>
    </div>
  );
}

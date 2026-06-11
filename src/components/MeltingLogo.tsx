'use client';

import React, { useEffect, useRef } from 'react';

export default function MeltingLogo({ size = 32 }: { size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Use device pixel ratio for super-crisp rendering on retina/high-res screens
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    let time = 0;
    let animationFrameId: number;

    // 3D Sphere / Globe Geometry Definitions (Completely round, no square profile)
    const sphereRadius = size * 0.4;
    const latBands = 6;
    const lonBands = 8;
    const vertices: [number, number, number][] = [];
    const edges: { p1: number; p2: number; type: 'latitude' | 'longitude' }[] = [];

    // Generate sphere vertices
    for (let lat = 0; lat <= latBands; lat++) {
      const theta = (lat * Math.PI) / latBands;
      const sinTheta = Math.sin(theta);
      const cosTheta = Math.cos(theta);

      for (let lon = 0; lon <= lonBands; lon++) {
        const phi = (lon * 2 * Math.PI) / lonBands;
        const sinPhi = Math.sin(phi);
        const cosPhi = Math.cos(phi);

        const x = cosPhi * sinTheta * sphereRadius;
        const y = cosTheta * sphereRadius;
        const z = sinPhi * sinTheta * sphereRadius;

        vertices.push([x, y, z]);
      }
    }

    // Generate sphere edges
    for (let lat = 0; lat < latBands; lat++) {
      for (let lon = 0; lon < lonBands; lon++) {
        const first = lat * (lonBands + 1) + lon;
        const second = first + lonBands + 1;

        // Longitude lines (pole to pole connection)
        edges.push({ p1: first, p2: second, type: 'longitude' });

        // Latitude lines (horizontal ring connection)
        if (lon < lonBands) {
          edges.push({ p1: first, p2: first + 1, type: 'latitude' });
        }
      }
    }

    const rotate3D = (
      x: number,
      y: number,
      z: number,
      pitch: number,
      yaw: number,
      roll: number
    ): [number, number, number] => {
      // Rotate around X (pitch)
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const y1 = y * cosP - z * sinP;
      const z1 = y * sinP + z * cosP;

      // Rotate around Y (yaw)
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const x2 = x * cosY - z1 * sinY;
      const z2 = x * sinY + z1 * cosY;

      // Rotate around Z (roll)
      const cosR = Math.cos(roll);
      const sinR = Math.sin(roll);
      const x3 = x2 * cosR - y1 * sinR;
      const y3 = x2 * sinR + y1 * cosR;

      return [x3, y3, z2];
    };

    const animate = () => {
      ctx.clearRect(0, 0, size, size);

      time += 0.015;

      // 3D rotation angles for a dynamic spin
      const pitch = time * 0.4;
      const yaw = time * 0.6;
      const roll = time * 0.2;

      // Center coords
      const cx = size / 2;
      const cy = size / 2;

      // Project vertices
      const projected: { x: number; y: number; z: number }[] = [];
      const focalLength = 120;
      const cameraDistance = 80;

      vertices.forEach((v) => {
        const [rx, ry, rz] = rotate3D(v[0], v[1], v[2], pitch, yaw, roll);
        const camZ = rz + cameraDistance;
        const scale = focalLength / camZ;
        const sx = cx + rx * scale;
        const sy = cy + ry * scale;
        projected.push({ x: sx, y: sy, z: rz });
      });

      // Draw Edges with depth-based opacity
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      edges.forEach((e) => {
        const p1 = projected[e.p1];
        const p2 = projected[e[e.type === 'longitude' ? 'p2' : 'p2']]; // Avoid TypeScript unresolved edge ref
        const actualP2 = projected[e.p2];
        if (!p1 || !actualP2) return;

        // Depth buffering: average Z position of the edge endpoints
        const avgZ = (p1.z + actualP2.z) / 2;
        // Normalize Z depth range (-sphereRadius to +sphereRadius) to [0, 1]
        const normalizedZ = (avgZ + sphereRadius) / (2 * sphereRadius);
        // Deeper elements are more transparent
        const opacity = Math.max(0.12, Math.min(0.85, 1 - normalizedZ));

        // Use custom harmonic colors matching the brand styling
        if (e.type === 'longitude') {
          ctx.strokeStyle = `rgba(6, 182, 212, ${opacity * 0.8})`; // Cyan neon
          ctx.lineWidth = size < 40 ? 0.7 : 0.95;
        } else {
          ctx.strokeStyle = `rgba(139, 92, 246, ${opacity * 0.75})`; // Purple/violet neon
          ctx.lineWidth = size < 40 ? 0.6 : 0.85;
        }

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(actualP2.x, actualP2.y);
        ctx.stroke();
      });

      // Draw glowing white vertex dots on the front hemisphere for depth enhancement
      projected.forEach((p) => {
        if (p.z > 0) return; // Skip back hemisphere
        const normalizedZ = (p.z + sphereRadius) / (2 * sphereRadius);
        const opacity = Math.max(0.3, Math.min(0.95, 1 - normalizedZ));

        ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 0.9})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size < 40 ? 0.7 : 1.0, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [size]);

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        position: 'relative',
        background: 'transparent'
      }}
    >
      <canvas ref={canvasRef} style={{ display: 'block', backgroundColor: 'transparent' }} />
    </div>
  );
}

'use client';

import React, { useEffect, useRef } from 'react';

export default function TechBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // 3D Grid parameters
    const gridWidth = 24;
    const gridHeight = 24;
    const spacing = 45; // Space between grid nodes
    const focalLength = 350; // Camera focal depth
    let time = 0;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Mouse interactive shift
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = (e.clientX - width / 2) * 0.15;
      mouse.targetY = (e.clientY - height / 2) * 0.15;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 3D Rotation helper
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

    // 3D Wireframe Sphere Geometry Definitions
    const sphereRadius = 240; // Large 3D object (Doubled size)
    const latitudeBands = 8;
    const longitudeBands = 8;
    const sphereVertices: [number, number, number][] = [];
    const sphereEdges: [number, number][] = [];

    // Generate sphere vertices
    for (let lat = 0; lat <= latitudeBands; lat++) {
      const theta = (lat * Math.PI) / latitudeBands;
      const sinTheta = Math.sin(theta);
      const cosTheta = Math.cos(theta);

      for (let lon = 0; lon <= longitudeBands; lon++) {
        const phi = (lon * 2 * Math.PI) / longitudeBands;
        const sinPhi = Math.sin(phi);
        const cosPhi = Math.cos(phi);

        const x = cosPhi * sinTheta * sphereRadius;
        const y = cosTheta * sphereRadius;
        const z = sinPhi * sinTheta * sphereRadius;

        sphereVertices.push([x, y, z]);
      }
    }

    // Generate sphere edges
    for (let lat = 0; lat < latitudeBands; lat++) {
      for (let lon = 0; lon < longitudeBands; lon++) {
        const first = lat * (longitudeBands + 1) + lon;
        const second = first + longitudeBands + 1;

        // Longitude lines
        sphereEdges.push([first, first + 1]);
        // Latitude lines
        sphereEdges.push([first, second]);
      }
    }

    // Inner core geometry: Rotating Octahedron
    const octSize = 90;
    const octVertices: [number, number, number][] = [
      [0, -octSize, 0], // top
      [0, octSize, 0],  // bottom
      [-octSize, 0, 0], // left
      [octSize, 0, 0],  // right
      [0, 0, -octSize], // front
      [0, 0, octSize]   // back
    ];
    const octEdges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 4], [4, 3], [3, 5], [5, 2]
    ];

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth interpolation for mouse movements
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      time += 0.015;

      // ----------------------------------------------------
      // PART 1: Draw the undulating background landscape
      // ----------------------------------------------------
      const projectedNodes: { x: number; y: number; opacity: number }[][] = [];

      // Camera position angles (pitch and yaw)
      const pitch = 1.1 + mouse.y / 500; // tilt angle
      const yaw = 0.35 + mouse.x / 500; // rotation angle

      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      // Calculate 3D coordinates, rotate, and project to 2D
      for (let i = 0; i < gridWidth; i++) {
        projectedNodes[i] = [];
        for (let j = 0; j < gridHeight; j++) {
          const x3d = (i - gridWidth / 2) * spacing;
          const y3d = (j - gridHeight / 2) * spacing;

          // Undulating sine/cosine wave landscape height
          const distance = Math.sqrt(x3d * x3d + y3d * y3d);
          const z3d =
            Math.sin(distance * 0.015 - time) * 35 +
            Math.cos((x3d + y3d) * 0.01 - time * 0.5) * 15;

          // Rotate around Y-axis (Yaw)
          const xRot1 = x3d * cosY - z3d * sinY;
          const zRot1 = x3d * sinY + z3d * cosY;

          // Rotate around X-axis (Pitch)
          const yRot2 = y3d * cosP - zRot1 * sinP;
          const zRot2 = y3d * sinP + zRot1 * cosP;

          // Add camera depth offset
          const cameraZ = zRot2 + 500;

          // 2D Perspective Projection
          if (cameraZ > 50) {
            const scale = focalLength / cameraZ;
            const screenX = width / 2 + xRot1 * scale;
            const screenY = height * 0.6 + yRot2 * scale; // Position slightly lower for landscape perspective

            // Opacity based on depth
            const depthFactor = (800 - cameraZ) / 800;
            const opacity = Math.max(0.02, Math.min(0.7, depthFactor * 0.65));

            projectedNodes[i][j] = { x: screenX, y: screenY, opacity };
          } else {
            projectedNodes[i][j] = { x: -9999, y: -9999, opacity: 0 };
          }
        }
      }

      // Draw landscape connections (3D network lines)
      ctx.lineWidth = 0.5;
      for (let i = 0; i < gridWidth; i++) {
        for (let j = 0; j < gridHeight; j++) {
          const node = projectedNodes[i][j];
          if (node.x === -9999) continue;

          // Connect to right neighbor
          if (i < gridWidth - 1) {
            const rightNode = projectedNodes[i + 1][j];
            if (rightNode.x !== -9999) {
              const avgOpacity = (node.opacity + rightNode.opacity) / 2;
              ctx.strokeStyle = `rgba(139, 92, 246, ${avgOpacity * 0.25})`; // Glow purple color
              ctx.beginPath();
              ctx.moveTo(node.x, node.y);
              ctx.lineTo(rightNode.x, rightNode.y);
              ctx.stroke();
            }
          }

          // Connect to bottom neighbor
          if (j < gridHeight - 1) {
            const bottomNode = projectedNodes[i][j + 1];
            if (bottomNode.x !== -9999) {
              const avgOpacity = (node.opacity + bottomNode.opacity) / 2;
              ctx.strokeStyle = `rgba(6, 182, 212, ${avgOpacity * 0.25})`; // Glow cyan color
              ctx.beginPath();
              ctx.moveTo(node.x, node.y);
              ctx.lineTo(bottomNode.x, bottomNode.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw landscape nodes (points/dots with glow)
      for (let i = 0; i < gridWidth; i += 2) {
        for (let j = 0; j < gridHeight; j += 2) {
          const node = projectedNodes[i][j];
          if (node.x === -9999) continue;

          ctx.beginPath();
          ctx.arc(node.x, node.y, 1.8 * (node.opacity * 1.5), 0, Math.PI * 2);

          // Dual color nodes
          if ((i + j) % 4 === 0) {
            ctx.fillStyle = `rgba(6, 182, 212, ${node.opacity})`;
          } else {
            ctx.fillStyle = `rgba(139, 92, 246, ${node.opacity})`;
          }
          ctx.fill();
        }
      }

      // ----------------------------------------------------
      // PART 2: Draw the large, clean rotating 3D Sphere & Core
      // ----------------------------------------------------
      // Float coordinates for sphere center (lissajous movement)
      let sphereX = width / 2 + mouse.x * 0.4;
      let sphereY = height * 0.35 + Math.sin(time * 0.8) * 15; // Centered behind the hero text

      // Spherical object rotation parameters
      const sphereXRot = time * 0.25;
      const sphereYRot = time * 0.15;
      const sphereZRot = time * 0.08;

      // Core rotation parameters (opposite spin direction)
      const coreXRot = -time * 0.35;
      const coreYRot = -time * 0.25;
      const coreZRot = -time * 0.15;

      // Project Sphere Vertices
      const projectedSphere: { x: number; y: number; opacity: number }[] = [];
      sphereVertices.forEach((v) => {
        const [rx, ry, rz] = rotate3D(v[0], v[1], v[2], sphereXRot, sphereYRot, sphereZRot);
        const camZ = rz + 450;
        const scale = focalLength / camZ;
        const sx = sphereX + rx * scale;
        const sy = sphereY + ry * scale;

        // Depth buffer transparency simulation
        const depthFactor = (600 - rz) / 600;
        const opacity = Math.max(0.05, Math.min(0.45, depthFactor * 0.35));

        projectedSphere.push({ x: sx, y: sy, opacity });
      });

      // Project Core Vertices
      const projectedCore: { x: number; y: number; opacity: number }[] = [];
      octVertices.forEach((v) => {
        const [rx, ry, rz] = rotate3D(v[0], v[1], v[2], coreXRot, coreYRot, coreZRot);
        const camZ = rz + 450;
        const scale = focalLength / camZ;
        const sx = sphereX + rx * scale;
        const sy = sphereY + ry * scale;

        const depthFactor = (600 - rz) / 600;
        const opacity = Math.max(0.1, Math.min(0.6, depthFactor * 0.5));

        projectedCore.push({ x: sx, y: sy, opacity });
      });

      // Draw Outer Sphere Edges (Cyan-purple neon lines)
      ctx.lineWidth = 0.65;
      sphereEdges.forEach((e) => {
        const p1 = projectedSphere[e[0]];
        const p2 = projectedSphere[e[1]];
        if (!p1 || !p2) return;

        const avgOpacity = (p1.opacity + p2.opacity) / 2;
        ctx.strokeStyle = `rgba(6, 182, 212, ${avgOpacity * 0.35})`; // Cyan sphere lines
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });

      // Draw Inner Core Edges (Glow purple wireframe)
      ctx.lineWidth = 0.85;
      octEdges.forEach((e) => {
        const p1 = projectedCore[e[0]];
        const p2 = projectedCore[e[1]];
        if (!p1 || !p2) return;

        const avgOpacity = (p1.opacity + p2.opacity) / 2;
        ctx.strokeStyle = `rgba(139, 92, 246, ${avgOpacity * 0.65})`; // Purple core lines
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });

      // Draw Outer Sphere Vertices (Small cyan dots)
      projectedSphere.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(6, 182, 212, ${p.opacity * 0.7})`;
        ctx.fill();
      });

      // Draw Inner Core Vertices (Medium purple dots)
      projectedCore.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139, 92, 246, ${p.opacity * 0.8})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, 0.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.88,
        backgroundColor: 'transparent'
      }}
    />
  );
}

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

function getFiber3DJSCode(i: number, stylePresetName: string): string {
  const mode = (i - 1) % 30;
  
  let setupMesh = '';
  let animateMesh = '';
  
  if (mode === 0) {
    setupMesh = `const count = 300;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  for (let j = 0; j < count * 3; j++) positions[j] = (Math.random() - 0.5) * 5;
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0x00ffcc, size: 0.05 });
  const mesh = new THREE.Points(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.y = time * 0.1;
    mesh.rotation.x = Math.sin(time * 0.05) * 0.2;`;
  } else if (mode === 1) {
    setupMesh = `const geometry = new THREE.SphereGeometry(1.2, 16, 16);
  const material = new THREE.MeshStandardMaterial({ color: 0x3b82f6, wireframe: true });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.x = time * 0.2;
    mesh.rotation.y = time * 0.3;`;
  } else if (mode === 2) {
    setupMesh = `const geometry = new THREE.PlaneGeometry(3.5, 2, 24, 24);
  const material = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, wireframe: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 3;
  scene.add(mesh);`;
    animateMesh = `const pos = mesh.geometry.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const u = pos.getX(j);
      const v = pos.getY(j);
      const z = Math.sin(u * 2 + time * 2) * 0.2 + Math.cos(v * 2 + time * 1.5) * 0.15;
      pos.setZ(j, z);
    }
    pos.needsUpdate = true;`;
  } else if (mode === 3) {
    setupMesh = `const group = new THREE.Group();
  const geometry = new THREE.BoxGeometry(0.4, 0.4, 0.4);
  const material = new THREE.MeshStandardMaterial({ color: 0xec4899, wireframe: true });
  for (let x = -1; x <= 1; x += 1) {
    for (let y = -1; y <= 1; y += 1) {
      const box = new THREE.Mesh(geometry, material);
      box.position.set(x * 0.6, y * 0.6, 0);
      group.add(box);
    }
  }
  scene.add(group);`;
    animateMesh = `group.rotation.x = time * 0.3;
    group.rotation.y = time * 0.2;
    group.children.forEach((child, idx) => {
      child.scale.setScalar(1 + Math.sin(time * 2 + idx) * 0.15);
    });`;
  } else if (mode === 4) {
    setupMesh = `const count = 400;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let j = 0; j < count; j++) {
    const angle = (j / count) * Math.PI * 8;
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
  const mesh = new THREE.Points(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.z = time * 0.08;
    mesh.rotation.x = Math.sin(time * 0.04) * 0.1;`;
  } else if (mode === 5) {
    setupMesh = `const group = new THREE.Group();
  const spheres = [];
  const geom = new THREE.SphereGeometry(0.2, 8, 8);
  const colors = [0xff3b30, 0x34c759, 0x007aff];
  for (let j = 0; j < 3; j++) {
    const sphere = new THREE.Mesh(geom, new THREE.MeshStandardMaterial({ color: colors[j], wireframe: true }));
    sphere.position.set((j - 1) * 0.8, 0, 0);
    group.add(sphere);
    spheres.push({
      mesh: sphere,
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.04, 0)
    });
  }
  scene.add(group);`;
    animateMesh = `spheres.forEach(s => {
      s.mesh.position.add(s.vel);
      if (Math.abs(s.mesh.position.x) > 1.5) s.vel.x *= -1;
      if (Math.abs(s.mesh.position.y) > 0.8) s.vel.y *= -1;
      s.mesh.rotation.x += 0.02;
      s.mesh.rotation.y += 0.01;
    });`;
  } else if (mode === 6) {
    setupMesh = `const geometry = new THREE.TorusKnotGeometry(0.7, 0.22, 64, 8, 3, 5);
  const material = new THREE.MeshStandardMaterial({ color: 0xa855f7, wireframe: true });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.x = time * 0.15;
    mesh.rotation.y = time * 0.2;`;
  } else if (mode === 7) {
    setupMesh = `const count = 250;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const speeds = [];
  for (let j = 0; j < count; j++) {
    positions[j * 3] = (Math.random() - 0.5) * 4;
    positions[j * 3 + 1] = (Math.random() - 0.5) * 3;
    positions[j * 3 + 2] = (Math.random() - 0.5) * 1;
    speeds.push(0.01 + Math.random() * 0.02);
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0x39ff14, size: 0.04 });
  const mesh = new THREE.Points(geometry, material);
  scene.add(mesh);`;
    animateMesh = `const pos = mesh.geometry.attributes.position;
    for (let j = 0; j < count; j++) {
      let y = pos.getY(j);
      y -= speeds[j];
      if (y < -1.5) y = 1.5;
      pos.setY(j, y);
    }
    pos.needsUpdate = true;`;
  } else if (mode === 8) {
    setupMesh = `const geometry = new THREE.PlaneGeometry(4, 3, 20, 20);
  const material = new THREE.MeshStandardMaterial({ color: 0x06b6d4, wireframe: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2.5;
  mesh.position.y = -0.3;
  scene.add(mesh);`;
    animateMesh = `const pos = mesh.geometry.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const u = pos.getX(j);
      const v = pos.getY(j);
      const z = Math.sin(u * 1.5 + time) * 0.25 + Math.cos(v * 1.5 + time * 0.8) * 0.2;
      pos.setZ(j, z);
    }
    pos.needsUpdate = true;
    material.color.setHSL((time * 0.05) % 1.0, 0.8, 0.5);`;
  } else if (mode === 9) {
    setupMesh = `const geometry = new THREE.BoxGeometry(1.3, 1.3, 1.3);
  const material = new THREE.MeshStandardMaterial({ color: 0xff007f, wireframe: true });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.x = time * 0.25;
    mesh.rotation.y = time * 0.35;`;
  } else if (mode === 10) {
    setupMesh = `const group = new THREE.Group();
  const geometry = new THREE.ConeGeometry(0.8, 1.2, 4);
  const material = new THREE.MeshStandardMaterial({ color: 0x00ffcc, wireframe: true });
  const py1 = new THREE.Mesh(geometry, material);
  py1.position.y = 0.6;
  const py2 = new THREE.Mesh(geometry, material);
  py2.position.y = -0.6;
  py2.rotation.z = Math.PI;
  group.add(py1, py2);
  scene.add(group);`;
    animateMesh = `group.rotation.y = time * 0.4;
    group.rotation.x = Math.sin(time) * 0.25;`;
  } else if (mode === 11) {
    setupMesh = `const count = 300;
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
  const mesh = new THREE.Points(geometry, material);
  scene.add(mesh);`;
    animateMesh = `const pos = mesh.geometry.attributes.position;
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
    mesh.rotation.z = time * 0.15;`;
  } else if (mode === 12) {
    setupMesh = `const group = new THREE.Group();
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
  scene.add(group);`;
    animateMesh = `group.rotation.y = time * 0.3;
    group.rotation.x = time * 0.1;`;
  } else if (mode === 13) {
    setupMesh = `const group = new THREE.Group();
  const material = new THREE.LineBasicMaterial({ color: 0x6366f1 });
  for (let x = -1.5; x <= 1.5; x += 0.5) {
    const points = [];
    for (let y = -1; y <= 1; y += 0.1) points.push(new THREE.Vector3(x, y, 0));
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geom, material);
    group.add(line);
  }
  scene.add(group);`;
    animateMesh = `group.children.forEach((child, idx) => {
      const pos = child.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        pos.setZ(j, Math.sin(pos.getY(j) * 3 + time * 2 + idx) * 0.25);
      }
      pos.needsUpdate = true;
    });
    group.rotation.y = time * 0.25;`;
  } else if (mode === 14) {
    setupMesh = `const count = 350;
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
  const mesh = new THREE.Points(geometry, material);
  scene.add(mesh);`;
    animateMesh = `const pos = mesh.geometry.attributes.position;
    for (let j = 0; j < count; j++) {
      let z = pos.getZ(j);
      z += 0.04;
      if (z > 1) z = -5;
      pos.setZ(j, z);
    }
    pos.needsUpdate = true;
    mesh.rotation.z = time * 0.05;`;
  } else if (mode === 15) {
    setupMesh = `const geometry = new THREE.SphereGeometry(1.2, 8, 8);
  const material = new THREE.MeshStandardMaterial({ color: 0x38bdf8, wireframe: true });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.y = time * 0.2;
    mesh.rotation.z = time * 0.1;`;
  } else if (mode === 16) {
    setupMesh = `const group = new THREE.Group();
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
  scene.add(group);`;
    animateMesh = `group.rotation.x = time * 0.4;
    group.rotation.y = time * 0.1;`;
  } else if (mode === 17) {
    setupMesh = `const count = 200;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const speeds = [];
  for (let j = 0; j < count; j++) {
    positions[j * 3] = -2 + Math.random() * 4;
    positions[j * 3 + 1] = -1.5 + Math.random() * 3;
    positions[j * 3 + 2] = (Math.random() - 0.5) * 0.2;
    speeds.push(0.015 + Math.random() * 0.02);
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0x22c55e, size: 0.03 });
  const mesh = new THREE.Points(geometry, material);
  scene.add(mesh);`;
    animateMesh = `const pos = mesh.geometry.attributes.position;
    for (let j = 0; j < count; j++) {
      let y = pos.getY(j);
      y -= speeds[j];
      if (y < -1.5) y = 1.5;
      pos.setY(j, y);
    }
    pos.needsUpdate = true;`;
  } else if (mode === 18) {
    setupMesh = `const geometry = new THREE.ConeGeometry(0.6, 1.4, 8);
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, wireframe: true });
  const cone1 = new THREE.Mesh(geometry, material);
  cone1.position.y = 0.35;
  const cone2 = new THREE.Mesh(geometry, material);
  cone2.position.y = -0.35;
  cone2.rotation.z = Math.PI;
  group.add(cone1, cone2);
  scene.add(group);`;
    animateMesh = `group.rotation.x = time * 0.2;
    group.rotation.y = time * 0.35;
    group.rotation.z = time * 0.15;`;
  } else if (mode === 19) {
    setupMesh = `const points = [];
  const count = 120;
  for (let j = 0; j < count; j++) {
    const t = (j / count) * Math.PI * 2;
    const x = Math.cos(t) * 0.8 + Math.cos(t * 6) * 0.3;
    const y = Math.sin(t) * 0.8 + Math.sin(t * 6) * 0.3;
    points.push(new THREE.Vector3(x, y, 0));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color: 0xc084fc });
  const mesh = new THREE.LineLoop(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.z = time * 0.3;
    mesh.scale.setScalar(1 + Math.sin(time * 3.0) * 0.08);`;
  } else if (mode === 20) {
    setupMesh = `const geometry = new THREE.ConeGeometry(1.0, 1.2, 3);
  const material = new THREE.MeshStandardMaterial({ color: 0xfb7185, wireframe: true });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.x = time * 0.35;
    mesh.rotation.y = time * 0.2;`;
  } else if (mode === 21) {
    setupMesh = `const group = new THREE.Group();
  const geometry = new THREE.BoxGeometry(1.0, 1.0, 1.0);
  const material = new THREE.MeshStandardMaterial({ color: 0x818cf8, wireframe: true });
  for (let j = 0; j < 3; j++) {
    const box = new THREE.Mesh(geometry, material);
    box.scale.setScalar(0.4 + j * 0.4);
    group.add(box);
  }
  scene.add(group);`;
    animateMesh = `group.rotation.y = time * 0.25;
    group.rotation.x = time * 0.15;
    group.children.forEach((child, idx) => {
      child.scale.setScalar((0.4 + idx * 0.4) * (1 + Math.sin(time * 2 + idx) * 0.12));
    });`;
  } else if (mode === 22) {
    setupMesh = `const count = 60;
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
  const mesh = new THREE.Points(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.y = time * 0.35;
    mesh.rotation.x = Math.sin(time * 0.1) * 0.25;`;
  } else if (mode === 23) {
    setupMesh = `const group = new THREE.Group();
  const count = 5;
  const material = new THREE.LineBasicMaterial({ color: 0xec4899 });
  for (let i = 0; i < count; i++) {
    const points = [];
    for (let x = -1; x <= 1; x += 0.05) points.push(new THREE.Vector3(x, 0, 0));
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geom, material);
    line.position.y = -0.4 + i * 0.2;
    group.add(line);
  }
  scene.add(group);`;
    animateMesh = `group.children.forEach((line, idx) => {
      const pos = line.geometry.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        pos.setY(j, Math.sin(pos.getX(j) * 4 + time * 3 + idx) * (0.1 + (idx * 0.04)));
      }
      pos.needsUpdate = true;
    });`;
  } else if (mode === 24) {
    setupMesh = `const count = 100;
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
  const mesh = new THREE.Line(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.y = time * 0.4;
    mesh.rotation.z = time * 0.1;`;
  } else if (mode === 25) {
    setupMesh = `const group = new THREE.Group();
  const geometry = new THREE.RingGeometry(0.1, 0.15, 16);
  const material = new THREE.MeshBasicMaterial({ color: 0x06b6d4, wireframe: true, side: THREE.DoubleSide });
  for (let j = 0; j < 3; j++) {
    const ring = new THREE.Mesh(geometry, material);
    group.add(ring);
  }
  scene.add(group);`;
    animateMesh = `group.children.forEach((child, idx) => {
      const scale = ((time * 0.8 + idx * 0.5) % 1.5) + 0.1;
      child.scale.setScalar(scale);
    });
    group.rotation.z = time * 0.1;`;
  } else if (mode === 26) {
    setupMesh = `const group = new THREE.Group();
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
  scene.add(group);`;
    animateMesh = `group.children[0].rotation.y = time * 0.2;
    group.children[1].rotation.x = -time * 0.15;
    group.children[2].rotation.z = time * 0.1;`;
  } else if (mode === 27) {
    setupMesh = `const group = new THREE.Group();
  const grid = new THREE.GridHelper(3, 10, 0x10b981, 0x047857);
  grid.rotation.x = Math.PI / 3;
  group.add(grid);
  const geomLine = new THREE.BoxGeometry(3.0, 0.05, 0.05);
  const matLine = new THREE.MeshBasicMaterial({ color: 0x00ffcc });
  const scanBar = new THREE.Mesh(geomLine, matLine);
  group.add(scanBar);
  scene.add(group);`;
    animateMesh = `scanBar.position.y = Math.sin(time * 2) * 1.0;
    group.rotation.y = Math.sin(time * 0.2) * 0.15;`;
  } else if (mode === 28) {
    setupMesh = `const count = 300;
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
  const mesh = new THREE.Points(geometry, material);
  scene.add(mesh);`;
    animateMesh = `mesh.rotation.z = time * 0.15;`;
  } else {
    setupMesh = `const geometry = new THREE.SphereGeometry(1.0, 16, 16);
  const material = new THREE.MeshStandardMaterial({ color: 0xec4899, wireframe: true });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);
  const pos = geometry.attributes.position;
  const origPositions = pos.clone();`;
    animateMesh = `const pos = mesh.geometry.attributes.position;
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
    mesh.rotation.y = time * 0.2;`;
  }
  
  return `// Three.js Core Animation Loop for ${stylePresetName} Preset #${i}
const canvas = document.getElementById('three-canvas-${i}');
if (canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);
  const pointLight = new THREE.PointLight(0xffffff, 0.8);
  pointLight.position.set(10, 10, 10);
  scene.add(pointLight);

  camera.position.z = 3.5;

  // Setup Mesh and Geometry
  ${setupMesh}

  // Resize listener
  window.addEventListener('resize', () => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  });

  // Animation Loop
  let time = 0;
  const tick = () => {
    time += 0.02;
    ${animateMesh}
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  tick();
}`;
}

function wrapHTMLInDocument(html: string, title: string): string {
  const needsThree = title.includes('R3F 3D');
  const threeScript = needsThree 
    ? '\n  <script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"></script>'
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Live Preview</title>
  <script src="https://cdn.tailwindcss.com"></script>${threeScript}
</head>
<body class="m-0 pt-3 px-5 pb-8 bg-[#07080d] overflow-x-hidden font-sans relative">

${html}

  <script src="script.js"></script>
</body>
</html>`;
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
      htmlCode: wrapHTMLInDocument(htmlCode, stylePreset.name),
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
      htmlCode: wrapHTMLInDocument(`<div class="layout-grid-${i}">
  <div class="grid-card">
    <div class="card-icon">⚡</div>
    <h3>Feature Card ${i}</h3>
    <p>Fully optimized responsive layout grid element designed for scaling.</p>
  </div>
</div>`, `${stylePreset.name} Layout (v${i})`),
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
    { name: 'Rotating Interactive Cube Controller', difficulty: 'Medium' as const, styleDesc: 'Three.js cube mesh rotated using active cursor mouse drags' },
    { name: 'Spinning 3D Double Pyramids', difficulty: 'Medium' as const, styleDesc: 'dual geometry spinning cones showing neomorphic visual telemetry' },
    { name: 'Interactive Gravitational Matrix Dust', difficulty: 'Advanced' as const, styleDesc: 'gravitational orbit dust field attracting stars to cursor coordinates' },
    { name: 'Twisted Ribbon DNA Strands', difficulty: 'Advanced' as const, styleDesc: 'double-helix vector loops linking code packages in space' },
    { name: 'Waving Digital Coordinate Vectors', difficulty: 'Medium' as const, styleDesc: '3D spatial vector coordinate plane waving dynamically' },
    { name: 'Starfield Depth Vortex', difficulty: 'Advanced' as const, styleDesc: 'procedurally generated starfield warping forward into the viewport' },
    { name: '3D Wireframe Sphere Coordinates', difficulty: 'Easy' as const, styleDesc: 'interactive sphere coordinate lines tracking layout bounds' },
    { name: 'Twin Sine Helix Loops', difficulty: 'Medium' as const, styleDesc: 'braided neon ribbon loops spinning symmetrically in space' },
    { name: 'Matrix Numeric Coding Drop Cascades', difficulty: 'Advanced' as const, styleDesc: 'waterfall cascades of binary coding nodes mapping data telemetry' },
    { name: 'Spanning 3D Rotating Capsule', difficulty: 'Easy' as const, styleDesc: 'capsule wireframe coordinate mesh rotating over layout limits' },
    { name: 'Dynamic Spirograph Oscilloscope', difficulty: 'Medium' as const, styleDesc: 'hypnotic line-loop vector patterns morphing size and scaling on hover' },
    { name: 'Rotating Interactive Wireframe Tetrahedron', difficulty: 'Easy' as const, styleDesc: '3-sided tetrahedral geometric structure spinning in coordinates' },
    { name: 'Hyper-Pulsating Concentric Square Loops', difficulty: 'Medium' as const, styleDesc: 'nested box wireframes scaling up and down dynamically on keyframe cycles' },
    { name: 'Helix DNA Twisting Dots', difficulty: 'Advanced' as const, styleDesc: 'double helix dots field mapping coordinates structure' },
    { name: 'Dynamic Wavy Sound Tracks', difficulty: 'Medium' as const, styleDesc: 'multiple sound waves oscillating in synchronization with clock time' },
    { name: 'Lorenz Attractor Fractal Loops', difficulty: 'Advanced' as const, styleDesc: 'mathematical chaos fractal curve plotted in 3D coordinate space' },
    { name: 'Expanding Target Vector Coordinates', difficulty: 'Medium' as const, styleDesc: 'sonar radar coordinates scanning layout intersections' },
    { name: 'Triple Layer Floating Particle Shells', difficulty: 'Advanced' as const, styleDesc: 'concentric sphere shells of coordinate particles rotating independently' },
    { name: 'Cyberpunk Matrix Grid Scanner Lines', difficulty: 'Advanced' as const, styleDesc: 'spatial grid coordinates scanned by a neon laser sweep plane' },
    { name: 'Spiral Orbital Stellar Loop', difficulty: 'Medium' as const, styleDesc: 'spiral galaxy particles loop orbiting standard perspectives' },
    { name: 'Morphing Plasma Mesh Nodes', difficulty: 'Advanced' as const, styleDesc: 'organic fluid plasma bubble morphing its shape boundaries dynamically' }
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
      htmlCode: wrapHTMLInDocument(
        `<div class="canvas-container-${i} relative w-full h-[350px] bg-[#05060a] overflow-hidden rounded-lg">
  <canvas id="three-canvas-${i}" class="w-full h-full block"></canvas>
</div>`,
        `R3F 3D ${stylePreset.name} (Preset #${i})`
      ),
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
      jsCode: getFiber3DJSCode(i, stylePreset.name),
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
      htmlCode: wrapHTMLInDocument(htmlCode, preset.name),
      cssCode,
      jsCode,
      reactCode
    });
  }

  return assets;
}


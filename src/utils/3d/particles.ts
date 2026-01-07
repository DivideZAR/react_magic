import * as THREE from 'three';

export interface ParticleSystemOptions {
  count: number;
  position: [number, number, number];
  size: number;
  color: string;
}

export const createParticleSystem = (
  options: ParticleSystemOptions
): THREE.Points => {
  const { count, position, size, color } = options;

  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);

  const colorObj = new THREE.Color(color);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = position[0] + (Math.random() - 0.5) * 10;
    positions[i * 3 + 1] = position[1] + (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = position[2] + (Math.random() - 0.5) * 10;

    colors[i * 3] = colorObj.r;
    colors[i * 3 + 1] = colorObj.g;
    colors[i * 3 + 2] = colorObj.b;

    velocities[i * 3] = (Math.random() - 0.5) * 0.1;
    velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.1;
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.userData.velocities = velocities;

  const material = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity: 1,
  });

  return new THREE.Points(geometry, material);
};

export const updateParticles = (
  particles: THREE.Points,
  frame: number
): void => {
  const positions = particles.geometry.attributes.position.array as Float32Array;
  const velocities = particles.geometry.userData.velocities as Float32Array;

  for (let i = 0; i < positions.length / 3; i++) {
    positions[i * 3] += velocities[i * 3];
    positions[i * 3 + 1] += velocities[i * 3 + 1];
    positions[i * 3 + 2] += velocities[i * 3 + 2];

    const time = frame * 0.01;
    positions[i * 3 + 1] += Math.sin(time + i) * 0.01;
  }

  particles.geometry.attributes.position.needsUpdate = true;
};

export interface SphereParticleOptions {
  count: number;
  radius: number;
  color: string;
  size: number;
}

export const createSphereParticles = (
  options: SphereParticleOptions
): THREE.Points => {
  const { count, radius, color, size } = options;

  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const colorObj = new THREE.Color(color);

  for (let i = 0; i < count; i++) {
    const phi = Math.acos(-1 + (2 * i) / count);
    const theta = Math.sqrt(count * Math.PI) * phi;

    positions[i * 3] = radius * Math.cos(theta) * Math.sin(phi);
    positions[i * 3 + 1] = radius * Math.sin(theta) * Math.sin(phi);
    positions[i * 3 + 2] = radius * Math.cos(phi);

    colors[i * 3] = colorObj.r;
    colors[i * 3 + 1] = colorObj.g;
    colors[i * 3 + 2] = colorObj.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
  });

  return new THREE.Points(geometry, material);
};

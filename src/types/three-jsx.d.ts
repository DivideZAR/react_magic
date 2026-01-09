import * as THREE from 'three';
import { ThreeElement } from '@react-three/fiber';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: ThreeElement<typeof THREE.AmbientLight>;
      pointLight: ThreeElement<typeof THREE.PointLight>;
      spotLight: ThreeElement<typeof THREE.SpotLight>;
      directionalLight: ThreeElement<typeof THREE.DirectionalLight>;
      mesh: ThreeElement<typeof THREE.Mesh>;
      boxGeometry: ThreeElement<typeof THREE.BoxGeometry>;
      sphereGeometry: ThreeElement<typeof THREE.SphereGeometry>;
      cylinderGeometry: ThreeElement<typeof THREE.CylinderGeometry>;
      coneGeometry: ThreeElement<typeof THREE.ConeGeometry>;
      torusGeometry: ThreeElement<typeof THREE.TorusGeometry>;
      torusKnotGeometry: ThreeElement<typeof THREE.TorusKnotGeometry>;
      octahedronGeometry: ThreeElement<typeof THREE.OctahedronGeometry>;
      dodecahedronGeometry: ThreeElement<typeof THREE.DodecahedronGeometry>;
      icosahedronGeometry: ThreeElement<typeof THREE.IcosahedronGeometry>;
      planeGeometry: ThreeElement<typeof THREE.PlaneGeometry>;
      circleGeometry: ThreeElement<typeof THREE.CircleGeometry>;
      bufferGeometry: ThreeElement<typeof THREE.BufferGeometry>;
      meshStandardMaterial: ThreeElement<typeof THREE.MeshStandardMaterial>;
      meshBasicMaterial: ThreeElement<typeof THREE.MeshBasicMaterial>;
      meshPhongMaterial: ThreeElement<typeof THREE.MeshPhongMaterial>;
      meshLambertMaterial: ThreeElement<typeof THREE.MeshLambertMaterial>;
      points: ThreeElement<typeof THREE.Points>;
      pointsMaterial: ThreeElement<typeof THREE.PointsMaterial>;
      bufferAttribute: ThreeElement<typeof THREE.BufferAttribute>;
      group: ThreeElement<typeof THREE.Group>;
    }
  }
}

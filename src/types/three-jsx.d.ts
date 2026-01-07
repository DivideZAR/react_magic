declare namespace JSX {
  interface IntrinsicElements {
    ambientLight: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.AmbientLight>,
      THREE.AmbientLight
    > & { intensity?: number };
    pointLight: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.PointLight>,
      THREE.PointLight
    > & {
      color?: string | number;
      position?: [number, number, number];
      intensity?: number;
    };
    spotLight: React.DetailedHTMLProps<React.HTMLAttributes<THREE.SpotLight>, THREE.SpotLight>;
    directionalLight: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.DirectionalLight>,
      THREE.DirectionalLight
    > & { position?: [number, number, number]; intensity?: number };
    mesh: React.DetailedHTMLProps<React.HTMLAttributes<THREE.Mesh>, THREE.Mesh> & {
      position?: [number, number, number];
      rotation?: [number, number, number];
      scale?: number | [number, number, number];
    };
    boxGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.BoxGeometry>,
      THREE.BoxGeometry
    > & { args?: [number, number, number] };
    sphereGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.SphereGeometry>,
      THREE.SphereGeometry
    > & { args?: [number, number, number] };
    cylinderGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.CylinderGeometry>,
      THREE.CylinderGeometry
    > & { args?: [number, number, number] };
    coneGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.ConeGeometry>,
      THREE.ConeGeometry
    > & { args?: [number, number, number] };
    torusGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.TorusGeometry>,
      THREE.TorusGeometry
    > & { args?: [number, number, number, number] };
    torusKnotGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.TorusKnotGeometry>,
      THREE.TorusKnotGeometry
    > & { args?: [number, number, number, number] };
    octahedronGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.OctahedronGeometry>,
      THREE.OctahedronGeometry
    > & { args?: [number, number] };
    dodecahedronGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.DodecahedronGeometry>,
      THREE.DodecahedronGeometry
    > & { args?: [number, number] };
    icosahedronGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.IcosahedronGeometry>,
      THREE.IcosahedronGeometry
    > & { args?: [number, number] };
    planeGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.PlaneGeometry>,
      THREE.PlaneGeometry
    > & { args?: [number, number] };
    circleGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.CircleGeometry>,
      THREE.CircleGeometry
    > & { args?: [number, number] };
    bufferGeometry: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.BufferGeometry>,
      THREE.BufferGeometry
    >;
    meshStandardMaterial: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.MeshStandardMaterial>,
      THREE.MeshStandardMaterial
    > & {
      color?: string | number;
      metalness?: number;
      roughness?: number;
      opacity?: number;
      transparent?: boolean;
    };
    meshBasicMaterial: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.MeshBasicMaterial>,
      THREE.MeshBasicMaterial
    >;
    meshPhongMaterial: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.MeshPhongMaterial>,
      THREE.MeshPhongMaterial
    >;
    meshLambertMaterial: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.MeshLambertMaterial>,
      THREE.MeshLambertMaterial
    >;
    points: React.DetailedHTMLProps<React.HTMLAttributes<THREE.Points>, THREE.Points> & {
      position?: [number, number, number];
      rotation?: [number, number, number];
    };
    pointsMaterial: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.PointsMaterial>,
      THREE.PointsMaterial
    > & {
      size?: number;
      color?: string | number;
      vertexColors?: boolean;
      transparent?: boolean;
      opacity?: number;
    };
    bufferAttribute: React.DetailedHTMLProps<
      React.HTMLAttributes<THREE.BufferAttribute>,
      THREE.BufferAttribute
    > & {
      attach?: string;
      count?: number;
      array?: ArrayLike<number>;
      itemSize?: number;
    };
    group: React.DetailedHTMLProps<React.HTMLAttributes<THREE.Group>, THREE.Group>;
  }
}

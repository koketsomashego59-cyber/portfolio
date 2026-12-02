/**
 * hero3d.js — Realistic 3D Earth Planet Hero
 * Ported from the 3D_hero Next.js project.
 * Uses Three.js (r128 CDN) + GSAP + ScrollTrigger for an
 * interactive spinning Earth with day/night shading, atmosphere,
 * cloud layer, and a scroll-driven zoom-in animation.
 */

(function () {
  'use strict';

  /* ─── Wait for Three.js + GSAP to load ─────────────────────────────── */
  if (typeof THREE === 'undefined' || typeof gsap === 'undefined') {
    setTimeout(arguments.callee, 100);
    return;
  }

  /* ─── GLSL Shaders (inlined — no bundler available) ─────────────────── */

  const earthVertexShader = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vec4 modelPosition = modelMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * viewMatrix * modelPosition;

      vec3 modelNormal = (modelMatrix * vec4(normal, 0.0)).xyz;

      vUv = uv;
      vNormal = modelNormal;
      vPosition = modelPosition.xyz;
    }
  `;

  const earthFragmentShader = /* glsl */ `
    uniform sampler2D uDayTexture;
    uniform sampler2D uNightTexture;
    uniform sampler2D uSpecularCloudsTexture;
    uniform vec3 uSunDirection;
    uniform vec3 uAtmosphereDayColor;
    uniform vec3 uAtmosphereTwilightColor;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vec3 viewDirection = normalize(vPosition - cameraPosition);
      vec3 normal = normalize(vNormal);
      vec3 color = vec3(0.0);

      vec3 dayColor   = texture2D(uDayTexture,   vUv).rgb * 2.0;
      vec3 nightColor = texture2D(uNightTexture, vUv).rgb;
      vec2 specularCloudsColor = texture2D(uSpecularCloudsTexture, vUv).rg;

      float sunOrientation = dot(uSunDirection, normal);

      float dayMix = smoothstep(-0.25, 0.5, sunOrientation);
      color += mix(nightColor, dayColor, dayMix);

      float cloudMix = smoothstep(0.5, 1.0, specularCloudsColor.g * 1.1);
      cloudMix *= dayMix;
      color = mix(color, vec3(1.0), cloudMix);

      float fresnel = dot(viewDirection, normal) + 1.1;
      fresnel = pow(fresnel, 2.0);

      float atmosphereDayMix = smoothstep(-0.5, 1.0, sunOrientation);
      vec3 atmosphereColors = mix(uAtmosphereDayColor, uAtmosphereTwilightColor, atmosphereDayMix);
      color = mix(color, atmosphereColors, fresnel * atmosphereDayMix);

      vec3 reflection = reflect(-uSunDirection, normal);
      float specular = -dot(reflection, viewDirection);
      specular = max(specular, 0.0);
      specular = pow(specular, 10.0);
      specular *= specularCloudsColor.r * 0.7;

      vec3 specularColor = mix(vec3(1.0), atmosphereColors, fresnel);
      color += specular * specularColor;

      gl_FragColor = vec4(color, 1.0);
    }
  `;

  const atmosphereVertexShader = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vec4 modelPosition = modelMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * viewMatrix * modelPosition;

      vec3 modelNormal = (modelMatrix * vec4(normal, 0.0)).xyz;

      vNormal   = modelNormal;
      vPosition = modelPosition.xyz;
    }
  `;

  const atmosphereFragmentShader = /* glsl */ `
    uniform vec3  uSunDirection;
    uniform vec3  uAtmosphereDayColor;
    uniform vec3  uAtmosphereTwilightColor;
    uniform float uOpacity;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    void main() {
      vec3 viewDirection = normalize(vPosition - cameraPosition);
      vec3 normal = normalize(vNormal);
      vec3 color  = vec3(0.0);

      float sunOrientation = dot(uSunDirection, normal);

      float atmosphereDayMix = smoothstep(-0.5, 1.0, sunOrientation);
      vec3 atmosphereColor = mix(uAtmosphereTwilightColor, uAtmosphereDayColor, atmosphereDayMix);
      color = mix(color, atmosphereColor, atmosphereDayMix);
      color += atmosphereColor;

      float edgeAlpha = dot(viewDirection, normal);
      edgeAlpha = smoothstep(0.0, 1.3, edgeAlpha);

      float dayAlpha = smoothstep(-0.5, 0.0, sunOrientation);

      float alpha = edgeAlpha * dayAlpha * uOpacity;

      gl_FragColor = vec4(color, alpha);
    }
  `;

  /* ─── Canvas Setup ──────────────────────────────────────────────────── */
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const size = {
    width:       window.innerWidth,
    height:      window.innerHeight,
    pixelRatio:  Math.min(window.devicePixelRatio, 2),
  };

  /* ─── Camera Distance Calculation ────────────────────────────────────── */
  function getCameraZ(w, h) {
    const aspect = w / h;
    const halfFovRad = (15 * Math.PI) / 360; // 7.5 deg in radians
    const tanHalfFov = Math.tan(halfFovRad);

    // Planet radius = 2, with atmosphere = ~2.26, total bounding diameter ~4.6
    const planetDiameter = 4.6;

    if (w <= 640) {
      // Mobile: size planet to occupy ~70% of screen width
      return planetDiameter / (2 * tanHalfFov * aspect * 0.70);
    }

    // Desktop/tablet: center the globe comfortably between left & right cards
    // Cards + padding take ~38% of total width.
    // Earth diameter takes ~38% of viewport width and ~64% of viewport height.
    const zForWidth = planetDiameter / (2 * tanHalfFov * aspect * 0.38);
    const zForHeight = planetDiameter / (2 * tanHalfFov * 0.64);

    return Math.max(zForWidth, zForHeight);
  }

  /* ─── Scene & Camera ─────────────────────────────────────────────────── */
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(15, size.width / size.height, 0.1, 10000);
  camera.position.set(0, 0, getCameraZ(size.width, size.height));
  scene.add(camera);

  /* ─── Renderer ───────────────────────────────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(size.width, size.height);
  renderer.setPixelRatio(size.pixelRatio);
  renderer.setClearColor(0x000000, 0);

  /* ─── Textures ───────────────────────────────────────────────────────── */
  const TL = new THREE.TextureLoader();

  // Detect path relative to the HTML file
  const texturePath = 'assets/earth/';

  const dayTexture            = TL.load(texturePath + 'day.jpg');
  const nightTexture          = TL.load(texturePath + 'night.jpg');
  const specularCloudsTexture = TL.load(texturePath + 'specularClouds.jpg');

  /* ─── Geometry ───────────────────────────────────────────────────────── */
  const earthGeometry      = new THREE.SphereGeometry(2, 64, 64);
  const atmosphereGeometry = new THREE.SphereGeometry(2, 64, 64);

  const atmosphereDayColor      = new THREE.Color('#4a96e8');
  const atmosphereTwilightColor = new THREE.Color('#1950E5');

  /* ─── Earth Material (custom shader) ────────────────────────────────── */
  const earthMaterial = new THREE.ShaderMaterial({
    vertexShader:   earthVertexShader,
    fragmentShader: earthFragmentShader,
    uniforms: {
      uDayTexture:             { value: dayTexture },
      uNightTexture:           { value: nightTexture },
      uSpecularCloudsTexture:  { value: specularCloudsTexture },
      uSunDirection:           { value: new THREE.Vector3(-1, 0, 0) },
      uAtmosphereDayColor:     { value: atmosphereDayColor },
      uAtmosphereTwilightColor:{ value: atmosphereTwilightColor },
    },
    transparent: true,
  });

  /* ─── Atmosphere Material (custom shader) ───────────────────────────── */
  const atmosphereMaterial = new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    vertexShader:   atmosphereVertexShader,
    fragmentShader: atmosphereFragmentShader,
    uniforms: {
      uOpacity:                { value: 1 },
      uSunDirection:           { value: new THREE.Vector3(-1, 0, 0) },
      uAtmosphereDayColor:     { value: atmosphereDayColor },
      uAtmosphereTwilightColor:{ value: atmosphereTwilightColor },
    },
    depthWrite: false,
  });

  /* ─── Meshes ─────────────────────────────────────────────────────────── */
  const earth      = new THREE.Mesh(earthGeometry, earthMaterial);
  const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
  atmosphere.scale.set(1.13, 1.13, 1.13);

  const earthGroup = new THREE.Group();
  earthGroup.add(earth, atmosphere);

  /* ─── Sun Direction ──────────────────────────────────────────────────── */
  const sunSpherical = new THREE.Spherical(1, Math.PI * 0.48, -1.8);
  const sunDirection = new THREE.Vector3();
  sunDirection.setFromSpherical(sunSpherical);

  earthMaterial.uniforms.uSunDirection.value.copy(sunDirection);
  atmosphereMaterial.uniforms.uSunDirection.value.copy(sunDirection);

  scene.add(earthGroup);

  /* ─── No scroll animation on the home page (single viewport) ──────── */

  /* ─── Animation Loop ─────────────────────────────────────────────────── */
  gsap.ticker.add((time) => {
    earth.rotation.y = time * 0.2;
    renderer.render(scene, camera);
  });

  gsap.ticker.lagSmoothing(0);

  /* ─── Resize Handler ─────────────────────────────────────────────────── */
  window.addEventListener('resize', () => {
    size.width      = window.innerWidth;
    size.height     = window.innerHeight;
    size.pixelRatio = Math.min(window.devicePixelRatio, 2);

    camera.aspect = size.width / size.height;
    camera.position.z = getCameraZ(size.width, size.height);
    camera.updateProjectionMatrix();

    renderer.setSize(size.width, size.height);
    renderer.setPixelRatio(size.pixelRatio);
  });

})();

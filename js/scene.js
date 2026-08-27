import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js";

const container = document.querySelector("[data-hero-visual]");
if (container) {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    renderer = null;
  }

  if (!renderer) {
    container.classList.add("no-webgl");
  } else {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    // Faceted crystal — echoes the brand's angular monogram
    const geometry = new THREE.IcosahedronGeometry(2, 0);
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#6a0dad"),
      metalness: 0.35,
      roughness: 0.2,
      clearcoat: 0.6,
      clearcoatRoughness: 0.3,
      emissive: new THREE.Color("#3b0764"),
      emissiveIntensity: 0.35,
      flatShading: true,
    });
    const crystal = new THREE.Mesh(geometry, material);
    scene.add(crystal);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry),
      new THREE.LineBasicMaterial({ color: 0xd9c7f5, transparent: true, opacity: 0.35 })
    );
    crystal.add(edges);

    // Slow orbiting ring of nodes — a quiet secondary read on the same object, not a competing motion
    const ringGroup = new THREE.Group();
    const nodeGeo = new THREE.SphereGeometry(0.05, 12, 12);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
    const nodeCount = 6;
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(Math.cos(angle) * 3.1, Math.sin(angle) * 3.1 * 0.4, Math.sin(angle) * 1.1);
      ringGroup.add(node);
    }
    ringGroup.rotation.x = 0.5;
    scene.add(ringGroup);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xa855f7, 6, 20);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    const ambient = new THREE.AmbientLight(0x3b0764, 0.6);
    scene.add(ambient);

    const clock = new THREE.Clock();
    const pointer = { x: 0, y: 0 };
    const targetTilt = { x: 0, y: 0 };

    const resize = () => {
      const { clientWidth, clientHeight } = container;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth, clientHeight);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    window.addEventListener("pointermove", (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    });

    let rafId;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      crystal.rotation.y += delta * 0.22;
      crystal.rotation.x += delta * 0.06;
      ringGroup.rotation.z += delta * 0.12;

      targetTilt.x += (pointer.y * 0.25 - targetTilt.x) * 0.04;
      targetTilt.y += (pointer.x * 0.35 - targetTilt.y) * 0.04;
      crystal.rotation.x += targetTilt.x * delta;
      crystal.rotation.y += targetTilt.y * delta;

      renderer.render(scene, camera);
    };

    const stopOnHidden = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (!prefersReducedMotion) {
        animate();
      }
    };
    document.addEventListener("visibilitychange", stopOnHidden);

    if (prefersReducedMotion) {
      // Single settled frame instead of continuous ambient rotation.
      crystal.rotation.set(0.3, 0.6, 0);
      renderer.render(scene, camera);
    } else {
      animate();
    }
  }
}

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Compass,
  Move,
  Eye,
  X,
  ArrowUpRight,
  Sparkles,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { GALLERY_ARTWORKS, GalleryArtwork } from '../data/artworks';

interface OculusGalleryProps {
  onBackToLookbook: () => void;
}

const WAYPOINT_CAMERAS: Record<string, { pos: [number, number, number]; look: [number, number, number] }> = {
  'atrium-overview': { pos: [0, 3.1, 28], look: [0, 4.6, -18] },
  'statue-bearbrick': { pos: [0, 3.9, -4.5], look: [0, 4.8, -18] },
  'wall-eclipse': { pos: [-6.5, 2.9, 12], look: [-13.2, 3.1, 12] },
  'wall-monolith': { pos: [6.5, 2.9, 12], look: [13.2, 3.1, 12] },
  'sculpture-corona': { pos: [-3.2, 2.5, 9.2], look: [-6.8, 2.1, 4] },
  'sculpture-absence': { pos: [3.2, 2.5, 9.2], look: [6.8, 2.1, 4] },
  'wall-absence': { pos: [-6.5, 2.9, -10], look: [-13.2, 3.1, -10] },
};

/** Generate polished white Carrara marble floor texture */
function createMarbleFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8f6f1';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(176, 168, 156, 0.22)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    const startY = Math.random() * 512;
    ctx.moveTo(0, startY);
    ctx.bezierCurveTo(
      170,
      startY + (Math.random() - 0.5) * 90,
      340,
      startY + (Math.random() - 0.5) * 90,
      512,
      startY + (Math.random() - 0.5) * 60
    );
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(195, 190, 182, 0.42)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 255, 255);
  ctx.strokeRect(256.5, 0.5, 255, 255);
  ctx.strokeRect(0.5, 256.5, 255, 255);
  ctx.strokeRect(256.5, 256.5, 255, 255);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 26);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generate warm golden-hour gradient sky dome texture */
function createGoldenSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#f3c37a');
  grad.addColorStop(0.32, '#f9d89c');
  grad.addColorStop(0.52, '#ffe8b8');
  grad.addColorStop(0.65, '#f2c179');
  grad.addColorStop(1.0, '#2a241f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const OculusGallery: React.FC<OculusGalleryProps> = ({ onBackToLookbook }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Default to true interactive Free Roam so visitors can immediately walk freely
  const [freeRoam, setFreeRoam] = useState(true);
  const [activeArtwork, setActiveArtwork] = useState<GalleryArtwork | null>(null);
  const [activeWaypointId, setActiveWaypointId] = useState<string>('atrium-overview');
  const [hoveredTitle, setHoveredTitle] = useState<string | null>(null);

  const navRef = useRef({
    targetPos: new THREE.Vector3(0, 3.1, 28),
    targetLook: new THREE.Vector3(0, 4.6, -18),
    transitioning: false,
    yaw: 0,
    pitch: 0.03,
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    keys: new Set<string>(),
  });

  const holdMoveKey = (key: string, pressed: boolean) => {
    if (pressed) {
      navRef.current.keys.add(key);
      navRef.current.transitioning = false;
    } else {
      navRef.current.keys.delete(key);
    }
  };

  const focusArtwork = (art: GalleryArtwork, openPlacard = true) => {
    setActiveWaypointId(art.id);
    if (!freeRoam) {
      setFreeRoam(true);
    }
    const cam = WAYPOINT_CAMERAS[art.id] ?? WAYPOINT_CAMERAS['atrium-overview'];
    navRef.current.targetPos.set(...cam.pos);
    navRef.current.targetLook.set(...cam.look);
    navRef.current.transitioning = true;

    if (openPlacard && art.id !== 'atrium-overview') {
      setActiveArtwork(art);
    } else if (!openPlacard) {
      setActiveArtwork(null);
    }
  };

  // True 360° Free-Roam Golden Hour Oculus Engine (with exact helical marble Bearbrick STL + real SŌL PNGs)
  useEffect(() => {
    if (!freeRoam) return;
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f7d8a8');
    scene.fog = new THREE.Fog('#f5cfa0', 55, 175);

    const camera = new THREE.PerspectiveCamera(
      56,
      container.clientWidth / container.clientHeight,
      0.1,
      260
    );
    camera.position.copy(navRef.current.targetPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    // Environment & Warm Golden-Hour Lighting
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // Luminous Golden-Hour Sky Dome
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(200, 32, 24),
      new THREE.MeshBasicMaterial({ map: createGoldenSkyTexture(), side: THREE.BackSide })
    );
    scene.add(skyDome);

    scene.add(new THREE.HemisphereLight('#fff2d6', '#8a7358', 1.55));
    const sun = new THREE.DirectionalLight('#ffd28e', 2.1);
    sun.position.set(34, 18, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const d = 38;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fill = new THREE.DirectionalLight('#fff6e5', 0.55);
    fill.position.set(-22, 16, -24);
    scene.add(fill);

    // Materials
    const whiteSteel = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.26, metalness: 0.1 });
    const galleryWall = new THREE.MeshStandardMaterial({ color: '#fafaf8', roughness: 0.7 });
    const marbleStone = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.28, metalness: 0.06 });
    const obsidian = new THREE.MeshStandardMaterial({ color: '#121212', roughness: 0.2, metalness: 0.58 });
    const blackSandMat = new THREE.MeshStandardMaterial({ color: '#2b2826', roughness: 0.78, metalness: 0.12 });

    // 1. Exterior Golden-Hour Volcanic Black Sand Desert Dunes
    const desertGeo = new THREE.PlaneGeometry(320, 320, 72, 72);
    desertGeo.rotateX(-Math.PI / 2);
    const posAttr = desertGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const outsideX = Math.max(0, Math.abs(x) - 18);
      const outsideZ = Math.max(0, Math.abs(z) - 42);
      const edge = Math.max(outsideX, outsideZ);
      if (edge > 0) {
        const dune =
          Math.sin(x * 0.055 + z * 0.03) * 3.8 +
          Math.cos(z * 0.045 - x * 0.025) * 2.6 +
          Math.sin(x * 0.14) * 0.9;
        const ramp = Math.min(1, edge / 18);
        posAttr.setY(i, -0.35 + ramp * (2.6 + dune));
      } else {
        posAttr.setY(i, -0.35);
      }
    }
    desertGeo.computeVertexNormals();
    const desert = new THREE.Mesh(desertGeo, blackSandMat);
    desert.receiveShadow = true;
    scene.add(desert);

    // 2. Interior Polished Carrara Marble Concourse Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 84),
      new THREE.MeshStandardMaterial({
        map: createMarbleFloorTexture(),
        roughness: 0.18,
        metalness: 0.1,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // 3. Westfield WTC Oculus Ribbed White Cathedral Vault
    const ribCount = 28;
    const hallHalf = 38;
    for (let i = 0; i < ribCount; i++) {
      const t = i / (ribCount - 1);
      const z = -hallHalf + t * hallHalf * 2;
      const eFactor = Math.sqrt(Math.max(0.2, 1 - Math.pow((t - 0.5) * 1.8, 2)));
      const span = 16.5 * eFactor;
      const apex = 20.0 * (0.7 + 0.3 * eFactor);

      [-1, 1].forEach((side) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * span, 0, z),
          new THREE.Vector3(side * (span * 1.03), apex * 0.38, z),
          new THREE.Vector3(side * (span * 0.68), apex * 0.78, z),
          new THREE.Vector3(side * 1.5, apex, z),
        ]);
        const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.28, 8, false), whiteSteel);
        rib.castShadow = true;
        scene.add(rib);
      });
    }

    [-1.5, 1.5].forEach((x) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, hallHalf * 2), whiteSteel);
      beam.position.set(x, 19.9, 0);
      scene.add(beam);
    });

    // Clickable Artwork Registry
    const interactiveObjects: THREE.Object3D[] = [];
    const registerInteractive = (obj: THREE.Object3D, artworkId: string, title: string) => {
      obj.traverse((child) => {
        child.userData.artworkId = artworkId;
        child.userData.artworkTitle = title;
      });
      interactiveObjects.push(obj);
    };

    // 4. Side Gallery Walls Mounted with User's Real SŌL Studio PNGs
    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('');

    const addWall = (artworkId: string, title: string, url: string, x: number, z: number, rotY: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      const w = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.8, 0.4), galleryWall);
      w.position.y = 2.9;
      w.castShadow = true;
      w.receiveShadow = true;
      g.add(w);

      const fr = new THREE.Mesh(new THREE.BoxGeometry(3.6, 4.5, 0.14), obsidian);
      fr.position.set(0, 3.1, 0.24);
      fr.castShadow = true;
      g.add(fr);

      const back = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 4.3),
        new THREE.MeshStandardMaterial({ color: '#ffffff' })
      );
      back.position.set(0, 3.1, 0.32);
      g.add(back);

      const tex = textureLoader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 4.3),
        new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.45 })
      );
      art.position.set(0, 3.1, 0.33);
      g.add(art);

      scene.add(g);
      registerInteractive(g, artworkId, title);
    };

    addWall('wall-eclipse', 'SŌL Archive Study — BR01', './art/bkaf_br01.png', -13.2, 12, Math.PI / 2);
    addWall('wall-monolith', 'SŌL Archive Study — CA01', './art/bkaf_ca01.png', 13.2, 12, -Math.PI / 2);
    addWall('wall-absence', 'SŌL Archive Study — CN01', './art/bkaf_cn01.png', -13.2, -10, Math.PI / 2);
    addWall('atrium-overview', 'SŌL Archive Study — N01', './art/bkaf_n01.png', 13.2, -10, -Math.PI / 2);

    // 5. Flanking Obsidian Plinth Sculptures
    const coronaGroup = new THREE.Group();
    coronaGroup.position.set(-6.8, 0, 4);
    const pedL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.2), whiteSteel);
    pedL.position.y = 0.5;
    pedL.castShadow = true;
    pedL.receiveShadow = true;
    coronaGroup.add(pedL);
    const torusObj = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.14, 16, 48), obsidian);
    torusObj.position.y = 2.15;
    torusObj.castShadow = true;
    coronaGroup.add(torusObj);
    scene.add(coronaGroup);
    registerInteractive(coronaGroup, 'sculpture-corona', 'Obsidian Corona Ring');

    const absenceGroup = new THREE.Group();
    absenceGroup.position.set(6.8, 0, 4);
    const pedR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.2), whiteSteel);
    pedR.position.y = 0.5;
    pedR.castShadow = true;
    pedR.receiveShadow = true;
    absenceGroup.add(pedR);
    const knotObj = new THREE.Mesh(new THREE.TorusKnotGeometry(0.68, 0.15, 96, 18, 2, 3), obsidian);
    knotObj.position.y = 2.15;
    knotObj.castShadow = true;
    absenceGroup.add(knotObj);
    scene.add(absenceGroup);
    registerInteractive(absenceGroup, 'sculpture-absence', 'Absence Ribbon Torus');

    // 6. USER'S EXACT HELICAL ETCHED BEARBRICK STATUE IN WHITE CARRARA MARBLE STONE
    const bearbrickGroup = new THREE.Group();
    bearbrickGroup.position.set(0, 0, -18);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.1, 4.6), whiteSteel);
    plinth.position.y = 0.55;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    bearbrickGroup.add(plinth);
    scene.add(bearbrickGroup);

    let disposed = false;
    const stlLoader = new STLLoader();
    stlLoader.load('./models/sol_bearbrick_etched.stl', (geometry) => {
      if (disposed) return;
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      const box = geometry.boundingBox!;
      const size = new THREE.Vector3();
      box.getSize(size);

      const mesh = new THREE.Mesh(geometry, marbleStone);
      if (size.z > size.y) {
        mesh.rotation.x = -Math.PI / 2;
      }
      mesh.updateMatrixWorld(true);
      const worldBox = new THREE.Box3().setFromObject(mesh);
      const worldSize = new THREE.Vector3();
      const worldCenter = new THREE.Vector3();
      worldBox.getSize(worldSize);
      worldBox.getCenter(worldCenter);

      const scale = 7.8 / Math.max(worldSize.y, 0.001);
      mesh.scale.setScalar(scale);
      mesh.position.set(
        -worldCenter.x * scale,
        1.1 - worldBox.min.y * scale,
        -worldCenter.z * scale
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      bearbrickGroup.add(mesh);
      registerInteractive(bearbrickGroup, 'statue-bearbrick', 'Etched 3D Minimal Bearbrick (Carrara Marble)');
    });

    // Pointer Look, Click Inspection & Keyboard Movement
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      navRef.current.isDragging = true;
      navRef.current.lastMouseX = e.clientX;
      navRef.current.lastMouseY = e.clientY;
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (navRef.current.isDragging) {
        const dx = e.clientX - navRef.current.lastMouseX;
        const dy = e.clientY - navRef.current.lastMouseY;
        navRef.current.lastMouseX = e.clientX;
        navRef.current.lastMouseY = e.clientY;

        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          navRef.current.transitioning = false;
          navRef.current.yaw -= dx * 0.0042;
          navRef.current.pitch = Math.max(-0.65, Math.min(0.75, navRef.current.pitch - dy * 0.0036));
        }
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveObjects, true);
      if (hits.length > 0 && hits[0].object.userData.artworkTitle) {
        setHoveredTitle(hits[0].object.userData.artworkTitle as string);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredTitle(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      navRef.current.isDragging = false;
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveObjects, true);
        if (hits.length > 0 && hits[0].object.userData.artworkId) {
          const art = GALLERY_ARTWORKS.find((a) => a.id === hits[0].object.userData.artworkId);
          if (art) focusArtwork(art, true);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      navRef.current.transitioning = false;
      const forward = new THREE.Vector3(-Math.sin(navRef.current.yaw), 0, -Math.cos(navRef.current.yaw));
      camera.position.addScaledVector(forward, -e.deltaY * 0.018);
      camera.position.x = Math.max(-11.5, Math.min(11.5, camera.position.x));
      camera.position.z = Math.max(-28, Math.min(34, camera.position.z));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        navRef.current.keys.add(k);
        navRef.current.transitioning = false;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      navRef.current.keys.delete(e.key.toLowerCase());
    };

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const lookCurrent = new THREE.Vector3(0, 4.6, -18);
    let animId = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      torusObj.rotation.y = elapsed * 0.35;
      knotObj.rotation.y = -elapsed * 0.35;

      const nav = navRef.current;
      if (nav.transitioning) {
        camera.position.lerp(nav.targetPos, 0.07);
        lookCurrent.lerp(nav.targetLook, 0.08);
        camera.lookAt(lookCurrent);
        const dir = new THREE.Vector3();
        camera.getWorldDirection(dir);
        nav.yaw = Math.atan2(-dir.x, -dir.z);
        nav.pitch = Math.asin(Math.max(-0.99, Math.min(0.99, dir.y)));
        if (camera.position.distanceTo(nav.targetPos) < 0.08) {
          nav.transitioning = false;
        }
      } else {
        const speed = 9.0 * dt;
        const forward = new THREE.Vector3(-Math.sin(nav.yaw), 0, -Math.cos(nav.yaw));
        const right = new THREE.Vector3(Math.cos(nav.yaw), 0, -Math.sin(nav.yaw));

        if (nav.keys.has('w') || nav.keys.has('arrowup')) camera.position.addScaledVector(forward, speed);
        if (nav.keys.has('s') || nav.keys.has('arrowdown')) camera.position.addScaledVector(forward, -speed);
        if (nav.keys.has('d') || nav.keys.has('arrowright')) camera.position.addScaledVector(right, speed);
        if (nav.keys.has('a') || nav.keys.has('arrowleft')) camera.position.addScaledVector(right, -speed);

        camera.position.x = Math.max(-11.5, Math.min(11.5, camera.position.x));
        camera.position.z = Math.max(-28, Math.min(34, camera.position.z));
        camera.position.y = 2.9;

        const euler = new THREE.Euler(nav.pitch, nav.yaw, 0, 'YXZ');
        camera.quaternion.setFromEuler(euler);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [freeRoam]);

  return (
    <section className="sol-oculus-shell" aria-label="SŌL Oculus Interactive Art Gallery">
      {freeRoam ? (
        /* True 360° Interactive Free-Roam Golden Hour Pavilion */
        <div ref={mountRef} className="sol-oculus-canvas" />
      ) : (
        /* PixRenderer Cinematic Golden-Hour Auto Tour */
        <video
          ref={videoRef}
          src="./gallery/oculus-photoreal.mp4"
          autoPlay
          loop
          muted
          playsInline
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      )}

      {/* Top HUD: FREE ROAM & AUTO TOUR */}
      <div className="sol-oculus-hud-top">
        <div className="sol-oculus-hud-panel" style={{ gap: '8px' }}>
          <button
            id="free-roam-btn"
            onClick={() => setFreeRoam(true)}
            style={{
              padding: '7px 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.16em',
              border: '1px solid var(--ink-primary)',
              background: freeRoam ? 'var(--ink-primary)' : 'var(--bg-pure)',
              color: freeRoam ? 'var(--bg-pure)' : 'var(--ink-primary)',
            }}
          >
            <Compass size={12} />
            FREE ROAM
          </button>

          <button
            id="toggle-walkthrough-btn"
            onClick={() => {
              setFreeRoam(false);
              setActiveArtwork(null);
            }}
            style={{
              padding: '7px 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.16em',
              border: '1px solid var(--hairline-strong)',
              background: !freeRoam ? 'var(--ink-primary)' : 'var(--bg-pure)',
              color: !freeRoam ? 'var(--bg-pure)' : 'var(--ink-secondary)',
            }}
          >
            <Play size={11} />
            AUTO TOUR
          </button>
        </div>

        <div className="sol-oculus-hud-panel">
          <Move size={13} />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.14em',
              color: 'var(--ink-secondary)',
            }}
          >
            {freeRoam
              ? 'WASD / SCROLL TO WALK · DRAG TO LOOK 360° · CLICK ART TO INSPECT'
              : 'CINEMATIC GOLDEN HOUR RENDER · CLICK FREE ROAM TO WALK'}
          </span>
        </div>
      </div>

      {/* On-Screen Walk Pad (for mouse-only / touch visitors in Free Roam) */}
      {freeRoam && (
        <div
          style={{
            position: 'absolute',
            bottom: 84,
            left: 24,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 34px)',
            gridTemplateRows: 'repeat(2, 34px)',
            gap: '4px',
            zIndex: 20,
          }}
          aria-label="Walk controls"
        >
          <div />
          <button
            aria-label="Walk forward"
            onPointerDown={() => holdMoveKey('w', true)}
            onPointerUp={() => holdMoveKey('w', false)}
            onPointerLeave={() => holdMoveKey('w', false)}
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid var(--hairline-strong)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronUp size={15} />
          </button>
          <div />
          <button
            aria-label="Walk left"
            onPointerDown={() => holdMoveKey('a', true)}
            onPointerUp={() => holdMoveKey('a', false)}
            onPointerLeave={() => holdMoveKey('a', false)}
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid var(--hairline-strong)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronLeft size={15} />
          </button>
          <button
            aria-label="Walk backward"
            onPointerDown={() => holdMoveKey('s', true)}
            onPointerUp={() => holdMoveKey('s', false)}
            onPointerLeave={() => holdMoveKey('s', false)}
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid var(--hairline-strong)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronDown size={15} />
          </button>
          <button
            aria-label="Walk right"
            onPointerDown={() => holdMoveKey('d', true)}
            onPointerUp={() => holdMoveKey('d', false)}
            onPointerLeave={() => holdMoveKey('d', false)}
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid var(--hairline-strong)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      )}

      {/* Hover Tooltip when pointing at an artwork in Free Roam */}
      <AnimatePresence>
        {freeRoam && hoveredTitle && !activeArtwork && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              top: 84,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(10,10,10,0.9)',
              color: '#ffffff',
              padding: '8px 16px',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              pointerEvents: 'none',
            }}
          >
            <Eye size={11} style={{ display: 'inline', marginRight: 8, verticalAlign: '-1px' }} />
            CLICK TO INSPECT: {hoveredTitle}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Museum Artwork Inspection Placard */}
      <AnimatePresence>
        {activeArtwork && (
          <motion.aside
            className="sol-artwork-placard"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="sol-eyebrow">
                {activeArtwork.code} · {activeArtwork.type}
              </span>
              <button
                onClick={() => setActiveArtwork(null)}
                aria-label="Close artwork placard"
                style={{
                  width: 28,
                  height: 28,
                  border: '1px solid var(--hairline-strong)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={14} />
              </button>
            </div>

            {activeArtwork.image && (
              <div
                style={{
                  marginTop: '12px',
                  aspectRatio: '16 / 10',
                  overflow: 'hidden',
                  border: '1px solid var(--hairline)',
                  background: 'var(--bg-surface)',
                }}
              >
                <img
                  src={activeArtwork.image}
                  alt={activeArtwork.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            )}

            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '26px',
                fontWeight: 400,
                marginTop: '14px',
                lineHeight: 1.1,
              }}
            >
              {activeArtwork.title}
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--ink-muted)',
                marginTop: '6px',
                letterSpacing: '0.12em',
              }}
            >
              {activeArtwork.medium}
            </p>

            <p
              style={{
                fontSize: '12px',
                lineHeight: 1.6,
                color: 'var(--ink-secondary)',
                marginTop: '10px',
              }}
            >
              {activeArtwork.description}
            </p>

            <div
              style={{
                marginTop: '12px',
                paddingTop: '10px',
                borderTop: '1px solid var(--hairline)',
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--ink-secondary)',
              }}
            >
              <span>{activeArtwork.dimensions}</span>
              <span>{activeArtwork.edition}</span>
            </div>

            {activeArtwork.price && (
              <a
                href="https://shop.collectsol.com"
                target="_blank"
                rel="noreferrer"
                className="sol-btn-primary"
                style={{ marginTop: '14px', padding: '11px 16px' }}
              >
                ACQUIRE WORK — ${activeArtwork.price.toLocaleString()} USD
                <ArrowUpRight size={14} />
              </a>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Waypoint Bar */}
      <div className="sol-oculus-hud-bottom">
        <div className="sol-waypoint-bar" role="navigation" aria-label="Gallery waypoints">
          {GALLERY_ARTWORKS.map((art) => (
            <button
              key={art.id}
              id={`waypoint-${art.id}`}
              className={`sol-waypoint-chip ${activeWaypointId === art.id ? 'active' : ''}`}
              onClick={() => focusArtwork(art, art.id !== 'atrium-overview')}
            >
              {art.code}
            </button>
          ))}
        </div>

        <div className="sol-oculus-hud-panel">
          <Sparkles size={13} />
          <button
            onClick={onBackToLookbook}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.16em',
            }}
          >
            RETURN TO APPAREL LOOKBOOK →
          </button>
        </div>
      </div>
    </section>
  );
};

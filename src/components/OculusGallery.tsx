import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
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

export const OculusGallery: React.FC<OculusGalleryProps> = ({ onBackToLookbook }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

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

  // Photorealistic 360° Free-Roam Golden Hour Oculus Pavilion
  useEffect(() => {
    if (!freeRoam) return;
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#efd3a6');
    scene.fog = new THREE.FogExp2('#e8cfa8', 0.0045);

    const camera = new THREE.PerspectiveCamera(
      56,
      container.clientWidth / container.clientHeight,
      0.1,
      320
    );
    camera.position.copy(navRef.current.targetPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('');

    // 1. Seamless 4K 360° Golden-Hour Black Sand Desert Panorama + Equirectangular PBR Environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envTex = textureLoader.load('./gallery/golden-desert-360.jpg', (tex) => {
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const envRT = pmrem.fromEquirectangular(tex);
      scene.environment = envRT.texture;
      scene.background = tex;
    });

    // Warm Golden-Hour Architectural Lighting
    scene.add(new THREE.HemisphereLight('#fff4de', '#6d5b49', 1.45));
    const sun = new THREE.DirectionalLight('#ffd596', 2.25);
    sun.position.set(36, 22, 16);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const d = 40;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
    scene.add(sun);

    const rimLight = new THREE.DirectionalLight('#ffe4ba', 0.85);
    rimLight.position.set(-24, 18, -28);
    scene.add(rimLight);

    // Subtle 3D Volcanic Black Sand Dunes right outside the Oculus glass for parallax
    const desertGeo = new THREE.PlaneGeometry(300, 300, 64, 64);
    desertGeo.rotateX(-Math.PI / 2);
    const dPos = desertGeo.attributes.position;
    for (let i = 0; i < dPos.count; i++) {
      const x = dPos.getX(i);
      const z = dPos.getZ(i);
      const outX = Math.max(0, Math.abs(x) - 18);
      const outZ = Math.max(0, Math.abs(z) - 43);
      const edge = Math.max(outX, outZ);
      if (edge > 0) {
        const dune =
          Math.sin(x * 0.05 + z * 0.03) * 3.2 +
          Math.cos(z * 0.045 - x * 0.025) * 2.2;
        const ramp = Math.min(1, edge / 20);
        dPos.setY(i, -0.45 + ramp * (1.8 + dune));
      } else {
        dPos.setY(i, -0.45);
      }
    }
    desertGeo.computeVertexNormals();
    const exteriorDunes = new THREE.Mesh(
      desertGeo,
      new THREE.MeshStandardMaterial({
        color: '#25211e',
        roughness: 0.82,
        metalness: 0.08,
      })
    );
    exteriorDunes.receiveShadow = true;
    scene.add(exteriorDunes);

    // 2. Photorealistic Italian Carrara Marble Texture (Floor, Plinths & Bearbrick)
    const marbleFloorTex = textureLoader.load('./gallery/carrara-marble.jpg');
    marbleFloorTex.wrapS = THREE.RepeatWrapping;
    marbleFloorTex.wrapT = THREE.RepeatWrapping;
    marbleFloorTex.repeat.set(9, 20);
    marbleFloorTex.colorSpace = THREE.SRGBColorSpace;

    const marbleStatueTex = textureLoader.load('./gallery/carrara-marble.jpg');
    marbleStatueTex.wrapS = THREE.RepeatWrapping;
    marbleStatueTex.wrapT = THREE.RepeatWrapping;
    marbleStatueTex.repeat.set(2, 2);
    marbleStatueTex.colorSpace = THREE.SRGBColorSpace;

    // Architectural PBR Materials
    const whiteSteel = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.22,
      metalness: 0.14,
      envMapIntensity: 1.15,
    });

    const galleryWall = new THREE.MeshStandardMaterial({
      color: '#fcfbf8',
      roughness: 0.62,
      metalness: 0.03,
    });

    const marbleStone = new THREE.MeshStandardMaterial({
      map: marbleStatueTex,
      color: '#f9f7f3',
      roughness: 0.22,
      metalness: 0.08,
      envMapIntensity: 1.25,
    });

    const obsidian = new THREE.MeshStandardMaterial({
      color: '#101010',
      roughness: 0.14,
      metalness: 0.72,
      envMapIntensity: 1.5,
    });

    const architecturalGlass = new THREE.MeshPhysicalMaterial({
      color: '#fff9ef',
      transparent: true,
      opacity: 0.18,
      roughness: 0.06,
      metalness: 0.1,
      reflectivity: 0.9,
    });

    // 3. Polished Carrara Marble Concourse Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 86),
      new THREE.MeshStandardMaterial({
        map: marbleFloorTex,
        roughness: 0.14,
        metalness: 0.14,
        envMapIntensity: 1.35,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle Dark Marble Perimeter Trim Band
    [-16.6, 16.6].forEach((x) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 86), whiteSteel);
      curb.position.set(x, 0.11, 0);
      curb.receiveShadow = true;
      scene.add(curb);
    });

    // 4. Westfield WTC Oculus Ribbed White Cathedral Vault + Mezzanine Balconies
    const ribCount = 30;
    const hallHalf = 40;
    for (let i = 0; i < ribCount; i++) {
      const t = i / (ribCount - 1);
      const z = -hallHalf + t * hallHalf * 2;
      const eFactor = Math.sqrt(Math.max(0.2, 1 - Math.pow((t - 0.5) * 1.8, 2)));
      const span = 16.6 * eFactor;
      const apex = 20.4 * (0.7 + 0.3 * eFactor);

      [-1, 1].forEach((side) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * span, 0, z),
          new THREE.Vector3(side * (span * 1.03), apex * 0.38, z),
          new THREE.Vector3(side * (span * 0.68), apex * 0.78, z),
          new THREE.Vector3(side * 1.5, apex, z),
        ]);
        const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.28, 10, false), whiteSteel);
        rib.castShadow = true;
        rib.receiveShadow = true;
        scene.add(rib);
      });
    }

    // Skylight Spine Beams + Translucent Glass Skylight Strip
    [-1.5, 1.5].forEach((x) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, hallHalf * 2), whiteSteel);
      beam.position.set(x, 20.3, 0);
      scene.add(beam);
    });

    const skylightGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(3.0, hallHalf * 2),
      architecturalGlass
    );
    skylightGlass.rotation.x = Math.PI / 2;
    skylightGlass.position.set(0, 20.45, 0);
    scene.add(skylightGlass);

    // Elevated Westfield WTC Mezzanine Concourses with Glass Balustrades
    [-1, 1].forEach((side) => {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 58), whiteSteel);
      deck.position.set(side * 14.0, 6.6, 0);
      deck.castShadow = true;
      deck.receiveShadow = true;
      scene.add(deck);

      const glassRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 58), architecturalGlass);
      glassRail.position.set(side * 12.2, 7.35, 0);
      scene.add(glassRail);

      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 58), whiteSteel);
      topRail.position.set(side * 12.2, 7.95, 0);
      scene.add(topRail);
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

    // 5. Floating Gallery Walls Mounted with Crisp Rebuilt SŌL Squiggle Artworks
    const addWall = (artworkId: string, title: string, url: string, x: number, z: number, rotY: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;

      const w = new THREE.Mesh(new THREE.BoxGeometry(6.8, 5.8, 0.42), galleryWall);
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
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 })
      );
      back.position.set(0, 3.1, 0.32);
      g.add(back);

      const tex = textureLoader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 4.3),
        new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.42 })
      );
      art.position.set(0, 3.1, 0.33);
      g.add(art);

      const gallerySpot = new THREE.PointLight('#fff4e0', 5.5, 9, 1.8);
      gallerySpot.position.set(0, 5.4, 2.0);
      g.add(gallerySpot);

      scene.add(g);
      registerInteractive(g, artworkId, title);
    };

    addWall('wall-eclipse', 'SŌL One-Line Study — BR01', './monograph/assets/art_squiggle/bkaf_br01_sol.png', -13.0, 12, Math.PI / 2);
    addWall('wall-monolith', 'SŌL One-Line Study — CA01', './monograph/assets/art_squiggle/bkaf_ca01_sol.png', 13.0, 12, -Math.PI / 2);
    addWall('wall-absence', 'SŌL One-Line Study — CN01', './monograph/assets/art_squiggle/bkaf_cn01_sol.png', -13.0, -10, Math.PI / 2);
    addWall('atrium-overview', 'SŌL One-Line Study — N01', './monograph/assets/art_squiggle/bkaf_n01_sol.png', 13.0, -10, -Math.PI / 2);

    // 6. Flanking Obsidian Plinth Sculptures on Carrara Marble Plinths
    const coronaGroup = new THREE.Group();
    coronaGroup.position.set(-6.8, 0, 4);
    const pedL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.2), marbleStone);
    pedL.position.y = 0.5;
    pedL.castShadow = true;
    pedL.receiveShadow = true;
    coronaGroup.add(pedL);
    const torusObj = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.14, 18, 56), obsidian);
    torusObj.position.y = 2.15;
    torusObj.castShadow = true;
    coronaGroup.add(torusObj);
    scene.add(coronaGroup);
    registerInteractive(coronaGroup, 'sculpture-corona', 'Obsidian Corona Ring');

    const absenceGroup = new THREE.Group();
    absenceGroup.position.set(6.8, 0, 4);
    const pedR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 2.2), marbleStone);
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

    // 7. USER'S EXACT HELICAL ETCHED BEARBRICK STATUE IN VEINED CARRARA MARBLE STONE
    const bearbrickGroup = new THREE.Group();
    bearbrickGroup.position.set(0, 0, -18);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.1, 4.6), marbleStone);
    plinth.position.y = 0.55;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    bearbrickGroup.add(plinth);

    const statueKeyLight = new THREE.PointLight('#ffe8c4', 12, 18, 1.5);
    statueKeyLight.position.set(3.5, 9.5, 4.5);
    bearbrickGroup.add(statueKeyLight);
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
      envTex.dispose();
      marbleFloorTex.dispose();
      marbleStatueTex.dispose();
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
        <div ref={mountRef} className="sol-oculus-canvas" />
      ) : (
        <video
          ref={videoRef}
          src="./gallery/oculus-photoreal-v3.mp4"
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
              : 'PIXRENDERER GOLDEN HOUR TOUR · CLICK FREE ROAM TO WALK'}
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
                  background: '#ffffff',
                }}
              >
                <img
                  src={activeArtwork.image}
                  alt={activeArtwork.title}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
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

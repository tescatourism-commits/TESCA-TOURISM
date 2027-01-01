'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import {
  buildAdventureWorld,
  createInitialAdventureState,
  type SceneDimensions,
} from './footer3d/scenes';

function detectLowEndDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 8;
  const mem = nav.deviceMemory ?? 8;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  return cores <= 4 || mem <= 4 || (coarsePointer && window.innerWidth < 768);
}

export default function FooterAdventureScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const lowEnd = detectLowEndDevice();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !lowEnd,
        alpha: true,
        powerPreference: lowEnd ? 'low-power' : 'default',
        stencil: false,
      });
    } catch {
      // Gracefully fall back to the existing footer photo if WebGL is unavailable
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(
      lowEnd ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
    );
    renderer.domElement.className = 'block h-full w-full';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      renderer.domElement.style.opacity = '0';
    };
    const handleContextRestored = () => {
      renderer.domElement.style.opacity = '1';
      renderFrame(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    camera.position.set(0, 0, 22);

    // Realistic twilight + golden-hour lighting rig matching footer-horizon.jpg
    const hemiLight = new THREE.HemisphereLight('#8dd5d7', '#042022', 1.25);
    scene.add(hemiLight);

    const sunKey = new THREE.DirectionalLight('#ffb054', 2.65);
    sunKey.position.set(-10, 8, 14);
    scene.add(sunKey);

    const warmRim = new THREE.DirectionalLight('#f6a030', 1.65);
    warmRim.position.set(12, -2, -10);
    scene.add(warmRim);

    if (!lowEnd) {
      const coolFill = new THREE.DirectionalLight('#7ac7c9', 0.9);
      coolFill.position.set(8, 12, 8);
      scene.add(coolFill);
    }

    const world = buildAdventureWorld({ lowEnd });
    scene.add(world.root);

    const state = createInitialAdventureState();
    const dims: SceneDimensions = { halfW: 12, halfH: 7.5, isMobile: false };

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const aspect = rect.width / rect.height;
      const isMobile = rect.width < 640;
      camera.aspect = aspect;
      camera.position.z = isMobile ? 26 : 22;
      camera.updateProjectionMatrix();

      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      dims.halfH = halfH;
      dims.halfW = halfH * aspect;
      dims.isMobile = isMobile;

      renderer.setSize(rect.width, rect.height, false);
    };

    updateSize();

    const clockStart = performance.now();
    let lastDrawMs = 0;
    const minFrameMs = lowEnd ? 33 : 0; // Cap ~30fps on low-end GPUs for smooth, cool playback

    const renderFrame = (force = false) => {
      const now = performance.now();
      if (!force && minFrameMs > 0 && now - lastDrawMs < minFrameMs) return;
      lastDrawMs = now;
      const elapsed = (now - clockStart) / 1000;
      world.update(state, dims, elapsed);
      renderer.render(scene, camera);
    };

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      state.balloonAlpha = 0.85;
      state.balloonProgress = 0.56;
      state.balloonBurner = 0.45;
      renderFrame(true);

      const ro = new ResizeObserver(() => {
        updateSize();
        renderFrame(true);
      });
      ro.observe(container);
      return () => {
        ro.disconnect();
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
        world.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }

    // 7-scene sequential storyboard (~52s cycle — rarely repeats!)
    // Starts with: Passenger Plane -> Bungee -> Skydiving -> Rafting -> Balloon -> Cruise -> Gondola
    const tl = gsap.timeline({
      repeat: -1,
      paused: true,
      defaults: { ease: 'none' },
      onUpdate: () => renderFrame(false),
    });

    const resetAll = {
      jetAlpha: 0,
      jetProgress: 0,
      jetBeacon: 0,
      jetSpin: 0,
      bungeeAlpha: 0,
      bungeeEnter: 0,
      bungeeLean: 0,
      bungeeDrop: 0,
      bungeeSway: 0,
      skyAlpha: 0,
      skyDrop: 0,
      skyDrift: 0,
      skyChute: 0,
      skySwing: 0,
      skySpin: 0,
      raftAlpha: 0,
      raftProgress: 0,
      raftBob: 0,
      raftPaddle: 0,
      balloonAlpha: 0,
      balloonProgress: 0,
      balloonBurner: 0,
      balloonSway: 0,
      cruiseAlpha: 0,
      cruiseProgress: 0,
      cruiseBob: 0,
      cruiseSmoke: 0,
      gondolaAlpha: 0,
      gondolaProgress: 0,
      gondolaSway: 0,
    };

    tl.set(state, resetAll);

    // 1. Passenger Prop Plane Flyby (Right -> Left, ~6.8s)
    tl.to(state, { jetAlpha: 0.94, duration: 0.55, ease: 'power2.out' })
      .to(state, { jetProgress: 1, jetSpin: 1, duration: 6.4, ease: 'power1.inOut' }, '<')
      .to(state, { jetBeacon: 1, duration: 0.32, repeat: 18, yoyo: true, ease: 'sine.inOut' }, '<')
      .to(state, { jetAlpha: 0, duration: 0.55, ease: 'power2.in' }, '>-0.55');

    tl.to({}, { duration: 0.45 });

    // 2. Cliff Bungee Jump (Outer right edge, ~6.5s)
    tl.to(state, { bungeeAlpha: 0.95, bungeeEnter: 1, duration: 0.7, ease: 'power3.out' })
      .to(state, { bungeeLean: 1, duration: 0.48, ease: 'power2.inOut' })
      .to({}, { duration: 0.18 })
      .to(state, { bungeeDrop: 1.02, duration: 0.74, ease: 'power2.in' })
      .to(state, { bungeeDrop: 0.32, duration: 0.58, ease: 'power2.out' })
      .to(state, { bungeeSway: 0.85, duration: 0.58, ease: 'sine.inOut' }, '<')
      .to(state, { bungeeDrop: 0.78, duration: 0.5, ease: 'power2.in' })
      .to(state, { bungeeSway: -0.65, duration: 0.5, ease: 'sine.inOut' }, '<')
      .to(state, { bungeeDrop: 0.46, duration: 0.46, ease: 'power2.out' })
      .to(state, { bungeeSway: 0.38, duration: 0.46, ease: 'sine.inOut' }, '<')
      .to(state, { bungeeDrop: 0.62, duration: 0.4, ease: 'sine.inOut' })
      .to(state, { bungeeSway: 0, duration: 0.4, ease: 'sine.inOut' }, '<')
      .to({}, { duration: 0.3 })
      .to(state, { bungeeAlpha: 0, bungeeEnter: 0, duration: 0.65, ease: 'power2.in' });

    tl.to({}, { duration: 0.45 });

    // 3. Skydiving (Freefall spin -> 3D canopy pop -> swaying glide, ~7.6s)
    tl.to(state, { skyAlpha: 0.95, duration: 0.35, ease: 'power2.out' })
      .to(state, { skyDrop: 0.28, skyDrift: 0.08, skySpin: Math.PI * 1.5, duration: 1.2, ease: 'power2.in' }, '<')
      .to(state, { skyChute: 1, duration: 0.5, ease: 'back.out(1.9)' })
      .to(state, { skySpin: Math.PI * 2 + 0.16, duration: 0.6, ease: 'power2.out' }, '<')
      .to(state, { skyDrop: 1, skyDrift: 1, duration: 5.8, ease: 'sine.out' }, '<')
      .to(state, { skySwing: 0.22, duration: 1.1, ease: 'sine.inOut' }, '<')
      .to(state, { skySwing: -0.18, duration: 1.25, ease: 'sine.inOut' }, '>')
      .to(state, { skySwing: 0.14, duration: 1.2, ease: 'sine.inOut' }, '>')
      .to(state, { skySwing: -0.09, duration: 1.15, ease: 'sine.inOut' }, '>')
      .to(state, { skySwing: 0.04, duration: 1.1, ease: 'sine.inOut' }, '>')
      .to(state, { skyAlpha: 0, duration: 0.65, ease: 'power2.in' }, '>-0.65');

    tl.to({}, { duration: 0.45 });

    // 4. White-Water River Rafting (Left -> Right, ~7.2s)
    tl.to(state, { raftAlpha: 0.94, duration: 0.55, ease: 'power2.out' })
      .to(state, { raftProgress: 1, duration: 6.8, ease: 'power1.inOut' }, '<')
      .to(state, { raftBob: 5.0, duration: 6.8, ease: 'none' }, '<')
      .to(state, { raftPaddle: 9.0, duration: 6.8, ease: 'none' }, '<')
      .to(state, { raftAlpha: 0, duration: 0.55, ease: 'power2.in' }, '>-0.55');

    tl.to({}, { duration: 0.45 });

    // 5. Glowing Hot Air Balloon (Diagonal sunrise drift, ~8.0s)
    tl.to(state, { balloonAlpha: 0.94, duration: 0.75, ease: 'power2.out' })
      .to(state, { balloonProgress: 1, duration: 7.6, ease: 'sine.inOut' }, '<')
      .to(state, { balloonBurner: 1, duration: 0.62, repeat: 10, yoyo: true, ease: 'sine.inOut' }, '<')
      .to(state, { balloonSway: 0.08, duration: 1.9, repeat: 3, yoyo: true, ease: 'sine.inOut' }, '<')
      .to(state, { balloonAlpha: 0, duration: 0.75, ease: 'power2.in' }, '>-0.75');

    tl.to({}, { duration: 0.45 });

    // 6. Luxury Cruise Liner (Right -> Left across horizon, ~7.6s)
    tl.to(state, { cruiseAlpha: 0.93, duration: 0.7, ease: 'power2.out' })
      .to(state, { cruiseProgress: 1, cruiseSmoke: 1, duration: 7.4, ease: 'power1.inOut' }, '<')
      .to(state, { cruiseBob: 4.0, duration: 7.4, ease: 'none' }, '<')
      .to(state, { cruiseAlpha: 0, duration: 0.7, ease: 'power2.in' }, '>-0.7');

    tl.to({}, { duration: 0.45 });

    // 7. Himalayan Cable Car / Gondola (Diagonal glide, ~7.2s)
    tl.to(state, { gondolaAlpha: 0.94, duration: 0.6, ease: 'power2.out' })
      .to(state, { gondolaProgress: 1, duration: 6.9, ease: 'power1.inOut' }, '<')
      .to(state, { gondolaSway: 0.1, duration: 1.15, repeat: 5, yoyo: true, ease: 'sine.inOut' }, '<')
      .to(state, { gondolaAlpha: 0, duration: 0.6, ease: 'power2.in' }, '>-0.6');

    tl.to({}, { duration: 0.6 });

    let inView = false;
    const syncPlayback = () => {
      if (inView && !document.hidden) {
        tl.play();
      } else {
        tl.pause();
      }
    };

    // Pause when footer is scrolled out of view OR tab is hidden (0% idle CPU!)
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = Boolean(entry?.isIntersecting);
        syncPlayback();
      },
      { rootMargin: '160px' }
    );
    io.observe(container);

    document.addEventListener('visibilitychange', syncPlayback);

    const ro = new ResizeObserver(() => {
      updateSize();
      renderFrame(true);
    });
    ro.observe(container);

    return () => {
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      tl.kill();
      world.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
    />
  );
}

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Layers, RotateCw, Pause } from 'lucide-react';

type CameraPreset = 'classic' | 'top' | 'profile';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  classic: { pos: [3.2, 2.35, 3.35], target: [0, 0.45, 0], label: 'Clásica' },
  top: { pos: [0.05, 4.6, 0.85], target: [0, 0.35, 0], label: 'Superior' },
  profile: { pos: [4.2, 0.85, 0.35], target: [0, 0.5, 0], label: 'Corte' },
};

function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createCrustTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d39249';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    const r = (i % 3) + 1;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(138, 76, 28, 0.28)' : 'rgba(247, 206, 138, 0.26)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = maxAniso;
  return tex;
}

function createMeringueTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#c76828');
  grad.addColorStop(0.28, '#efb56c');
  grad.addColorStop(0.65, '#fff7ea');
  grad.addColorStop(1, '#fffdf9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createLimeTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4c8e35';
  ctx.beginPath();
  ctx.arc(128, 128, 126, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#eff6d9';
  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 8; i++) {
    const start = (i * Math.PI) / 4 + 0.08;
    const end = ((i + 1) * Math.PI) / 4 - 0.08;
    ctx.fillStyle = '#a4d65e';
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.arc(128, 128, 102, start, end);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#f6fae8';
  ctx.beginPath();
  ctx.arc(128, 128, 14, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function Pie3DShowcase() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explodeRatio, setExplodeRatio] = useState(0);
  const [preset, setPreset] = useState<CameraPreset>('classic');
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const explodeRef = useRef(0);
  const presetTargetRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(...CAMERA_PRESETS.classic.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.classic.target),
    active: false,
  });
  const autoRotateRef = useRef(true);
  const triggerRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    explodeRef.current = explodeRatio;
    triggerRenderRef.current();
  }, [explodeRatio]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    triggerRenderRef.current();
  }, [autoRotate]);

  const handleSelectPreset = (nextPreset: CameraPreset) => {
    setPreset(nextPreset);
    const cfg = CAMERA_PRESETS[nextPreset];
    presetTargetRef.current = {
      pos: new THREE.Vector3(...cfg.pos),
      target: new THREE.Vector3(...cfg.target),
      active: true,
    };
    triggerRenderRef.current();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isSoftwareGl || prefersReduced) {
      setAutoRotate(false);
      autoRotateRef.current = false;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 400;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.maxWidth = '100%';
    canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(canvas);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError(true);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(...CAMERA_PRESETS.classic.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...CAMERA_PRESETS.classic.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 7;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    controls.addEventListener('start', () => {
      presetTargetRef.current.active = false;
    });

    // Three-point bakery lighting (warm pendant key + cool/cocoa hemisphere fill + caramel rim)
    const hemi = new THREE.HemisphereLight(0xfff1dc, 0x2a160c, 0.8);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffcf8b, 2.2);
    keyLight.position.set(3.5, 5.2, 3.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -2.8;
      keyLight.shadow.camera.right = 2.8;
      keyLight.shadow.camera.top = 2.8;
      keyLight.shadow.camera.bottom = -2.8;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf28b54, 1.15);
    rimLight.position.set(-3.5, 2.5, -3.2);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const crustTex = createCrustTexture(maxAniso);
    const meringueTex = createMeringueTexture(maxAniso);
    const limeTex = createLimeTexture(maxAniso);

    const disposables: Array<{ dispose: () => void }> = [
      crustTex,
      meringueTex,
      limeTex,
      envTex,
    ];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Soft radial contact shadow on stage floor
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
    sGrad.addColorStop(0, 'rgba(0,0,0,0.62)');
    sGrad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = track(new THREE.CanvasTexture(shadowCanvas));
    const contactShadow = new THREE.Mesh(
      track(new THREE.CircleGeometry(2.1, 32)),
      track(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.72,
        })
      )
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.02;
    scene.add(contactShadow);

    // Master Pie Group
    const pieRoot = new THREE.Group();
    scene.add(pieRoot);

    // Layer 0: Porcelain scalloped tart plate & espresso wood riser
    const plateGroup = new THREE.Group();
    const riserMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.52, 1.56, 0.09, 48)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x3b2214,
          roughness: 0.68,
          metalness: 0.08,
        })
      )
    );
    riserMesh.position.y = 0.045;
    riserMesh.receiveShadow = true;
    plateGroup.add(riserMesh);

    const plateProfile = [
      new THREE.Vector2(0, 0.09),
      new THREE.Vector2(1.22, 0.09),
      new THREE.Vector2(1.48, 0.16),
      new THREE.Vector2(1.58, 0.24),
      new THREE.Vector2(1.55, 0.27),
      new THREE.Vector2(1.38, 0.19),
      new THREE.Vector2(1.18, 0.13),
      new THREE.Vector2(0, 0.13),
    ];
    const plateMesh = new THREE.Mesh(
      track(new THREE.LatheGeometry(plateProfile, 48)),
      track(
        new THREE.MeshPhysicalMaterial({
          color: 0xfff8ee,
          roughness: 0.16,
          metalness: 0.02,
          clearcoat: 0.9,
          clearcoatRoughness: 0.12,
        })
      )
    );
    plateMesh.castShadow = true;
    plateMesh.receiveShadow = true;
    plateGroup.add(plateMesh);
    pieRoot.add(plateGroup);

    // Layer 1: Golden Sablée Butter Crust
    const crustGroup = new THREE.Group();
    const crustProfile = [
      new THREE.Vector2(0, 0.14),
      new THREE.Vector2(1.16, 0.14),
      new THREE.Vector2(1.34, 0.48),
      new THREE.Vector2(1.42, 0.52),
      new THREE.Vector2(1.36, 0.56),
      new THREE.Vector2(1.24, 0.50),
      new THREE.Vector2(1.10, 0.22),
      new THREE.Vector2(0, 0.22),
    ];
    const crustGeo = track(new THREE.LatheGeometry(crustProfile, 48));
    const crustMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: crustTex,
        bumpMap: crustTex,
        bumpScale: 0.015,
        roughness: 0.8,
        metalness: 0.02,
      })
    );
    const crustMesh = new THREE.Mesh(crustGeo, crustMat);
    crustMesh.castShadow = true;
    crustMesh.receiveShadow = true;
    crustGroup.add(crustMesh);

    // Fluted crust rim scallops (InstancedMesh for efficiency)
    const fluteGeo = track(new THREE.SphereGeometry(0.09, 12, 10));
    const flutes = new THREE.InstancedMesh(fluteGeo, crustMat, 32);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 32; i++) {
      const ang = (i / 32) * Math.PI * 2;
      dummy.position.set(Math.cos(ang) * 1.35, 0.52, Math.sin(ang) * 1.35);
      dummy.scale.set(1.0, 0.62, 1.0);
      dummy.rotation.set(0, -ang, 0);
      dummy.updateMatrix();
      flutes.setMatrixAt(i, dummy.matrix);
    }
    flutes.instanceMatrix.needsUpdate = true;
    flutes.computeBoundingSphere();
    crustGroup.add(flutes);
    pieRoot.add(crustGroup);

    // Layer 2: Glossy Lemon Curd Filling
    const curdGroup = new THREE.Group();
    const curdMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(1.22, 1.11, 0.27, 48)),
      track(
        new THREE.MeshPhysicalMaterial({
          color: 0xf4cf48,
          roughness: 0.22,
          metalness: 0.0,
          clearcoat: 0.72,
          clearcoatRoughness: 0.14,
        })
      )
    );
    curdMesh.position.y = 0.365;
    curdMesh.receiveShadow = true;
    curdGroup.add(curdMesh);
    pieRoot.add(curdGroup);

    // Layer 3: Swiss Meringue Crown + Toasted Flame Peaks
    const meringueGroup = new THREE.Group();
    const meringueMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: meringueTex,
        roughness: 0.42,
        metalness: 0.02,
      })
    );

    const domeProfile = [
      new THREE.Vector2(0, 0.72),
      new THREE.Vector2(0.45, 0.67),
      new THREE.Vector2(0.95, 0.58),
      new THREE.Vector2(1.24, 0.50),
      new THREE.Vector2(0, 0.50),
    ];
    const domeMesh = new THREE.Mesh(
      track(new THREE.LatheGeometry(domeProfile, 48)),
      meringueMat
    );
    domeMesh.castShadow = true;
    domeMesh.receiveShadow = true;
    meringueGroup.add(domeMesh);

    const peakProfile = [
      new THREE.Vector2(0.01, 0.46),
      new THREE.Vector2(0.07, 0.31),
      new THREE.Vector2(0.18, 0.14),
      new THREE.Vector2(0.26, 0.0),
      new THREE.Vector2(0, 0),
    ];
    const peakGeo = track(new THREE.LatheGeometry(peakProfile, 18));
    const peaksInstanced = new THREE.InstancedMesh(peakGeo, meringueMat, 14);
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const rad = i % 2 === 0 ? 0.86 : 0.68;
      dummy.position.set(Math.cos(ang) * rad, 0.51, Math.sin(ang) * rad);
      dummy.scale.set(
        i % 2 === 0 ? 1.0 : 0.88,
        i % 2 === 0 ? 1.05 : 0.85,
        i % 2 === 0 ? 1.0 : 0.88
      );
      dummy.rotation.set(0.12 * Math.sin(ang), ang, 0.12 * Math.cos(ang));
      dummy.updateMatrix();
      peaksInstanced.setMatrixAt(i, dummy.matrix);
    }
    peaksInstanced.instanceMatrix.needsUpdate = true;
    peaksInstanced.computeBoundingSphere();
    peaksInstanced.castShadow = true;
    meringueGroup.add(peaksInstanced);

    const centerPeak = new THREE.Mesh(peakGeo, meringueMat);
    centerPeak.position.set(0, 0.64, 0);
    centerPeak.scale.set(1.2, 1.15, 1.2);
    centerPeak.castShadow = true;
    meringueGroup.add(centerPeak);
    pieRoot.add(meringueGroup);

    // Layer 4: Fresh Lime Wheel Slice & Mint Leaf Garnish
    const garnishGroup = new THREE.Group();
    const limeMatSide = track(
      new THREE.MeshStandardMaterial({ color: 0x3b7727, roughness: 0.55 })
    );
    const limeMatTop = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: limeTex,
        roughness: 0.35,
      })
    );
    const limeSlice = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 28)),
      [limeMatSide, limeMatTop, limeMatTop]
    );
    limeSlice.position.set(0.28, 0.84, 0.22);
    limeSlice.rotation.set(0.45, 0.25, -0.35);
    limeSlice.castShadow = true;
    garnishGroup.add(limeSlice);

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.12, 0.12, 0, 0.34);
    leafShape.quadraticCurveTo(-0.12, 0.12, 0, 0);
    const leafGeo = track(
      new THREE.ExtrudeGeometry(leafShape, {
        depth: 0.015,
        bevelEnabled: true,
        bevelThickness: 0.005,
        bevelSize: 0.005,
        bevelSegments: 2,
      })
    );
    const leafMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2f6b36,
        roughness: 0.48,
        metalness: 0.05,
      })
    );
    const leaf1 = new THREE.Mesh(leafGeo, leafMat);
    leaf1.position.set(-0.16, 0.78, 0.2);
    leaf1.rotation.set(-0.95, 0.4, 0.55);
    garnishGroup.add(leaf1);

    const leaf2 = new THREE.Mesh(leafGeo, leafMat);
    leaf2.position.set(-0.08, 0.82, 0.08);
    leaf2.rotation.set(-1.15, -0.35, -0.45);
    leaf2.scale.setScalar(0.82);
    garnishGroup.add(leaf2);
    pieRoot.add(garnishGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Damped animation & pacing
    let currentExplode = 0;
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 75);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function stepScene(dt: number): boolean {
      let moving = false;

      // Smoothly damp exploded layers
      const targetExplode = explodeRef.current;
      if (Math.abs(currentExplode - targetExplode) > 0.002) {
        currentExplode = THREE.MathUtils.damp(
          currentExplode,
          targetExplode,
          8,
          dt
        );
        moving = true;
      } else {
        currentExplode = targetExplode;
      }

      plateGroup.position.y = -0.1 * currentExplode;
      crustGroup.position.y = 0.25 * currentExplode;
      curdGroup.position.y = 0.65 * currentExplode;
      meringueGroup.position.y = 1.08 * currentExplode;
      garnishGroup.position.y = 1.48 * currentExplode;

      // Smoothly damp camera preset transitions
      const pt = presetTargetRef.current;
      if (pt.active) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          pt.pos.x,
          7,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          pt.pos.y,
          7,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          pt.pos.z,
          7,
          dt
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          pt.target.x,
          7,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          pt.target.y,
          7,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          pt.target.z,
          7,
          dt
        );

        if (
          camera.position.distanceToSquared(pt.pos) < 0.001 &&
          controls.target.distanceToSquared(pt.target) < 0.001
        ) {
          camera.position.copy(pt.pos);
          controls.target.copy(pt.target);
          pt.active = false;
        } else {
          moving = true;
        }
      }

      if (autoRotateRef.current) {
        pieRoot.rotation.y += dt * 0.42;
        moving = true;
      }

      controls.update();
      return moving;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        renderDirty = false;
        const keepMoving = stepScene(dt);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || keepMoving)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    triggerRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 340;
      const h = container.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };
    window.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => onResize())
        : null;
    resizeObserver?.observe(container);

    // Initial render
    requestRender();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      data-testid="pie-3d-showcase"
      className="seas-glow-frame relative aspect-[4/3] sm:aspect-[16/10] w-full max-w-full shadow-2xl bg-[#130a06]"
    >
      {webglError ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <img
            src="/src/assets/images/pie_limon_hero_1795715040350.jpg"
            alt="Pie de Limón de la Casa"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div
          ref={mountRef}
          aria-label="Visor 3D interactivo del Pie de Limón de la Casa"
          className="h-full w-full cursor-grab active:cursor-grabbing"
        />
      )}

      {/* Top Tag */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#ffd4b4] bg-[#140b07]/85 px-3 py-1 rounded-full border border-white/15">
          Modelo 3D Interactivo · Arrastra para rotar
        </span>
      </div>

      {/* Bottom Solid-RGBA Control Bar (No backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#160c08]/92 border border-white/15 px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-[155px]">
          <Layers className="h-3.5 w-3.5 text-[#f5b963] shrink-0" aria-hidden="true" />
          <label
            htmlFor="pie-explode-slider"
            className="font-mono-tech text-[10px] uppercase tracking-wider text-white/80 whitespace-nowrap"
          >
            Capas 3D
          </label>
          <input
            id="pie-explode-slider"
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={explodeRatio}
            onChange={(e) => setExplodeRatio(Number(e.target.value))}
            aria-label="Separar capas 3D del Pie de Limón"
            className="w-20 sm:w-24 accent-[#e8834a] cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSelectPreset(key)}
              className={`seas-btn-interactive px-2.5 py-1 rounded-full font-mono-tech text-[10px] uppercase tracking-wider ${
                preset === key
                  ? 'bg-[#e8834a] text-[#140b07] font-medium'
                  : 'bg-black/40 text-white/80 hover:text-white border border-white/15'
              }`}
            >
              {CAMERA_PRESETS[key].label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-label={autoRotate ? 'Pausar rotación 3D' : 'Activar rotación 3D'}
            className="seas-btn-interactive ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/40 border border-white/15 font-mono-tech text-[10px] uppercase text-[#f5b963] hover:border-[#e8834a]"
          >
            {autoRotate ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Pausa</span>
              </>
            ) : (
              <>
                <RotateCw className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Girar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

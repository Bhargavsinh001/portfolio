import * as THREE from "three";
import gsap from "gsap";
import { FontLoader, type Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import type { SculptureKind, Tone } from "@/data/portfolio";
import {
  POINT_COUNT,
  getShape,
  loadPortraitShape,
  prewarmShapes,
  registerPortrait,
} from "./pointShapes";

export interface StageStop {
  title: string;
  tone: Tone;
  sculpture: SculptureKind;
}

export interface SceneOptions {
  stops: StageStop[];
  reducedMotion: boolean;
  onReady: () => void;
}

/* All shaders write display-referred colour directly, so palette values are
   kept as plain sRGB components instead of linearised THREE.Color values. */
type RGB = readonly [number, number, number];
const INK: RGB = [0.0471, 0.0471, 0.051];
const PAPER: RGB = [0.9529, 0.9529, 0.9412];
const ACCENT_INK: RGB = [1.0, 0.451, 0.059];
const ACCENT_PAPER: RGB = [0.9098, 0.3647, 0.0];
const LIGHT_DIR = "normalize(vec3(-0.45, 0.7, 0.55))";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const v3 = (c: RGB) => new THREE.Vector3(c[0], c[1], c[2]);

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PackedShape {
  p: Float32Array;
  i: Float32Array;
}

interface TitleRecord {
  group: THREE.Group;
  front: THREE.ShaderMaterial;
  side: THREE.ShaderMaterial;
  geometry: THREE.BufferGeometry;
}

export class PortfolioScene {
  private canvas: HTMLCanvasElement;
  private stops: StageStop[];
  private reduced: boolean;
  private onReady: () => void;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;

  private overlayScene = new THREE.Scene();
  private overlayCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  private uPaper = { value: 0 };
  private uTime = { value: 0 };
  private uPixelRatio = { value: 1 };
  private uPixelPerWorld = { value: 1000 };
  private uResolution = { value: new THREE.Vector2(1, 1) };

  private overlayUniforms = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uReveal: { value: 0 },
    uMode: { value: 0 },
    uCell: { value: 24 },
    uColor: { value: new THREE.Vector3(0, 0, 0) },
    uActive: { value: 0 },
  };

  private roomMat!: THREE.ShaderMaterial;
  private edgeMat!: THREE.ShaderMaterial;
  private platformTopMat!: THREE.ShaderMaterial;
  private platformSideMat!: THREE.ShaderMaterial;
  private ringMat!: THREE.ShaderMaterial;

  private dotsGeo!: THREE.BufferGeometry;
  private dotsMat!: THREE.ShaderMaterial;
  private dotsWorld = new THREE.Group();

  private titlesRoot = new THREE.Group();
  private titles = new Map<number, TitleRecord>();
  private titleFont: Font | null = null;
  private titlesBuilt = false;

  private packed = new Map<SculptureKind, PackedShape>();
  private pairKey = "";

  private inkColor = new THREE.Color("#0c0c0d");
  private paperColor = new THREE.Color("#f3f3f0");
  private tmpColor = new THREE.Color();

  private resizeObserver: ResizeObserver | null = null;
  private raf = 0;
  private disposed = false;
  private reducedMotionQuery: MediaQueryList | null = null;
  private onReducedChange = (e: MediaQueryListEvent) => {
    this.reduced = e.matches;
  };

  private width = 1;
  private height = 1;
  private aspect = 1;
  private basePos = new THREE.Vector3();
  private baseTarget = new THREE.Vector3();
  private camPos = new THREE.Vector3();
  private camTarget = new THREE.Vector3();

  // scroll + animation state
  private targetP = 0;
  private p = 0;
  private time = 0;
  private lastTime = 0;
  private toneCurrent = 0;
  private toneTarget = 0;

  private ptrTarget = { x: 0, y: 0 };
  private ptr = { x: 0, y: 0 };

  // entrance timeline state
  private introObj = { dots: 0, title: 0 };
  private introT = 0;
  private introDone = false;
  private introTween: gsap.core.Timeline | null = null;

  constructor(canvas: HTMLCanvasElement, options: SceneOptions) {
    this.canvas = canvas;
    this.stops = options.stops;
    this.reduced = options.reducedMotion;
    this.onReady = options.onReady;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.autoClear = false;
    this.renderer.setClearColor(this.inkColor, 1);

    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 220);

    this.buildOverlay();
    this.buildRoom();
    this.buildPlatform();
    this.buildDots();

    this.scene.add(this.titlesRoot);

    if (typeof window !== "undefined") {
      this.reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.reducedMotionQuery.addEventListener("change", this.onReducedChange);
      if (this.reducedMotionQuery.matches) this.reduced = true;
    }

    this.resize();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);

    this.lastTime = performance.now() / 1000;
    this.raf = requestAnimationFrame(this.tick);
    void this.init();
  }

  /* ------------------------------------------------------------- public API */

  setProgress(p: number) {
    this.targetP = clamp(p, 0, this.stops.length - 1);
  }

  setPointer(nx: number, ny: number) {
    this.ptrTarget.x = clamp(nx, -1, 1);
    this.ptrTarget.y = clamp(ny, -1, 1);
  }

  playEntrance() {
    if (this.introDone) return;
    this.introDone = true;
    if (this.reduced) {
      this.introObj.dots = 1;
      this.introObj.title = 1;
      this.introT = 1;
      this.uEntrance.value = 1;
      return;
    }
    this.introObj.dots = 0;
    this.introObj.title = 0;
    this.introT = 0;
    this.uEntrance.value = 0;
    this.introTween = gsap
      .timeline()
      .to(this.introObj, { dots: 1, duration: 2.5, ease: "power3.out" }, 0)
      .to(this.introObj, { title: 1, duration: 1.55, ease: "power3.out" }, 0.35);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.introTween?.kill();
    gsap.killTweensOf(this.introObj);
    this.resizeObserver?.disconnect();
    this.reducedMotionQuery?.removeEventListener("change", this.onReducedChange);

    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = (mesh as unknown as { material?: THREE.Material | THREE.Material[] }).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else mat?.dispose();
    });
    this.titles.forEach((t) => {
      t.geometry.dispose();
      t.front.dispose();
      t.side.dispose();
    });
    this.overlayScene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const mat = (mesh as unknown as { material?: THREE.Material }).material;
      mat?.dispose();
    });
    this.renderer.dispose();
  }

  /* ------------------------------------------------------------------ setup */

  private uEntrance = { value: 0 };

  private async init() {
    const [font] = await Promise.all([
      this.loadTitleFont(),
      this.loadPortrait().catch(() => undefined),
    ]);
    if (this.disposed) return;
    this.titleFont = font;
    if (font) this.buildTitles();
    this.onReady();
    // Build remaining sculptures once the browser is idle so the first
    // transition to each stop has no geometry work to do.
    window.setTimeout(() => {
      if (this.disposed) return;
      prewarmShapes(this.stops.map((s) => s.sculpture));
    }, 450);
  }

  private async loadTitleFont(): Promise<Font | null> {
    try {
      const res = await fetch("/fonts/archivo-title.json");
      if (!res.ok) return null;
      const json = await res.json();
      return new FontLoader().parse(json);
    } catch {
      return null;
    }
  }

  private async loadPortrait(): Promise<void> {
    try {
      const shape = await loadPortraitShape("/models/portrait-placeholder.bin");
      registerPortrait(shape);
      // The render loop may already have packed the procedural fallback for
      // the first stop before this fetch resolved — drop it and re-pack.
      this.packed.delete("portrait");
      this.pairKey = "";
    } catch {
      // getShape("portrait") falls back to a procedural bust if the file is missing.
    }
  }

  private buildOverlay() {
    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      uniforms: this.overlayUniforms,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying vec2 vUv;
        uniform vec2 uRes;
        uniform float uReveal;
        uniform float uMode;
        uniform float uCell;
        uniform vec3 uColor;
        uniform float uActive;

        void main() {
          if (uActive < 0.5) discard;
          vec2 px = vUv * uRes;
          vec2 g = px / uCell;
          vec2 l = fract(g) - 0.5;
          float dist = length(l) * 2.0;
          vec2 cellCenter = (floor(g) + 0.5) * uCell / uRes;
          float x = cellCenter.x;
          // Phase 0 grows new-tone dots from the left until the screen is
          // covered; phase 1 shrinks old-tone dots away to reveal the new scene.
          float s = uMode < 0.5 ? (uReveal * 1.24 - 0.1) : (1.14 - uReveal * 1.3);
          float d = s - x;
          float rad = clamp(d * 16.0, 0.0, 1.55);
          float a = 1.0 - smoothstep(rad - 0.035, rad + 0.035, dist);
          if (rad <= 0.001) a = 0.0;
          if (a <= 0.002) discard;
          gl_FragColor = vec4(uColor, a);
        }
      `,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    this.overlayScene.add(mesh);
  }

  private buildRoom() {
    const grid: number[] = [];
    const edges: number[] = [];
    const add = (arr: number[], a: number[], b: number[]) => arr.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    const xL = -11.5;
    const xR = 11.5;
    const yF = -1.55;
    const yC = 9.6;
    const zB = -10.5;
    const zF = 13.5;
    const step = 1.15;
    for (let x = xL; x <= xR + 0.01; x += step) {
      add(grid, [x, yF, zB], [x, yF, zF]);
      add(grid, [x, yC, zB], [x, yC, zF]);
      add(grid, [x, yF, zB], [x, yC, zB]);
    }
    for (let z = zB; z <= zF + 0.01; z += step) {
      add(grid, [xL, yF, z], [xR, yF, z]);
      add(grid, [xL, yC, z], [xR, yC, z]);
      add(grid, [xL, yF, z], [xL, yC, z]);
      add(grid, [xR, yF, z], [xR, yC, z]);
    }
    for (let y = yF + step; y < yC; y += step) {
      add(grid, [xL, y, zB], [xR, y, zB]);
      add(grid, [xL, y, zB], [xL, y, zF]);
      add(grid, [xR, y, zB], [xR, y, zF]);
    }
    // stronger room seams
    const c = [
      [xL, yF, zB],
      [xR, yF, zB],
      [xR, yF, zF],
      [xL, yF, zF],
      [xL, yC, zB],
      [xR, yC, zB],
      [xR, yC, zF],
      [xL, yC, zF],
    ];
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 4],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ]) {
      add(edges, c[a], c[b]);
    }

    const makeMat = (opacity: number) =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Vector3() },
          uOpacity: { value: opacity },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
          varying vec3 vW;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vW = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec3 vW;
          void main() {
            float fade = 0.42 + 0.58 * smoothstep(1.2, 7.6, length(vec2(vW.x, vW.y - 3.6)));
            gl_FragColor = vec4(uColor, uOpacity * fade);
          }
        `,
      });

    const makeLines = (arr: number[], mat: THREE.ShaderMaterial) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      const lines = new THREE.LineSegments(geo, mat);
      lines.frustumCulled = false;
      lines.renderOrder = 0;
      return lines;
    };

    this.roomMat = makeMat(0.115);
    this.edgeMat = makeMat(0.2);
    this.scene.add(makeLines(grid, this.roomMat));
    this.scene.add(makeLines(edges, this.edgeMat));
  }

  private buildPlatform() {
    const R = 4.25;
    const H = 0.42;
    const geo = new THREE.CylinderGeometry(R, R, H, 180, 1, false);

    this.platformTopMat = new THREE.ShaderMaterial({
      uniforms: { uPaper: this.uPaper },
      vertexShader: /* glsl */ `
        varying vec3 vLocal;
        void main() {
          vLocal = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform float uPaper;
        varying vec3 vLocal;
        void main() {
          float r = length(vLocal.xz) / 4.25;
          vec3 inkTop = vec3(0.082, 0.082, 0.089);
          vec3 paperTop = vec3(0.918, 0.918, 0.902);
          vec3 c = mix(inkTop, paperTop, uPaper);
          c *= 0.97 + 0.05 * smoothstep(0.0, 0.95, r);
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    });

    this.platformSideMat = new THREE.ShaderMaterial({
      uniforms: { uPaper: this.uPaper },
      vertexShader: /* glsl */ `
        varying vec3 vNormalW;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vNormalW = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform float uPaper;
        varying vec3 vNormalW;
        varying vec2 vUv;
        void main() {
          vec3 n = normalize(vNormalW);
          float light = clamp(dot(n, ${LIGHT_DIR}), 0.0, 1.0);
          vec3 inkSide = mix(vec3(0.2, 0.2, 0.21), vec3(0.56, 0.56, 0.58), 0.12 + 0.82 * light);
          vec3 paperSide = mix(vec3(0.69, 0.69, 0.68), vec3(0.96, 0.96, 0.945), 0.22 + 0.78 * light);
          float vertical = mix(0.86, 1.0, smoothstep(0.0, 1.0, vUv.y));
          vec3 c = mix(inkSide, paperSide, uPaper) * vertical;
          gl_FragColor = vec4(c, 1.0);
        }
      `,
    });

    const mesh = new THREE.Mesh(geo, [this.platformSideMat, this.platformTopMat, this.platformSideMat]);
    mesh.position.y = -H / 2;
    mesh.renderOrder = 1;
    this.scene.add(mesh);

    // dotted concentric rings on the disc
    const pos: number[] = [];
    const alpha: number[] = [];
    const rings: [number, number, number, number, number][] = [
      // radius, dot count, alpha, skip chance, hash seed
      [R - 0.045, 430, 0.55, 0, 1],
      [R - 0.17, 500, 0.36, 0.1, 2],
      [3.22, 380, 0.32, 0.35, 3],
      [2.05, 240, 0.34, 0.2, 4],
      [0.96, 112, 0.36, 0.15, 5],
    ];
    for (const [radius, count, a, skip, seed] of rings) {
      const rnd = mulberry32(seed * 97);
      for (let i = 0; i < count; i++) {
        if (rnd() < skip) continue;
        const ang = (i / count) * Math.PI * 2;
        pos.push(Math.cos(ang) * radius, 0.012, Math.sin(ang) * radius);
        alpha.push(a);
      }
    }
    const ringGeo = new THREE.BufferGeometry();
    ringGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    ringGeo.setAttribute("aAlpha", new THREE.Float32BufferAttribute(alpha, 1));
    this.ringMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Vector3() },
        uOpacity: { value: 0.6 },
        uPixelRatio: this.uPixelRatio,
      },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute float aAlpha;
        uniform float uPixelRatio;
        varying float vA;
        void main() {
          vA = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = (1.6 + aAlpha * 1.2) * uPixelRatio;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vA;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          gl_FragColor = vec4(uColor, vA * uOpacity * (1.0 - smoothstep(0.3, 0.5, d)));
        }
      `,
    });
    const ringPoints = new THREE.Points(ringGeo, this.ringMat);
    ringPoints.renderOrder = 2;
    ringPoints.frustumCulled = false;
    this.scene.add(ringPoints);
  }

  private buildDots() {
    this.dotsWorld.position.set(0, 0.02, -0.62);
    this.scene.add(this.dotsWorld);

    const geo = new THREE.BufferGeometry();
    const dummy = new Float32Array(POINT_COUNT * 3);
    const posA = new Float32Array(POINT_COUNT * 3);
    const posB = new Float32Array(POINT_COUNT * 3);
    const infoA = new Float32Array(POINT_COUNT * 3);
    const infoB = new Float32Array(POINT_COUNT * 3);
    const rand = new Float32Array(POINT_COUNT * 4);
    const rnd = mulberry32(4242);
    for (let i = 0; i < rand.length; i++) rand[i] = rnd();
    geo.setAttribute("position", new THREE.BufferAttribute(dummy, 3));
    geo.setAttribute("aPosA", new THREE.BufferAttribute(posA, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aPosB", new THREE.BufferAttribute(posB, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aInfoA", new THREE.BufferAttribute(infoA, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aInfoB", new THREE.BufferAttribute(infoB, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
    geo.setDrawRange(0, POINT_COUNT);
    this.dotsGeo = geo;

    this.dotsMat = new THREE.ShaderMaterial({
      uniforms: {
        uMix: { value: 0 },
        uTime: this.uTime,
        uBurst: { value: 1 },
        uIdle: { value: 1 },
        uPaper: this.uPaper,
        uPixelRatio: this.uPixelRatio,
        uPixelPerWorld: this.uPixelPerWorld,
        uPointSize: { value: 0.0255 },
        uEntrance: this.uEntrance,
        uOpacity: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      vertexShader: /* glsl */ `
        attribute vec3 aPosA;
        attribute vec3 aPosB;
        attribute vec3 aInfoA;
        attribute vec3 aInfoB;
        attribute vec4 aRand;
        uniform float uMix;
        uniform float uTime;
        uniform float uBurst;
        uniform float uIdle;
        uniform float uPixelRatio;
        uniform float uPixelPerWorld;
        uniform float uPointSize;
        uniform float uEntrance;
        uniform float uOpacity;
        varying float vAccent;
        varying float vAlpha;
        varying float vSize;

        void main() {
          float alphaA = aInfoA.z;
          float alphaB = aInfoB.z;
          if (alphaA + alphaB < 0.002) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            gl_PointSize = 0.0;
            vAccent = 0.0; vAlpha = 0.0; vSize = 1.0;
            return;
          }
          float delay = aRand.x * 0.38;
          float t = clamp((uMix - delay) / (1.0 - delay), 0.0, 1.0);
          t = t * t * (3.0 - 2.0 * t);
          vec3 p = mix(aPosA, aPosB, t);

          float burst = sin(3.14159265 * t);
          vec3 centre = vec3(0.0, 1.7, 0.0);
          vec3 dir = normalize(p - centre + vec3(sin(aRand.z * 31.0), cos(aRand.y * 27.0), sin(aRand.x * 23.0)) * 1.25 + 0.0001);
          p += dir * burst * (0.22 + aRand.y * 1.05) * uBurst;

          // swirl around the vertical axis while re-forming
          float ang = burst * (aRand.w - 0.5) * 1.7;
          float ca = cos(ang), sa = sin(ang);
          vec2 xz = p.xz - centre.xz;
          p.xz = centre.xz + vec2(xz.x * ca - xz.y * sa, xz.x * sa + xz.y * ca);

          // gentle idle drift
          p += vec3(
            sin(uTime * 0.7 + aRand.x * 22.0),
            cos(uTime * 0.55 + aRand.y * 19.0),
            sin(uTime * 0.6 + aRand.z * 17.0)
          ) * 0.012 * (0.3 + aRand.w) * uIdle;

          // entrance: a small spinning galaxy that unfolds into the bust
          float te = clamp(uEntrance, 0.0, 1.0);
          if (te < 0.999) {
            float de = aRand.y * 0.3;
            float k = clamp((te - de) / (1.0 - de), 0.0, 1.0);
            k = k * k * (3.0 - 2.0 * k);
            float g = 1.0 - k;
            float ga = uTime * 0.9 + aRand.w * 6.2831 + g * 5.0;
            vec3 gp = centre + vec3(
              cos(ga) * (0.08 + aRand.z * 0.52) * g,
              sin(ga * 0.7 + aRand.y * 6.28) * 0.22 * g,
              sin(ga) * (0.08 + aRand.z * 0.42) * g
            );
            vec3 fp = mix(gp, p, smoothstep(0.18, 0.88, k));
            fp += dir * sin(3.14159265 * k) * 0.11;
            p = fp;
          }

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;

          float sizeMix = mix(aInfoA.y, aInfoB.y, t);
          float alphaMix = mix(alphaA, alphaB, t);
          vAccent = mix(aInfoA.x, aInfoB.x, t);
          vSize = sizeMix;
          vAlpha = alphaMix * uOpacity;
          if (te < 0.999) {
            float de = aRand.y * 0.3;
            vAlpha *= smoothstep(0.0, 0.28, clamp((te - de) / (1.0 - de), 0.0, 1.0));
          }
          if (alphaMix < 0.004) {
            gl_PointSize = 0.0;
            vAlpha = 0.0;
          } else {
            gl_PointSize = sizeMix * uPointSize * uPixelPerWorld * uPixelRatio / max(0.1, -mv.z);
          }
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform float uPaper;
        varying float vAccent;
        varying float vAlpha;
        varying float vSize;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          if (d > 0.5) discard;
          float dotInk = 0.953;   // light dots on ink
          float dotPaper = 0.047; // dark dots on paper
          vec3 dot = vec3(mix(dotInk, dotPaper, uPaper));
          dot *= mix(0.94, 1.0, clamp((vSize - 0.7) / 0.45, 0.0, 1.0));
          vec3 accent = mix(vec3(${ACCENT_INK.join(", ")}), vec3(${ACCENT_PAPER.join(", ")}), uPaper);
          float edge = 1.0 - smoothstep(0.4, 0.5, d);
          gl_FragColor = vec4(mix(dot, accent, vAccent), vAlpha * edge);
        }
      `,
    });

    const points = new THREE.Points(geo, this.dotsMat);
    points.frustumCulled = false;
    points.renderOrder = 3;
    this.dotsWorld.add(points);
  }

  private buildTitles() {
    if (!this.titleFont || this.titlesBuilt) return;
    this.titlesBuilt = true;
    const font = this.titleFont;
    const n = this.stops.length;

    for (let idx = 0; idx < n; idx++) {
      const raw = this.stops[idx].title.toUpperCase();
      let geo: THREE.BufferGeometry;
      try {
        geo = new TextGeometry(raw, {
          font,
          size: 1,
          depth: 0.42,
          curveSegments: 5,
          bevelEnabled: true,
          bevelThickness: 0.022,
          bevelSize: 0.016,
          bevelSegments: 2,
        });
      } catch {
        continue;
      }
      geo.computeBoundingBox();
      const bb = geo.boundingBox;
      if (!bb) {
        geo.dispose();
        continue;
      }
      const W = bb.max.x - bb.min.x;
      const H = bb.max.y - bb.min.y;
      geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
      geo.computeBoundingBox();
      geo.computeBoundingSphere();

      const baseH = 0.69;
      const syBase = baseH / H;
      let sx: number;
      let sy: number;
      if (idx === n - 1) {
        // Long contact address: shrink uniformly instead of stretching.
        const k = 5.35 / W;
        sx = k;
        sy = syBase * k;
      } else {
        const targetW = idx === 0 ? 5.7 : 5.3;
        sx = clamp(targetW / W, 0.62, 2.15);
        if (W * sx > 6.2) sx = 6.2 / W;
        sy = syBase;
      }

      const front = new THREE.ShaderMaterial({
        uniforms: { uPaper: this.uPaper, uOpacity: { value: 1 } },
        transparent: true,
        depthWrite: true,
        vertexShader: /* glsl */ `
          void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform float uPaper;
          uniform float uOpacity;
          void main() {
            vec3 ink = vec3(${INK.join(", ")});
            vec3 paper = vec3(${PAPER.join(", ")});
            vec3 c = mix(paper, ink, uPaper);
            gl_FragColor = vec4(c, uOpacity);
          }
        `,
      });

      const side = new THREE.ShaderMaterial({
        uniforms: { uPaper: this.uPaper, uOpacity: { value: 1 } },
        transparent: true,
        depthWrite: true,
        vertexShader: /* glsl */ `
          varying vec3 vNormalW;
          void main() {
            vNormalW = normalize(mat3(modelMatrix) * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform float uPaper;
          uniform float uOpacity;
          varying vec3 vNormalW;
          void main() {
            float light = clamp(dot(normalize(vNormalW), ${LIGHT_DIR}), 0.0, 1.0);
            vec3 ink = vec3(${INK.join(", ")});
            vec3 paper = vec3(${PAPER.join(", ")});
            vec3 bg = mix(ink, paper, uPaper);
            vec3 fg = mix(paper, ink, uPaper);
            vec3 c = mix(bg, fg, 0.16 + 0.62 * light);
            gl_FragColor = vec4(c, uOpacity);
          }
        `,
      });

      const group = new THREE.Group();
      const mesh = new THREE.Mesh(geo, [front, side]);
      mesh.scale.set(sx, sy, 0.94);
      mesh.renderOrder = 4;
      group.add(mesh);
      group.position.set(0, 0.03, 1.95);
      group.visible = false;
      this.titlesRoot.add(group);
      this.titles.set(idx, { group, front, side, geometry: geo });
    }
  }

  /* ------------------------------------------------------------- shape data */

  private pack(kind: SculptureKind): PackedShape {
    const cached = this.packed.get(kind);
    if (cached) return cached;
    const data = getShape(kind);
    const p = new Float32Array(POINT_COUNT * 3);
    const i = new Float32Array(POINT_COUNT * 3);
    for (let k = 0; k < POINT_COUNT; k++) {
      const s = k * 4;
      const d = k * 3;
      p[d] = data.pos[s];
      p[d + 1] = data.pos[s + 1];
      p[d + 2] = data.pos[s + 2];
      i[d] = data.info[s];
      i[d + 1] = data.info[s + 1];
      i[d + 2] = data.info[s + 2];
    }
    const out = { p, i };
    this.packed.set(kind, out);
    return out;
  }

  private ensurePair(fromIdx: number, toIdx: number) {
    const key = `${fromIdx}:${toIdx}`;
    if (this.pairKey === key) return;
    this.pairKey = key;
    const a = this.pack(this.stops[fromIdx].sculpture);
    const b = this.pack(this.stops[toIdx].sculpture);
    const set = (name: string, src: Float32Array) => {
      const attr = this.dotsGeo.getAttribute(name) as THREE.BufferAttribute;
      (attr.array as Float32Array).set(src);
      attr.needsUpdate = true;
    };
    set("aPosA", a.p);
    set("aInfoA", a.i);
    set("aPosB", b.p);
    set("aInfoB", b.i);
  }

  /* ---------------------------------------------------------------- layout */

  private resize() {
    const parent = this.canvas.parentElement;
    const w = parent?.clientWidth || window.innerWidth;
    const h = parent?.clientHeight || window.innerHeight;
    if (!w || !h) return;
    this.width = w;
    this.height = h;
    this.aspect = w / h;
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h, false);

    const portrait = this.aspect < 0.95;
    const fov = portrait ? 26 : 20;
    this.camera.fov = fov;
    this.camera.aspect = this.aspect;
    this.camera.near = 0.1;
    this.camera.far = 220;
    this.camera.updateProjectionMatrix();

    const platformFraction = portrait ? 1.06 : 0.86;
    const scale = (platformFraction * w) / 8.5; // css px per world unit at the disc
    const d = h / (2 * scale * Math.tan((fov * Math.PI) / 360));
    const elev = (portrait ? 9 : 7) * (Math.PI / 180);
    if (portrait) this.baseTarget.set(0, 0.12, 0.35);
    else this.baseTarget.set(0, 1.3, 0.25);
    this.basePos.set(
      this.baseTarget.x,
      this.baseTarget.y + d * Math.sin(elev),
      this.baseTarget.z + d * Math.cos(elev),
    );

    this.uResolution.value.set(w * pr, h * pr);
    this.uPixelRatio.value = pr;
    this.uPixelPerWorld.value = h / (2 * Math.tan((fov * Math.PI) / 360));
    this.overlayUniforms.uRes.value.set(w * pr, h * pr);
    this.overlayUniforms.uCell.value = (portrait ? 19 : 24) * pr;
    this.dotsMat.uniforms.uPointSize.value = portrait ? 0.0215 : this.aspect < 1.3 ? 0.0185 : 0.0175;

    // Portrait screens: let the bust fill the stage like the reference does.
    const activeKind = this.stops[this.activeIndex()].sculpture;
    const mobileScale = portrait && activeKind === "portrait" ? 1.62 : portrait ? 1.0 : 1.0;
    this.dotsWorld.scale.setScalar(mobileScale);
    this.mobilePortraitScale = mobileScale;

    this.updateCamera(1);
  }

  private mobilePortraitScale = 1;

  private activeIndex() {
    return Math.round(clamp(this.targetP, 0, this.stops.length - 1));
  }

  private updateCamera(dt: number) {
    const k = 1 - Math.exp(-dt * 5);
    this.ptr.x += (this.ptrTarget.x - this.ptr.x) * k;
    this.ptr.y += (this.ptrTarget.y - this.ptr.y) * k;
    const amp = this.reduced ? 0 : 1;
    this.camPos.copy(this.basePos);
    this.camPos.x += this.ptr.x * 0.26 * amp;
    this.camPos.y += -this.ptr.y * 0.12 * amp;
    this.camTarget.copy(this.baseTarget);
    this.camTarget.x += this.ptr.x * 0.07 * amp;
    this.camTarget.y += -this.ptr.y * 0.04 * amp;
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  /* ----------------------------------------------------------------- frame */

  private tick = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.tick);
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0.001, now - this.lastTime));
    this.lastTime = now;
    this.time += dt;

    // smooth scroll position
    if (this.reduced) {
      this.p = this.targetP;
    } else {
      const k = 1 - Math.exp(-dt * 13);
      this.p += (this.targetP - this.p) * k;
      if (Math.abs(this.targetP - this.p) < 0.0002) this.p = this.targetP;
    }

    const n = this.stops.length;
    const p = clamp(this.p, 0, n - 1);
    let base = Math.floor(p);
    let frac = p - base;
    if (base >= n - 1) {
      base = n - 1;
      frac = 0;
    }
    let from: number;
    let to: number;
    let f: number;
    if (frac < 0.05) {
      from = base;
      to = base;
      f = 0;
    } else if (frac > 0.9) {
      from = Math.min(n - 1, base + 1);
      to = from;
      f = 0;
    } else {
      from = base;
      to = Math.min(n - 1, base + 1);
      f = (frac - 0.05) / 0.85;
    }

    const toneOf = (i: number) => (this.stops[i].tone === "paper" ? 1 : 0);
    const toneA = toneOf(from);
    const toneB = toneOf(to);
    const moving = from !== to;
    const toneDiffers = moving && toneA !== toneB;

    // tone + halftone wipe
    let overlayActive = 0;
    if (!moving) {
      this.toneTarget = toneA;
    } else if (!toneDiffers) {
      this.toneTarget = toneB;
    } else if (f < 0.34) {
      this.toneTarget = toneA;
      overlayActive = 1;
      this.overlayUniforms.uMode.value = 0;
      this.overlayUniforms.uReveal.value = clamp(f / 0.34, 0, 1);
      this.overlayUniforms.uColor.value.copy(v3(toneB === 1 ? PAPER : INK));
    } else if (f < 0.68) {
      this.toneTarget = toneB;
      overlayActive = 1;
      this.overlayUniforms.uMode.value = 1;
      this.overlayUniforms.uReveal.value = clamp((f - 0.34) / 0.34, 0, 1);
      this.overlayUniforms.uColor.value.copy(v3(toneA === 1 ? PAPER : INK));
    } else {
      this.toneTarget = toneB;
    }
    this.overlayUniforms.uActive.value = overlayActive;
    const kTone = this.reduced ? 1 : Math.min(1, dt * 24);
    this.toneCurrent += (this.toneTarget - this.toneCurrent) * kTone;
    if (Math.abs(this.toneTarget - this.toneCurrent) < 0.002) this.toneCurrent = this.toneTarget;
    const paper = this.toneCurrent;
    this.uPaper.value = paper;
    this.uTime.value = this.reduced ? 0 : this.time;

    // entrance progress
    if (this.introDone) {
      this.uEntrance.value = this.introObj.dots;
      this.introT = this.introObj.title;
    }

    // clear colour follows the active tone
    this.tmpColor.copy(this.inkColor).lerp(this.paperColor, paper);
    this.renderer.setClearColor(this.tmpColor, 1);

    // room + platform tone colours
    const toneColor = new THREE.Vector3(
      paper * INK[0] + (1 - paper) * PAPER[0],
      paper * INK[1] + (1 - paper) * PAPER[1],
      paper * INK[2] + (1 - paper) * PAPER[2],
    );
    this.roomMat.uniforms.uColor.value.copy(toneColor);
    this.edgeMat.uniforms.uColor.value.copy(toneColor);
    this.roomMat.uniforms.uOpacity.value = 0.17 - paper * 0.03;
    this.edgeMat.uniforms.uOpacity.value = 0.26 - paper * 0.06;
    this.ringMat.uniforms.uColor.value.copy(toneColor);
    this.ringMat.uniforms.uOpacity.value = 1.0 - paper * 0.2;

    // dot cloud
    this.ensurePair(from, to);
    const mixT = moving ? smoothstep(0.02, 0.64, f) : 0;
    this.dotsMat.uniforms.uMix.value = mixT;
    this.dotsMat.uniforms.uIdle.value = this.reduced ? 0 : 1;

    // portrait bust grows on narrow screens; switch scale smoothly
    const activeIdx = f >= 0.34 ? to : from;
    const kindNow = this.stops[activeIdx].sculpture;
    const desiredScale = this.aspect < 0.95 ? (kindNow === "portrait" ? 1.5 : 1.0) : 1.0;
    this.mobilePortraitScale += (desiredScale - this.mobilePortraitScale) * (this.reduced ? 1 : Math.min(1, dt * 9));
    this.dotsWorld.scale.setScalar(this.mobilePortraitScale);
    const portraitWeight = kindNow === "portrait" ? 1 : 0;
    if (!this.reduced) {
      this.dotsWorld.rotation.y = this.ptr.x * 0.18 + Math.sin(this.time * 0.28) * 0.035 + (1 - portraitWeight) * this.ptr.x * 0.06;
      this.dotsWorld.rotation.x = -this.ptr.y * 0.045 - 0.02;
      this.dotsWorld.position.y = 0.02 + Math.sin(this.time * 0.6) * 0.012;
    } else {
      this.dotsWorld.rotation.set(0, 0, 0);
      this.dotsWorld.position.y = 0.02;
    }

    // titles
    this.updateTitles(from, to, f, moving);
    this.updateCamera(dt);

    // render
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    if (overlayActive) {
      this.renderer.clearDepth();
      this.renderer.render(this.overlayScene, this.overlayCamera);
    }
  };

  private updateTitles(from: number, to: number, f: number, moving: boolean) {
    const e = smoothstep(0.04, 0.64, f);
    const outOp = 1 - smoothstep(0.08, 0.52, f);
    const inOp = smoothstep(0.24, 0.66, f);
    const baseYaw = 0.06;
    const slide = 7.4;

    this.titles.forEach((rec, i) => {
      let visible = false;
      let x = 0;
      let rot = baseYaw;
      let op = 0;
      let lift = 0;
      if (!moving) {
        if (i === from) {
          visible = true;
          op = 1;
        }
      } else if (i === from) {
        visible = true;
        x = -slide * e;
        rot = baseYaw + e * 0.95;
        op = outOp;
        lift = Math.sin(Math.PI * e) * 0.05;
      } else if (i === to) {
        visible = true;
        x = slide * (1 - e);
        rot = baseYaw - (1 - e) * 0.95;
        op = inOp;
        lift = Math.sin(Math.PI * e) * 0.05;
      }

      if (visible && i === 0 && !moving && this.introT < 1) {
        const k = 1 - this.introT;
        x += k * 5.8;
        rot -= k * 0.85;
        op *= this.introT;
      }

      rec.group.visible = visible && op > 0.004;
      if (!rec.group.visible) return;
      rec.group.position.set(x, 0.03 + lift, 1.95);
      rec.group.rotation.y = rot;
      rec.front.uniforms.uOpacity.value = op;
      rec.side.uniforms.uOpacity.value = op;
    });
  }
}

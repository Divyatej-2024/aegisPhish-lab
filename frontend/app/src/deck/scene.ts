import {
  AdditiveBlending, AmbientLight, BoxGeometry, BufferGeometry, Color, CylinderGeometry, DirectionalLight, EdgesGeometry, Fog, GridHelper, Group,
  IcosahedronGeometry, Line, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PointLight, Raycaster,
  RingGeometry, Scene, Vector2, Vector3, WebGLRenderer,
} from 'three';

const FLOORS = 5;
const RING = 4.3;
const SHIELD = 2.05;
const BLUE = new Color('#168bff');
const ORANGE = new Color('#ff8a50');
const DARK = new Color('#16233a');

type Options = { canvas: HTMLCanvasElement; labels: HTMLElement[]; moving: boolean; onOpen: (index: number) => void };
export type Deck = { setLevels: (levels: number[]) => void; setMoving: (moving: boolean) => void; highlight: (index: number) => void; dispose: () => void };

/** Draws the deck. Throws if the browser has no WebGL, so the caller can show plain links. */
export function createDeck({ canvas, labels, moving: startMoving, onOpen }: Options): Deck {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  scene.fog = new Fog('#080b12', 13, 27);
  const camera = new PerspectiveCamera(40, 1, 0.1, 60);
  const world = new Group();
  scene.add(world, new AmbientLight('#9fb8e0', 0.9));
  const sun = new DirectionalLight('#ffffff', 2.2);
  sun.position.set(-4, 9, 6);
  const glow = new PointLight(BLUE, 40, 14);
  glow.position.y = 1.7;
  scene.add(sun, glow);

  const grid = new GridHelper(44, 44, '#2f5a94', '#1a2a45');
  grid.position.y = -0.02;
  world.add(grid);

  // The core, and the shield around it.
  const core = new Mesh(new IcosahedronGeometry(0.95, 0), new MeshStandardMaterial({ color: '#0d2c55', emissive: BLUE, emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.3, flatShading: true }));
  const coreEdges = new LineSegments(new EdgesGeometry(core.geometry), new LineBasicMaterial({ color: '#8cc6ff' }));
  core.add(coreEdges);
  core.position.y = 1.7;
  const shield = new LineSegments(new EdgesGeometry(new IcosahedronGeometry(SHIELD, 2)), new LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0.32, blending: AdditiveBlending }));
  shield.position.y = 1.7;
  world.add(core, shield);

  // One tower for each part of the lab. Lit floors show how much of it is done.
  const floorShape = new CylinderGeometry(0.72, 0.78, 0.26, 6);
  const floorEdges = new EdgesGeometry(floorShape);
  const towers = labels.map((_, i) => {
    const angle = (i / labels.length) * Math.PI * 2;
    const tower = new Group();
    tower.position.set(Math.sin(angle) * RING, 0, Math.cos(angle) * RING);
    const floors = Array.from({ length: FLOORS }, (__, f) => {
      const floor = new Mesh(floorShape, new MeshStandardMaterial({ color: DARK, metalness: 0.4, roughness: 0.45, flatShading: true }));
      floor.position.y = 0.14 + f * 0.36;
      floor.userData.tower = i;
      floor.add(new LineSegments(floorEdges, new LineBasicMaterial({ color: '#4d7fbd' })));
      tower.add(floor);
      return floor;
    });
    const link = new Line(new BufferGeometry().setFromPoints([new Vector3(tower.position.x * 0.8, 0.02, tower.position.z * 0.8), new Vector3(tower.position.x * 0.24, 0.02, tower.position.z * 0.24)]), new LineBasicMaterial({ color: '#2f6fb8' }));
    world.add(tower, link);
    return { tower, floors };
  });

  // Messages. Blue ones are genuine and reach the core. Orange ones break on the shield.
  const envelope = new BoxGeometry(0.42, 0.27, 0.05);
  const envelopeEdges = new EdgesGeometry(envelope);
  const ringShape = new RingGeometry(0.85, 1, 24);
  const launch = (first: boolean) => {
    const angle = Math.random() * Math.PI * 2;
    return { from: new Vector3(Math.sin(angle) * 10, 2.2 + Math.random() * 3.2, Math.cos(angle) * 10), at: first ? Math.random() : 0, speed: 0.1 + Math.random() * 0.08 };
  };
  const messages = Array.from({ length: 14 }, (_, i) => {
    const trick = i % 2 === 0;
    const color = trick ? ORANGE : BLUE;
    const mesh = new Mesh(envelope, new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, roughness: 0.5 }));
    mesh.add(new LineSegments(envelopeEdges, new LineBasicMaterial({ color: trick ? '#ffd2bb' : '#bfe0ff' })));
    const burst = new Mesh(ringShape, new MeshBasicMaterial({ color, transparent: true, opacity: 0, side: 2, depthWrite: false }));
    world.add(mesh, burst);
    return { trick, mesh, burst, burstAge: 1, ...launch(true) };
  });

  const centre = new Vector3(0, 1.7, 0);
  const spot = new Vector3();
  let moving = startMoving;
  let yaw = 0.35;
  let pitch = 0.42;
  let spin = 0;
  let width = 1;
  let height = 1;
  let lit = -1;
  let visible = true;
  let frame = 0;
  let last = 0;

  const placeMessage = (m: (typeof messages)[number]) => {
    m.mesh.position.lerpVectors(m.from, centre, m.at);
    m.mesh.lookAt(world.localToWorld(spot.copy(centre)));
    m.mesh.scale.setScalar(Math.min(1, m.at * 6));
  };
  const step = (dt: number) => {
    yaw += dt * 0.07;
    core.rotation.y += dt * 0.5;
    core.rotation.x += dt * 0.2;
    shield.rotation.y -= dt * 0.12;
    glow.intensity += (40 - glow.intensity) * Math.min(1, dt * 3);
    for (const m of messages) {
      m.at += dt * m.speed;
      const distance = m.from.distanceTo(centre) * (1 - m.at);
      if (distance < (m.trick ? SHIELD : 0.9)) {
        if (m.trick) {
          m.burst.position.copy(m.mesh.position);
          m.burst.lookAt(world.localToWorld(spot.copy(centre)));
          m.burstAge = 0;
        } else glow.intensity = 90;
        Object.assign(m, launch(false));
      }
      placeMessage(m);
      m.burstAge = Math.min(1, m.burstAge + dt * 1.4);
      m.burst.scale.setScalar(0.1 + m.burstAge * 0.9);
      (m.burst.material as MeshBasicMaterial).opacity = (1 - m.burstAge) * 0.9;
    }
  };
  const draw = () => {
    world.rotation.y = yaw;
    const wide = width > 900;
    const distance = wide ? 13.5 : 13 * Math.max(1, 1.05 / Math.max(0.55, width / height));
    camera.position.set(0, 1.2 + Math.sin(pitch) * distance, Math.cos(pitch) * distance);
    camera.lookAt(0, 1.1, 0);
    // On a wide screen the words sit on the left, so the scene moves right.
    if (wide) camera.setViewOffset(width, height, -width * 0.2, 0, width, height);
    else camera.clearViewOffset();
    world.updateMatrixWorld();
    camera.updateMatrixWorld();
    // Keep messages out from behind the words.
    for (const { mesh, burst } of messages) mesh.visible = burst.visible = !wide || mesh.getWorldPosition(spot).project(camera).x > -0.18;
    renderer.render(scene, camera);
    towers.forEach(({ tower }, i) => {
      tower.getWorldPosition(spot);
      const near = spot.z / RING;
      spot.y = 2.25;
      spot.project(camera);
      const half = labels[i].offsetWidth / 2 + 6;
      const x = Math.min(width - half, Math.max(half, ((spot.x + 1) / 2) * width));
      labels[i].style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${(((1 - spot.y) / 2) * height).toFixed(1)}px)`;
      labels[i].style.zIndex = String(Math.round((near + 1) * 10) + 1);
    });
  };
  const loop = (now: number) => {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (moving) step(dt);
    if (Math.abs(spin) > 0.0005) { yaw += spin; spin *= 0.94; }
    draw();
    if (visible && (moving || Math.abs(spin) > 0.0005)) frame = requestAnimationFrame(loop);
  };
  const wake = () => { if (!frame && visible) { last = performance.now(); frame = requestAnimationFrame(loop); } };

  // Drag to turn. A press that does not move opens the tower under it.
  let drag: { x: number; y: number; moved: number } | null = null;
  const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; spin = 0; };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
    spin = dx * 0.0045;
    yaw += spin;
    if (e.pointerType === 'mouse') pitch = Math.min(0.95, Math.max(0.12, pitch + dy * 0.003));
    wake();
  };
  const ray = new Raycaster();
  const up = (e: PointerEvent) => {
    if (drag && drag.moved < 6 && e.target === canvas) {
      const box = canvas.getBoundingClientRect();
      ray.setFromCamera(new Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2), camera);
      const hit = ray.intersectObjects(towers.flatMap((t) => t.floors), false)[0];
      if (hit) onOpen(hit.object.userData.tower);
    }
    drag = null;
  };
  const cancel = () => { drag = null; };
  canvas.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', cancel);

  const resize = new ResizeObserver(() => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  });
  resize.observe(canvas);
  const watch = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  watch.observe(canvas);
  messages.forEach(placeMessage);
  wake();

  let levels: number[] = [];
  const paint = () => {
    towers.forEach(({ floors }, i) => floors.forEach((floor, f) => {
      const on = f < Math.ceil((levels[i] ?? 0) * FLOORS);
      floor.material.color.copy(on ? BLUE : DARK);
      floor.material.emissive.copy(BLUE);
      floor.material.emissiveIntensity = (on ? 0.55 : 0) + (lit === i ? 0.35 : 0);
    }));
    wake();
  };

  return {
    setLevels(next) { levels = next; paint(); },
    setMoving(next) { moving = next; wake(); },
    highlight(index) { lit = index; paint(); },
    dispose() {
      cancelAnimationFrame(frame);
      visible = false;
      resize.disconnect();
      watch.disconnect();
      canvas.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      scene.traverse((item) => {
        const { geometry, material } = item as Mesh;
        geometry?.dispose();
        for (const m of [material].flat()) m?.dispose();
      });
      renderer.dispose();
    },
  };
}

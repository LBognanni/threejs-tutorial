window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   15 — CAPSTONE: BUILD A GAME
   ============================================================ */
{
  part: 4,
  title: "Capstone: Hyperlane Runner",
  tagline: "Everything in one build: a complete dodge-runner with difficulty ramp, scoring, collisions, and restart.",
  blocks: [
    { content: (
      <>
      <h3>The build</h3>
      <p>Time to assemble all fifteen tutorials into one game. <strong>Hyperlane Runner:</strong> you pilot a ship down an endless neon corridor. Obstacles rush at you, faster and faster. Dodge with <strong>A/D or ←/→</strong>. Survive for score; one hit ends the run; <strong>Space</strong> restarts.</p>
      <p>Every system inside is one you've already built:</p>
      <ul>
        <li>Fog + tiled grid floor for endless depth — Tutorial 6</li>
        <li>Velocity-based movement with lean — Tutorial 12</li>
        <li>Pooled obstacles recycled past the camera — Tutorial 13</li>
        <li>Box-ish distance collision — Tutorial 13</li>
        <li>State machine + HUD overlay — Tutorial 14</li>
        <li>Delta-time everywhere, so it plays identically on every monitor — Tutorial 9</li>
      </ul>
      <p><strong>Click the viewport to focus it</strong>, then press Space. Good luck.</p>
      </>
    ),
      code: `// HYPERLANE RUNNER — a complete game ------------------------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0d12);
scene.fog = new THREE.Fog(0x0a0d12, 10, 42);

const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 120);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

container.style.position = "relative";
const hud = document.createElement("div");
hud.style.cssText = "position:absolute;top:10px;left:0;right:0;text-align:center;" +
  "color:#dee4ee;font:600 15px ui-monospace,monospace;pointer-events:none;" +
  "text-shadow:0 2px 8px #000;white-space:pre-line;";
container.appendChild(hud);

// world ------------------------------------------------------
scene.add(new THREE.AmbientLight(0xffffff, 0.3));
const sun = new THREE.DirectionalLight(0xffffff, 0.9);
sun.position.set(3, 8, 4);
scene.add(sun);

const tile = document.createElement("canvas");
tile.width = tile.height = 64;
const tctx = tile.getContext("2d");
tctx.fillStyle = "#0d1118"; tctx.fillRect(0, 0, 64, 64);
tctx.strokeStyle = "#1f3c5e"; tctx.lineWidth = 2;
tctx.strokeRect(1, 1, 62, 62);
const gridTex = new THREE.CanvasTexture(tile);
gridTex.wrapS = gridTex.wrapT = THREE.RepeatWrapping;
gridTex.repeat.set(8, 60);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(16, 120),
  new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.9 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.z = -40;
scene.add(floor);

const wallMat = new THREE.MeshStandardMaterial({
  color: 0x111722, emissive: 0x0a2038, roughness: 0.6 });
for (const side of [-1, 1]) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2, 120), wallMat);
  wall.position.set(side * 8, 1, -40);
  scene.add(wall);
}

// player -----------------------------------------------------
const ship = new THREE.Mesh(
  new THREE.ConeGeometry(0.45, 1.3, 4),
  new THREE.MeshStandardMaterial({
    color: 0x62a8ff, emissive: 0x123a66, roughness: 0.3, flatShading: true })
);
ship.rotation.x = -Math.PI / 2;   // nose forward
ship.position.y = 0.5;
const shipRig = new THREE.Group(); // rig handles lean, mesh keeps its own tilt
shipRig.add(ship);
scene.add(shipRig);

// obstacle pool ----------------------------------------------
const obstacles = [];
const obMat = new THREE.MeshStandardMaterial({
  color: 0xff5252, emissive: 0x551111, roughness: 0.5, flatShading: true });
for (let i = 0; i < 14; i++) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.4), obMat);
  o.visible = false;
  scene.add(o);
  obstacles.push(o);
}
function spawn(o, z) {
  o.visible = true;
  o.position.set((Math.random() - 0.5) * 13, 0.7, z);
  o.rotation.set(Math.random() * 3, Math.random() * 3, 0);
}

// input ------------------------------------------------------
const keys = {};
container.tabIndex = 0;
container.focus();
container.addEventListener("keydown", (e) => { keys[e.code] = true; e.preventDefault(); });
container.addEventListener("keyup",   (e) => { keys[e.code] = false; });
container.addEventListener("pointerdown", () => container.focus());

// game state -------------------------------------------------
let state, score, best = 0, speed, vx;

function reset() {
  state = "ready";
  score = 0; speed = 14; vx = 0;
  shipRig.position.set(0, 0, 0);
  obstacles.forEach((o, i) => spawn(o, -20 - i * 6));
  hud.textContent = "HYPERLANE RUNNER\\nclick the viewport, then press SPACE";
}
function gameOver() {
  state = "over";
  best = Math.max(best, score);
  hud.textContent = "CRASHED — score " + Math.floor(score) +
    "  (best " + Math.floor(best) + ")\\npress SPACE to fly again";
}
reset();

// loop -------------------------------------------------------
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (state !== "playing" && keys["Space"]) {
    if (state === "over") reset();
    state = "playing";
  }

  if (state === "playing") {
    score += dt * 10;
    speed += dt * 0.6;                    // difficulty ramp
    hud.textContent = "SCORE " + Math.floor(score);

    // steer (tutorial 12)
    const ACCEL = 60, FRICTION = 0.90;
    if (keys["KeyA"] || keys["ArrowLeft"])  vx -= ACCEL * dt;
    if (keys["KeyD"] || keys["ArrowRight"]) vx += ACCEL * dt;
    vx *= FRICTION;
    shipRig.position.x = Math.max(-6.8, Math.min(6.8, shipRig.position.x + vx * dt));
    shipRig.rotation.z = -vx * 0.05;      // lean

    for (const o of obstacles) {
      o.position.z += speed * dt;         // world moves toward you
      o.rotation.x += dt; o.rotation.y += dt * 1.3;

      if (o.position.z > 4) spawn(o, -60 - Math.random() * 20); // recycle

      // box-ish collision (tutorial 13)
      const dx = Math.abs(o.position.x - shipRig.position.x);
      const dz = Math.abs(o.position.z - 0);
      if (dx < 1.0 && dz < 1.0) gameOver();
    }

    gridTex.offset.y -= speed * dt * 0.05; // scroll the floor texture
  }

  // camera + idle hover (always runs)
  ship.position.y = 0.5 + Math.sin(clock.getElapsedTime() * 3) * 0.06;
  camera.position.lerp(
    new THREE.Vector3(shipRig.position.x * 0.6, 2.6, 5.5), 0.1);
  camera.lookAt(shipRig.position.x * 0.8, 0.6, -4);

  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Where to go from here</h3>
      <p>You now hold the complete core of three.js: the scene/camera/renderer triad, meshes built from geometries and materials, lights and shadows, the scene graph, frame-rate-independent animation, picking, input, and the architecture of a real game loop. From here, the road branches:</p>
      <ul>
        <li><strong>The official examples</strong> — threejs.org hosts hundreds of live demos with source. It's the single best way to learn what's possible.</li>
        <li><strong>OrbitControls and friends</strong> — the add-ons library ships polished versions of the controls you hand-rolled here, plus FlyControls, PointerLockControls (first-person), and more.</li>
        <li><strong>Loading real assets</strong> — <code>GLTFLoader</code> brings in models from Blender or asset stores. The glTF format is the JPEG of 3D.</li>
        <li><strong>Real physics</strong> — when distance checks stop being enough, Rapier and cannon-es bolt onto three.js cleanly.</li>
        <li><strong>Post-processing</strong> — bloom, depth of field, and film grain via <code>EffectComposer</code> are what give the "neon" games their glow.</li>
        <li><strong>React Three Fiber</strong> — since you like React: R3F expresses entire three.js scenes as JSX components, and it's wonderful.</li>
      </ul>
      <p>Most importantly: pick a small game and ship it. A pong clone you finish teaches more than an MMO you abandon. You have everything you need — go build.</p>
      </>
    )},
  ],
},
);

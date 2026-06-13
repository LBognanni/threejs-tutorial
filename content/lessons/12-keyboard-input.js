window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   12 — KEYBOARD INPUT & MOVEMENT
   ============================================================ */
{
  part: 3,
  title: "Keyboard Input & Movement",
  tagline: "WASD movement done right: key-state tracking, velocity, and acceleration instead of teleporting.",
  blocks: [
    { content: (
      <>
      <h3>Track state, don't react to events</h3>
      <p>The naive approach — move the player inside the <code>keydown</code> handler — feels terrible: there's a stutter from key-repeat delay, and diagonal movement (two keys) doesn't work. The professional pattern:</p>
      <ul>
        <li><code>keydown</code> sets <code>keys["KeyW"] = true</code>; <code>keyup</code> sets it false. Handlers <em>only record state</em>.</li>
        <li>The animation loop reads the state every frame and moves the player by <code>speed × dt</code>.</li>
      </ul>
      <p>One sandbox note: keyboard events go to the focused element, so <strong>click the viewport first</strong>, then drive with <strong>WASD or arrow keys</strong>. (In a full-page game you'd listen on <code>window</code> and skip the focus dance.)</p>
      <div className="tip"><b>Try this</b>Hold W and D together — smooth diagonals, no extra code. Then double <code>SPEED</code> and watch the grid fly by; the floor texture is what makes the motion readable.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);
scene.fog = new THREE.Fog(0x0c0f14, 6, 18);

const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(3, 6, 4);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.25));

scene.add(new THREE.GridHelper(40, 80, 0x2c3a52, 0x1b2330));

const player = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 0.8, 0.8),
  new THREE.MeshStandardMaterial({ color: 0xffb454, roughness: 0.4 })
);
player.position.y = 0.4;
scene.add(player);

// 1) Handlers only record which keys are down ---------------
const keys = {};
container.tabIndex = 0;          // make the viewport focusable
container.focus();
container.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  e.preventDefault();            // stop arrows scrolling the page
});
container.addEventListener("keyup", (e) => { keys[e.code] = false; });

// 2) The loop turns state into motion -----------------------
const SPEED = 4;                 // units per second
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();

  if (keys["KeyW"] || keys["ArrowUp"])    player.position.z -= SPEED * dt;
  if (keys["KeyS"] || keys["ArrowDown"])  player.position.z += SPEED * dt;
  if (keys["KeyA"] || keys["ArrowLeft"])  player.position.x -= SPEED * dt;
  if (keys["KeyD"] || keys["ArrowRight"]) player.position.x += SPEED * dt;

  // camera follows from behind and above
  camera.position.set(
    player.position.x, 4, player.position.z + 6
  );
  camera.lookAt(player.position);

  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Acceleration makes it feel alive</h3>
      <p>Direct position changes start and stop instantly — functional, but dead. Real objects have <strong>momentum</strong>. The upgrade: keys steer a <em>velocity</em> vector instead of the position. Each frame we accelerate toward the input direction, apply friction, then add velocity to position. Three small equations, and suddenly the cube banks, drifts, and glides to a stop like it has mass.</p>
      <p>This is the heart of "game feel" — most of what separates a satisfying character from a clunky one is exactly this tuning of acceleration vs. friction. Click the viewport, then drive.</p>
      <div className="tip"><b>Try this</b>Ice level: <code>FRICTION = 0.99</code>. Sticky mud: <code>0.8</code>. Then triple <code>ACCEL</code> for a sports car. The lean effect at the end sells the physics — comment it out and feel the difference.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);
scene.fog = new THREE.Fog(0x0c0f14, 6, 18);

const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(3, 6, 4);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.25));
scene.add(new THREE.GridHelper(40, 80, 0x2c3a52, 0x1b2330));

const player = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 0.5, 1.2),   // a little car-ish
  new THREE.MeshStandardMaterial({ color: 0x7bd88f, roughness: 0.4 })
);
player.position.y = 0.25;
scene.add(player);

const keys = {};
container.tabIndex = 0;
container.focus();
container.addEventListener("keydown", (e) => { keys[e.code] = true; e.preventDefault(); });
container.addEventListener("keyup",   (e) => { keys[e.code] = false; });

// Physics state ---------------------------------------------
const velocity = new THREE.Vector3();
const ACCEL = 18;        // how hard keys push (units/sec^2)
const FRICTION = 0.92;   // velocity kept each frame (0..1)
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();

  // input -> acceleration
  if (keys["KeyW"] || keys["ArrowUp"])    velocity.z -= ACCEL * dt;
  if (keys["KeyS"] || keys["ArrowDown"])  velocity.z += ACCEL * dt;
  if (keys["KeyA"] || keys["ArrowLeft"])  velocity.x -= ACCEL * dt;
  if (keys["KeyD"] || keys["ArrowRight"]) velocity.x += ACCEL * dt;

  velocity.multiplyScalar(FRICTION);              // drag
  player.position.addScaledVector(velocity, dt);  // move

  // lean into the motion: pure cosmetics, huge feel
  player.rotation.z = -velocity.x * 0.04;
  player.rotation.x =  velocity.z * 0.04;

  camera.position.lerp(new THREE.Vector3(
    player.position.x, 4.5, player.position.z + 6.5), 0.08);
  camera.lookAt(player.position);

  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

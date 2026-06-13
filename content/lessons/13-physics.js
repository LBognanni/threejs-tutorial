window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   13 — GAME PHYSICS, LITE
   ============================================================ */
{
  part: 4,
  title: "Game Physics, Lite",
  tagline: "You don't need a physics engine for most games — gravity, bounce, and collision checks fit in a dozen lines.",
  blocks: [
    { content: (
      <>
      <h3>Gravity and bounce</h3>
      <p>Real physics engines (Cannon, Rapier, Ammo) are great — and overkill for a huge share of games. Arcade physics is three lines per frame:</p>
      <ul>
        <li><strong>Accelerate:</strong> <code>velocityY -= GRAVITY * dt</code></li>
        <li><strong>Move:</strong> <code>position.y += velocityY * dt</code></li>
        <li><strong>Collide:</strong> if below the floor, clamp to the floor and flip the velocity, multiplied by a <em>restitution</em> factor (how bouncy).</li>
      </ul>
      <p>Restitution below 1 means every bounce loses energy, so the balls settle naturally. The squash on impact is fake — pure scale animation — but it sells the weight more than the math does.</p>
      <div className="tip"><b>Try this</b>Moon gravity: <code>GRAVITY = 2.5</code>. Superballs: <code>REST = 0.95</code>. Dead tennis balls: <code>0.4</code>.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 2.5, 8);
camera.lookAt(0, 1.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(4, 8, 4);
sun.castShadow = true;
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.25));

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({ color: 0x1a212c, roughness: 1 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Balls with per-ball physics state -------------------------
const GRAVITY = 14, REST = 0.78; // restitution: bounce energy kept
const balls = [];
const colors = [0xff6b6b, 0x7bd88f, 0x62a8ff, 0xffb454];

for (let i = 0; i < 4; i++) {
  const r = 0.3 + Math.random() * 0.2;
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(r, 24, 12),
    new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.35 })
  );
  ball.castShadow = true;
  ball.position.set((i - 1.5) * 1.7, 3 + i * 0.8, 0);
  ball.userData = { vy: 0, r };
  scene.add(ball);
  balls.push(ball);
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05); // clamp huge gaps

  for (const b of balls) {
    const d = b.userData;
    d.vy -= GRAVITY * dt;            // 1. accelerate
    b.position.y += d.vy * dt;       // 2. move

    if (b.position.y < d.r) {        // 3. collide with floor
      b.position.y = d.r;
      d.vy = -d.vy * REST;           // bounce, losing energy
      if (Math.abs(d.vy) < 0.4) d.vy = 8 + Math.random() * 3; // re-kick
      b.scale.set(1.25, 0.7, 1.25);  // squash!
    }
    b.scale.lerp(new THREE.Vector3(1, 1, 1), 0.15); // recover shape
  }
  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Collision detection: distance checks</h3>
      <p>For spheres, collision detection is one line: <em>two spheres touch when the distance between centers is less than the sum of their radii</em>. <code>distanceTo</code> does the measuring. (For boxes, the equivalent cheap test is the axis-aligned bounding box — we'll use a version of it in the final game.)</p>
      <p>This demo is secretly your first complete game mechanic: move the paddle with your mouse, catch the falling orbs, score goes up. Catching an orb just teleports it back to the top — <strong>object pooling</strong>: recycling instead of creating/destroying, which keeps the frame rate steady. The score lives in a plain HTML <code>&lt;div&gt;</code> floated over the canvas — the standard way to do game UI.</p>
      <div className="tip"><b>Try this</b>Shrink the paddle radius from <code>0.9</code> to <code>0.5</code> for hard mode, or speed the orbs up. You're tuning game difficulty now, not learning an API.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 0, 9);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// HTML overlay for the score --------------------------------
container.style.position = "relative";
const hud = document.createElement("div");
hud.style.cssText = "position:absolute;top:10px;left:14px;color:#dee4ee;" +
  "font:600 14px ui-monospace,monospace;pointer-events:none;";
hud.textContent = "CAUGHT: 0";
container.appendChild(hud);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(2, 5, 5);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.3));

// Paddle follows the mouse ----------------------------------
const paddle = new THREE.Mesh(
  new THREE.SphereGeometry(0.9, 32, 16),
  new THREE.MeshStandardMaterial({ color: 0x62a8ff, roughness: 0.3 })
);
paddle.position.y = -2.6;
scene.add(paddle);

renderer.domElement.addEventListener("pointermove", (e) => {
  const rect = renderer.domElement.getBoundingClientRect();
  const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  paddle.position.x = ndcX * 5.5; // map -1..1 to world units
});

// A pool of falling orbs ------------------------------------
const orbs = [];
for (let i = 0; i < 6; i++) {
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 20, 10),
    new THREE.MeshStandardMaterial({ color: 0xffb454, roughness: 0.4 })
  );
  orb.userData.speed = 2 + Math.random() * 2;
  orb.position.set((Math.random() - 0.5) * 10, 4 + i * 1.5, 0);
  scene.add(orb);
  orbs.push(orb);
}

const recycle = (orb) => {
  orb.position.set((Math.random() - 0.5) * 10, 4.5, 0);
  orb.userData.speed = 2 + Math.random() * 2.5;
};

let caught = 0;
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  for (const orb of orbs) {
    orb.position.y -= orb.userData.speed * dt;

    // sphere vs sphere: distance < sum of radii
    if (orb.position.distanceTo(paddle.position) < 0.3 + 0.9) {
      caught++;
      hud.textContent = "CAUGHT: " + caught;
      recycle(orb);
    }
    if (orb.position.y < -4) recycle(orb); // missed
  }
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

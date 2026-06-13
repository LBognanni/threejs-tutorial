window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   09 — THE ANIMATION LOOP & TIME
   ============================================================ */
{
  part: 2,
  title: "The Animation Loop & Time",
  tagline: "Frame-rate independence, THREE.Clock, and smooth motion with lerp — the difference between amateur and professional movement.",
  blocks: [
    { content: (
      <>
      <h3>The frame-rate trap</h3>
      <p>So far we've animated with <code>rotation.y += 0.01</code> — a fixed step <em>per frame</em>. Here's the trap: <code>requestAnimationFrame</code> runs at the display's refresh rate. On a 60 Hz laptop that's 60 steps per second; on a 144 Hz gaming monitor it's 144. The same code runs <strong>2.4× faster</strong> on the second machine.</p>
      <p>The fix is to measure the real time elapsed since the last frame — the <strong>delta time</strong> — and scale all motion by it. Instead of "0.01 per frame," you write "0.6 per <em>second</em>," and every machine agrees on what a second is. <code>THREE.Clock</code> does the bookkeeping: <code>clock.getDelta()</code> returns seconds since the last call, and <code>clock.getElapsedTime()</code> returns seconds since the start — perfect for feeding into <code>Math.sin</code> for oscillation.</p>
      </>
    )},
    { content: (
      <>
      <h3>Delta time in practice</h3>
      <p>Both knots below complete one turn in the same wall-clock time on any monitor, because their speeds are defined per second and multiplied by <code>dt</code>. The bobbing motion uses elapsed time inside a sine wave — a pattern you'll reuse hundreds of times: <code>base + Math.sin(elapsed * frequency) * amplitude</code>.</p>
      <div className="tip"><b>Try this</b>Define speeds at the top and tweak: a <code>SPIN = Math.PI</code> means exactly half a turn per second. Change the bob frequency from 2 to 8 for a nervous jitter.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.z = 5.5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(2, 4, 3);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.2));

const mat = new THREE.MeshStandardMaterial({ color: 0x62a8ff, roughness: 0.35 });
const a = new THREE.Mesh(new THREE.TorusKnotGeometry(0.5, 0.18, 96, 16), mat);
const b = a.clone();
a.position.x = -1.7;
b.position.x =  1.7;
scene.add(a, b);

// Speeds defined PER SECOND, not per frame ------------------
const SPIN_A = Math.PI * 0.5;  // half a turn every 2 seconds
const SPIN_B = Math.PI * 1.5;  // 3x faster
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = clock.getDelta();          // seconds since last frame
  const t  = clock.getElapsedTime();    // seconds since start

  a.rotation.y += SPIN_A * dt;          // frame-rate independent
  b.rotation.y += SPIN_B * dt;

  // oscillation: base + sin(time * frequency) * amplitude
  a.position.y = Math.sin(t * 2) * 0.8;
  b.position.y = Math.sin(t * 2 + Math.PI) * 0.8; // opposite phase

  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Smooth pursuit with lerp</h3>
      <p>Snapping an object instantly to a target looks robotic. The pro move is <strong>lerp</strong> (linear interpolation): every frame, move a fraction of the remaining distance toward the target. The object starts fast and eases in as it arrives — built-in deceleration with one line: <code>position.lerp(target, factor)</code>.</p>
      <p>Below, a sphere chases a target that teleports to a random spot every 1.5 seconds. The ghost cube shows the raw target; the sphere shows the lerped pursuit. This exact pattern drives camera follows, enemy steering, and UI easing in real games.</p>
      <div className="tip"><b>Try this</b>Raise the lerp factor to <code>0.35</code> for a twitchy chase, or drop it to <code>0.02</code> for a lazy drift. (For perfect frame-rate independence you'd scale this by dt too — a good exercise.)</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.z = 7;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(2, 4, 3);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.2));

const chaser = new THREE.Mesh(
  new THREE.SphereGeometry(0.45, 32, 16),
  new THREE.MeshStandardMaterial({ color: 0x7bd88f, roughness: 0.3 })
);
const ghost = new THREE.Mesh(
  new THREE.BoxGeometry(0.5, 0.5, 0.5),
  new THREE.MeshBasicMaterial({ color: 0xff6b6b, wireframe: true })
);
scene.add(chaser, ghost);

const target = new THREE.Vector3();

function pickNewTarget() {
  target.set(
    (Math.random() - 0.5) * 6,
    (Math.random() - 0.5) * 3.5,
    (Math.random() - 0.5) * 2
  );
  ghost.position.copy(target);
}
pickNewTarget();
setInterval(pickNewTarget, 1500);

function animate() {
  requestAnimationFrame(animate);

  // every frame: close 8% of the remaining gap
  chaser.position.lerp(target, 0.08);

  ghost.rotation.y += 0.02;
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

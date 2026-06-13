window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   10 — CAMERAS & CONTROLS
   ============================================================ */
{
  part: 2,
  title: "Cameras & Controls",
  tagline: "What FOV really does, and building your own orbit controls from scratch with spherical coordinates.",
  blocks: [
    { content: (
      <>
      <h3>The lens: field of view</h3>
      <p><code>PerspectiveCamera(fov, aspect, near, far)</code> — four numbers that define a viewing pyramid (the <em>frustum</em>). Anything inside gets drawn; anything outside is skipped.</p>
      <ul>
        <li><strong>fov</strong> — vertical angle of the lens. ~45–60° feels natural; 100°+ is a fisheye; 15° is a telephoto.</li>
        <li><strong>aspect</strong> — width / height of your canvas. Get this wrong and everything stretches.</li>
        <li><strong>near / far</strong> — clipping distances. Keep the ratio sane (0.1 to 100, not 0.00001 to 9999999) or distant surfaces will flicker (<em>z-fighting</em>).</li>
      </ul>
      <p>Below, the FOV breathes between 25° and 95° while the camera stays bolted in place — watch how it reads as a dolly zoom. After changing fov you must call <code>camera.updateProjectionMatrix()</code>. (There's also <code>OrthographicCamera</code>, with no perspective at all — the look of SimCity and CAD software.)</p>
      <div className="tip"><b>Try this</b>Pin <code>camera.fov = 15</code> (delete the breathing lines) and move the camera back to <code>z = 14</code>: same framing, totally different feel. That's the telephoto compression effect from cinema.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);
scene.fog = new THREE.Fog(0x0c0f14, 8, 22);

const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
camera.position.set(0, 1.5, 6);
camera.lookAt(0, 0.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(3, 5, 4);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.2));

// A corridor of columns gives the lens something to distort
const mat = new THREE.MeshStandardMaterial({ color: 0x8fa3c0, roughness: 0.6 });
for (let i = 0; i < 10; i++) {
  const col = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.4, 0.5), mat);
  col.position.set(i % 2 ? 1.6 : -1.6, 1.2, -i * 2);
  scene.add(col);
}
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.MeshStandardMaterial({ color: 0x161c26, roughness: 1 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);

  // breathe the field of view between 25 and 95 degrees
  camera.fov = 60 + Math.sin(clock.getElapsedTime() * 0.7) * 35;
  camera.updateProjectionMatrix(); // required after changing fov

  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Build your own orbit controls</h3>
      <p>The most common camera rig in all of three.js is the <strong>orbit</strong>: the camera circles a target, dragged by the mouse. three.js ships an <code>OrbitControls</code> add-on, but building a minimal one yourself teaches you exactly how cameras move — and it's only ~25 lines.</p>
      <p>The trick is <strong>spherical coordinates</strong>: instead of storing x/y/z, store a radius (distance), <em>theta</em> (horizontal angle), and <em>phi</em> (vertical angle). Dragging changes the angles, scrolling changes the radius, and <code>setFromSphericalCoords</code> converts back to a position. <strong>Drag the viewport. Scroll to zoom.</strong></p>
      <div className="tip"><b>Try this</b>Remove the <code>phi</code> clamp and drag past the top — the camera flips at the pole. That clamp is in every orbit implementation for a reason.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(3, 5, 4);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.25));

// Something worth orbiting ----------------------------------
const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.7, 0.24, 128, 24),
  new THREE.MeshStandardMaterial({ color: 0x62a8ff, roughness: 0.3 })
);
scene.add(knot);
scene.add(new THREE.GridHelper(8, 16, 0x2c3a52, 0x1b2330));

// Orbit state: spherical coordinates ------------------------
let radius = 5, theta = 0.7, phi = 1.15;
let dragging = false, lastX = 0, lastY = 0;
const el = renderer.domElement;

el.style.cursor = "grab";
el.addEventListener("pointerdown", (e) => {
  dragging = true; lastX = e.clientX; lastY = e.clientY;
  el.setPointerCapture(e.pointerId);
});
el.addEventListener("pointerup", () => { dragging = false; });
el.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  theta -= (e.clientX - lastX) * 0.006;   // horizontal drag
  phi   -= (e.clientY - lastY) * 0.006;   // vertical drag
  phi = Math.max(0.15, Math.min(Math.PI - 0.15, phi)); // pole clamp
  lastX = e.clientX; lastY = e.clientY;
});
el.addEventListener("wheel", (e) => {
  e.preventDefault();
  radius = Math.max(2, Math.min(12, radius + e.deltaY * 0.005));
}, { passive: false });

function animate() {
  requestAnimationFrame(animate);
  camera.position.setFromSphericalCoords(radius, phi, theta);
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

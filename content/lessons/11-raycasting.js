window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   11 — PICKING WITH RAYCASTING
   ============================================================ */
{
  part: 3,
  title: "Picking with Raycasting",
  tagline: "How a 2D mouse click selects a 3D object: shoot a ray from the camera and see what it hits.",
  blocks: [
    { content: (
      <>
      <h3>From pixel to ray</h3>
      <p>The mouse lives in 2D; your objects live in 3D. The bridge is the <strong>Raycaster</strong>: from the mouse position on screen, shoot an invisible ray out of the camera into the scene, and ask which objects it intersects.</p>
      <p>The only fiddly part is coordinates. Raycaster wants <strong>Normalized Device Coordinates</strong>: x and y from −1 to +1, with y pointing <em>up</em>. The conversion from pixel coordinates is two lines, and it must be relative to the canvas — using raw <code>clientX/Y</code> against the whole page is the classic picking bug.</p>
      <p>Move your mouse over the viewport: the cube under the cursor lights up. <code>intersectObjects</code> returns hits sorted nearest-first, so <code>hits[0]</code> is the object in front.</p>
      <div className="tip"><b>Try this</b>Tilt the camera: <code>camera.position.set(4, 5, 7)</code>. Picking still works perfectly — the ray math accounts for any camera angle for free.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 3.5, 8);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(3, 6, 4);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.25));

// A 4x3 grid of cubes to pick from --------------------------
const cubes = [];
for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 4; c++) {
    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0x3a4a63, roughness: 0.5 })
    );
    cube.position.set((c - 1.5) * 1.6, 0.5, (r - 1) * 1.6);
    scene.add(cube);
    cubes.push(cube);
  }
}

// Raycasting setup ------------------------------------------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(-99, -99); // offscreen until first move

renderer.domElement.addEventListener("pointermove", (e) => {
  const rect = renderer.domElement.getBoundingClientRect();
  // pixel coords -> Normalized Device Coordinates (-1..+1)
  pointer.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
  pointer.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;
});

let hovered = null;
function animate() {
  requestAnimationFrame(animate);

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(cubes);

  if (hovered) hovered.material.color.set(0x3a4a63);   // restore old
  hovered = hits.length ? hits[0].object : null;        // nearest hit
  if (hovered) hovered.material.color.set(0xffb454);   // highlight new

  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Click to act</h3>
      <p>Hover is just the start — the same ray answers clicks. Here, clicking a sphere "pops" it: an instant scale-up, then a lerp back to normal size, plus a permanent color shift. Notice the pattern: the <em>event handler only records what happened</em> (sets the pop scale), and the <em>animation loop does the smoothing</em>. Keeping input and animation separate like this is a habit that pays off enormously in game code.</p>
      <p>One more detail: <code>intersectObjects(spheres)</code> takes a specific list. In a real game you pass only clickable things — not the floor, sky, and particles — both for speed and for correctness.</p>
      <div className="tip"><b>Try this</b>Make clicks destructive: <code>scene.remove(hit)</code> and drop it from the <code>spheres</code> array. Congratulations, that's the core of a whack-a-mole game.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 1, 7);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(2, 5, 4);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.25));

const spheres = [];
const palette = [0xff6b6b, 0x7bd88f, 0x62a8ff, 0xffb454, 0xc792ea];
for (let i = 0; i < 9; i++) {
  const s = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 32, 16),
    new THREE.MeshStandardMaterial({ color: 0x44506a, roughness: 0.4 })
  );
  s.position.set((i % 3 - 1) * 2, (Math.floor(i / 3) - 1) * 1.8, 0);
  s.userData.clicks = 0;     // userData: your own stash on any object
  scene.add(s);
  spheres.push(s);
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener("pointerdown", (e) => {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x =  ((e.clientX - rect.left) / rect.width)  * 2 - 1;
  pointer.y = -((e.clientY - rect.top)  / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(spheres);
  if (!hits.length) return;

  const ball = hits[0].object;
  ball.userData.clicks += 1;
  ball.material.color.set(palette[ball.userData.clicks % palette.length]);
  ball.scale.setScalar(1.6);   // instant pop; the loop eases it back
});

const ONE = new THREE.Vector3(1, 1, 1);
function animate() {
  requestAnimationFrame(animate);
  for (const s of spheres) s.scale.lerp(ONE, 0.12); // ease back to 1
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

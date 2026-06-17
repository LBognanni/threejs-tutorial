window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   02 — YOUR FIRST SCENE
   ============================================================ */
{
  part: 0,
  title: "Your First Scene",
  tagline: "Scene, camera, renderer, and one glorious cube — the hello world of 3D graphics.",
  blocks: [
    { content: (
      <>
      <h3>Hello, cube</h3>
      <p>The code below is the complete recipe. We create the <strong>scene</strong>, position a <strong>camera</strong> slightly up and back so it looks at the origin, create a <strong>renderer</strong> and attach its canvas to the page, add one object, and render a single frame.</p>
      <p>The object is a <code>Mesh</code> — the fundamental visible thing in three.js. A mesh combines a <strong>geometry</strong> (the shape: where the vertices are) with a <strong>material</strong> (the surface: what color/shininess the triangles are painted with). Here we use <code>MeshNormalMaterial</code>, a debug material that colors each face by its facing direction and needs no lights — perfect for a first scene.</p>
      <div className="tip"><b>Try this</b>Move the camera: change <code>camera.position.set(2, 2, 4)</code> to <code>(0, 5, 0.01)</code> for a top-down view. Make the cube wider: <code>BoxGeometry(3, 0.5, 1)</code>. Re-run after each change.</div>
      </>
    ),
      code: `// The three essentials -----------------------------------

// 1. A scene: the container for everything visible.
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

// 2. A camera: PerspectiveCamera(fov, aspect, near, far).
//    fov is the vertical field of view in degrees.
const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
camera.position.set(2, 2, 4);   // up and back a little
camera.lookAt(0, 0, 0);         // aim at the origin

// 3. A renderer: draws onto a <canvas> element.
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// A mesh = geometry (shape) + material (surface) -----------
const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
const material = new THREE.MeshNormalMaterial();
const cube = new THREE.Mesh(geometry, material);
scene.add(cube);

// Draw exactly one frame:
// "renderer, draw the scene as seen by the camera."
renderer.render(scene, camera);`
    },
    { content: (
      <>
      <h3>Bringing it to life</h3>
      <p>One frame is a photograph. For motion, we redraw the scene many times per second. The browser gives us <code>requestAnimationFrame(fn)</code>: "call <code>fn</code> right before the next screen repaint" — typically 60 times per second. By having the function request itself again, we get a loop that's perfectly synced to the display.</p>
      <p>Between renders we mutate the scene. Here we nudge the cube's <code>rotation</code> each frame (rotations are in <strong>radians</strong> — <code>Math.PI</code> is half a turn). We'll study the animation loop properly in Part 3; for now, enjoy the spin.</p>
      <div className="tip"><b>Try this</b>Add <code>cube.position.x = Math.sin(Date.now() * 0.001);</code> inside <code>animate()</code> to make it slide side to side. Then try changing rotation speeds.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
camera.position.z = 4;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 1.5, 1.5),
  new THREE.MeshNormalMaterial()
);
scene.add(cube);

// The animation loop ---------------------------------------
function animate() {
  requestAnimationFrame(animate); // schedule the next frame

  cube.rotation.x += 0.010;       // mutate the scene...
  cube.rotation.y += 0.016;

  renderer.render(scene, camera); // ...then draw it
}
animate(); // kick it off`
    },
    { content: (
      <>
      <h3>Frame-rate independence: THREE.Clock</h3>
      <p>The loop above ties speed to frame rate — <code>+= 0.010</code> per frame spins twice as fast on a 120Hz screen as a 60Hz one. A <code>THREE.Clock</code> tracks real elapsed time so motion stays consistent everywhere.</p>
      <p><code>clock.getDelta()</code> returns the seconds since the last call (the <strong>delta time</strong>) and resets the clock's internal timer. Multiply a speed in units-per-second by delta instead of using a hardcoded increment.</p>
      <div className="tip"><b>Try this</b>Throttle your browser's frame rate (devtools performance panel) and see the spin speed change in the previous example, and remain the same in this one.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
camera.position.z = 4;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 1.5, 1.5),
  new THREE.MeshNormalMaterial()
);
scene.add(cube);

// Clock tracks real elapsed time between frames -------------
const clock = new THREE.Clock();
const speed = 1.0; // radians per second, independent of frame rate

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta(); // seconds since last frame
  cube.rotation.x += speed * delta;
  cube.rotation.y += (speed * 1.6) * delta;

  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>The vocabulary so far</h3>
      <p>You now know the skeleton of every three.js program:</p>
      <ul>
        <li><code>Scene</code> holds objects. You put things in it with <code>scene.add(thing)</code>.</li>
        <li><code>PerspectiveCamera</code> sees the world the way your eye does — distant things look smaller.</li>
        <li><code>WebGLRenderer</code> owns a canvas and draws frames with <code>renderer.render(scene, camera)</code>.</li>
        <li><code>Mesh = Geometry + Material</code>. Shape plus surface.</li>
        <li>An <strong>animation loop</strong> mutates the scene and re-renders, once per display refresh.</li>
        <li><code>THREE.Clock</code> + <code>getDelta()</code> measure real elapsed time, so motion stays consistent regardless of frame rate.</li>
      </ul>
      <p>Next, we go shopping for shapes.</p>
      </>
    )},
  ],
}
);

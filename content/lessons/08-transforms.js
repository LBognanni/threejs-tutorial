window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   08 — TRANSFORMS & THE SCENE GRAPH
   ============================================================ */
{
  part: 2,
  title: "Transforms & the Scene Graph",
  tagline: "Position, rotation, scale — and the parent-child hierarchy that makes complex motion simple.",
  blocks: [
    { content: (
      <>
      <h3>Everything is relative to its parent</h3>
      <p>Every object has three transform properties: <code>position</code>, <code>rotation</code>, and <code>scale</code>. The crucial idea is that they're all <strong>relative to the object's parent</strong>. The scene is a tree — the <em>scene graph</em> — and when a parent moves, every descendant moves with it.</p>
      <p>This is how a turret stays attached to a moving tank, a hat stays on a character's head, and a moon orbits a planet that orbits a sun. You don't compute any of that math; you just nest objects and rotate the parents.</p>
      <p><code>THREE.Group</code> is an invisible object that exists purely to be a parent. Mastering groups is mastering three.js.</p>
      </>
    )},
    { content: (
      <>
      <h3>The three dials</h3>
      <p>Below, three identical cubes — but each animates a different transform. Left: <code>position</code> slides it through space. Middle: <code>rotation</code> spins it (radians!). Right: <code>scale</code> stretches it per-axis. All three are <code>Vector3</code>-like objects, so you can set <code>.x .y .z</code> individually or all at once with <code>.set(x, y, z)</code>.</p>
      <div className="tip"><b>Try this</b>Make the right cube scale uniformly with <code>pulse.scale.setScalar(s)</code>. Negative scale flips an object inside out — try <code>pulse.scale.x = -1</code>.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 1.5, 6.5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(3, 5, 4);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.2));

const geo = new THREE.BoxGeometry(1, 1, 1);
const make = (color, x) => {
  const m = new THREE.Mesh(geo,
    new THREE.MeshStandardMaterial({ color, roughness: 0.45 }));
  m.position.x = x;
  scene.add(m);
  return m;
};

const slider = make(0xff6b6b, -2.4); // position
const spinner = make(0x7bd88f, 0);   // rotation
const pulse  = make(0x62a8ff, 2.4);  // scale

function animate() {
  requestAnimationFrame(animate);
  const t = performance.now() * 0.001;

  slider.position.y = Math.sin(t * 2) * 1.1;

  spinner.rotation.x += 0.01;
  spinner.rotation.y += 0.02;

  pulse.scale.set(
    1 + Math.sin(t * 3) * 0.4,  // x breathes
    1,                          // y constant
    1 + Math.cos(t * 3) * 0.4   // z breathes opposite
  );

  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>A solar system in 40 lines</h3>
      <p>The classic scene-graph demo. The hierarchy: <code>scene → sunGroup → earthOrbit → earth → moonOrbit → moon</code>. Each frame we only do three trivial rotations — on the groups — and the nesting produces orbits-within-orbits for free.</p>
      <p>Note the moon's <code>position.x = 1.1</code> is relative to <em>Earth</em>, not the scene's origin. That single idea replaces pages of trigonometry.</p>
      <div className="tip"><b>Try this</b>Add Mars: a second orbit group with its own speed and radius. Then give the moon its own moon. The pattern nests forever.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 4.5, 7);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// The sun glows by itself; a point light sits inside it -----
const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.9, 32, 16),
  new THREE.MeshBasicMaterial({ color: 0xffcc55 })
);
scene.add(sunMesh);
scene.add(new THREE.PointLight(0xffffff, 1.4, 30));
scene.add(new THREE.AmbientLight(0xffffff, 0.08));

// Earth orbits the sun --------------------------------------
const earthOrbit = new THREE.Group();   // invisible pivot at the sun
scene.add(earthOrbit);

const earth = new THREE.Mesh(
  new THREE.SphereGeometry(0.32, 24, 12),
  new THREE.MeshStandardMaterial({ color: 0x4f8fe8, roughness: 0.7 })
);
earth.position.x = 3.2;                 // distance from the sun
earthOrbit.add(earth);

// The moon orbits the earth ---------------------------------
const moonOrbit = new THREE.Group();    // pivot that travels WITH earth
moonOrbit.position.copy(earth.position);
earthOrbit.add(moonOrbit);

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.11, 16, 8),
  new THREE.MeshStandardMaterial({ color: 0xb8bcc6, roughness: 1 })
);
moon.position.x = 0.85;                 // distance from EARTH
moonOrbit.add(moon);

function animate() {
  requestAnimationFrame(animate);
  earthOrbit.rotation.y += 0.005;  // year
  moonOrbit.rotation.y  += 0.03;   // month
  earth.rotation.y      += 0.02;   // day
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

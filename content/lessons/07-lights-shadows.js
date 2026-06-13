window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   07 — LIGHTS & SHADOWS
   ============================================================ */
{
  part: 1,
  title: "Lights & Shadows",
  tagline: "Four kinds of light, what each is for, and how to make objects cast real shadows.",
  blocks: [
    { content: (
      <>
      <h3>The lighting kit</h3>
      <p>Lit materials are black until you give them light. The everyday kit:</p>
      <ul>
        <li><code>AmbientLight</code> — light from everywhere, shadows nowhere. Use a low intensity so unlit sides aren't pitch black.</li>
        <li><code>DirectionalLight</code> — parallel rays from a direction, like the sun. The workhorse key light.</li>
        <li><code>PointLight</code> — a bare bulb radiating in all directions, fading with distance.</li>
        <li><code>SpotLight</code> — a cone, like a flashlight or stage light.</li>
      </ul>
      <p>A reliable starting rig is one directional "sun" plus a dim ambient fill — exactly what's below. The point light orbiting the scene shows how local light falls off with distance.</p>
      <div className="tip"><b>Try this</b>Set the ambient intensity to <code>0</code> to see pure key lighting, then to <code>1.5</code> to see how flat everything goes when light has no direction.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 2.5, 6.5);
camera.lookAt(0, 0.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// The rig ---------------------------------------------------
const ambient = new THREE.AmbientLight(0xffffff, 0.15);
const sun = new THREE.DirectionalLight(0xffffff, 0.8);
sun.position.set(4, 6, 3);
const bulb = new THREE.PointLight(0xff8844, 1.6, 7); // color, intensity, range
scene.add(ambient, sun, bulb);

// A small marker so we can see where the bulb is
const marker = new THREE.Mesh(
  new THREE.SphereGeometry(0.08, 12, 8),
  new THREE.MeshBasicMaterial({ color: 0xffaa66 })
);
scene.add(marker);

// Subjects --------------------------------------------------
const mat = new THREE.MeshStandardMaterial({ color: 0xb9c4d6, roughness: 0.55 });
const shapes = [
  new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 16), mat),
  new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), mat),
  new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.3, 24), mat),
];
shapes.forEach((s, i) => { s.position.set((i - 1) * 2.1, 0.6, 0); scene.add(s); });

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x141a23, roughness: 1 })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

function animate() {
  requestAnimationFrame(animate);
  const t = performance.now() * 0.001;
  bulb.position.set(Math.cos(t) * 2.6, 1.6, Math.sin(t) * 2.6);
  marker.position.copy(bulb.position);
  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Shadows: opt-in, three times</h3>
      <p>Shadows are expensive, so three.js makes you ask for them explicitly in <strong>three places</strong>:</p>
      <ul>
        <li>On the renderer: <code>renderer.shadowMap.enabled = true</code></li>
        <li>On the light: <code>light.castShadow = true</code> (only point, spot, and directional lights can)</li>
        <li>On the meshes: <code>mesh.castShadow</code> and/or <code>mesh.receiveShadow</code></li>
      </ul>
      <p>Forgetting one of the three is the most common "why are there no shadows?!" bug in all of three.js — now you know where to look. The light's <code>shadow.mapSize</code> controls shadow resolution.</p>
      <div className="tip"><b>Try this</b>Drop <code>shadow.mapSize.set(1024, 1024)</code> to <code>(128, 128)</code> to see chunky low-res shadows. Play with the spotlight's <code>penumbra</code> (0 = razor edge, 1 = fully soft).</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(3.5, 3.5, 5.5);
camera.lookAt(0, 0.6, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
renderer.shadowMap.enabled = true;            // 1) renderer opt-in
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const spot = new THREE.SpotLight(0xffffff, 1.3);
spot.position.set(3, 6, 2);
spot.angle = 0.55;        // cone width (radians)
spot.penumbra = 0.35;     // edge softness
spot.castShadow = true;                       // 2) light opt-in
spot.shadow.mapSize.set(1024, 1024);
scene.add(spot, new THREE.AmbientLight(0xffffff, 0.12));

const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.5, 0.18, 96, 16),
  new THREE.MeshStandardMaterial({ color: 0x7bd88f, roughness: 0.4 })
);
knot.position.y = 1.2;
knot.castShadow = true;                       // 3) mesh opt-in

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x1a2029, roughness: 1 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;                   // 3) ...and the catcher

scene.add(knot, floor);

function animate() {
  requestAnimationFrame(animate);
  knot.rotation.y += 0.012;
  knot.position.y = 1.2 + Math.sin(performance.now() * 0.002) * 0.4;
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

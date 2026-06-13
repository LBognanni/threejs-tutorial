window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   04 — MATERIALS
   ============================================================ */
{
  part: 1,
  title: "Materials",
  tagline: "The same sphere can look like chalk, plastic, or brushed steel — materials decide how surfaces react to light.",
  blocks: [
    { content: (
      <>
      <h3>A material is a contract with light</h3>
      <p>A <strong>material</strong> answers one question for every pixel of a surface: <em>given the lights in the scene, what color is this spot?</em> The main family, cheapest to priciest:</p>
      <ul>
        <li><code>MeshBasicMaterial</code> — ignores lights entirely. Flat color. Great for UI, wireframes, glowing things.</li>
        <li><code>MeshLambertMaterial</code> — matte, diffuse-only shading. Chalk, clay, unpolished wood.</li>
        <li><code>MeshPhongMaterial</code> — adds a specular highlight. Classic shiny plastic.</li>
        <li><code>MeshStandardMaterial</code> — physically-based rendering (PBR) with <code>roughness</code> and <code>metalness</code>. The modern default for realistic surfaces.</li>
      </ul>
      <p>Below, the same sphere wears each of the four, left to right, under one directional light. Notice Basic stays a flat disc of color — it can't see the light at all.</p>
      <div className="tip"><b>Try this</b>On the Standard sphere, set <code>metalness: 1, roughness: 0.15</code> for polished metal, then <code>metalness: 0, roughness: 1</code> for plaster.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
camera.position.set(0, 0.6, 7.5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// Lights (materials need something to react to) -------------
const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(3, 4, 5);
scene.add(sun);
scene.add(new THREE.AmbientLight(0xffffff, 0.12));

// Same geometry, four materials -----------------------------
const ball = new THREE.SphereGeometry(0.78, 48, 24);
const materials = [
  new THREE.MeshBasicMaterial({ color: 0x62a8ff }),
  new THREE.MeshLambertMaterial({ color: 0x62a8ff }),
  new THREE.MeshPhongMaterial({ color: 0x62a8ff, shininess: 80 }),
  new THREE.MeshStandardMaterial({
    color: 0x62a8ff, roughness: 0.35, metalness: 0.6,
  }),
];

materials.forEach((mat, i) => {
  const mesh = new THREE.Mesh(ball, mat);
  mesh.position.x = (i - 1.5) * 1.9;
  scene.add(mesh);
});

renderer.render(scene, camera); // static scene: one frame is enough`
    },
    { content: (
      <>
      <h3>Useful material switches</h3>
      <p>Beyond the base color, a few properties earn their keep in every project:</p>
      <ul>
        <li><code>transparent: true</code> + <code>opacity</code> — see-through surfaces (both are required; opacity alone does nothing).</li>
        <li><code>flatShading: true</code> — skip smoothing between triangles for a crisp low-poly look.</li>
        <li><code>emissive</code> — a color the surface produces by itself, unaffected by lights. The go-to for sci-fi glow.</li>
      </ul>
      <div className="tip"><b>Try this</b>Set the glass knot's <code>opacity</code> to <code>0.15</code>, or give the low-poly one <code>emissive: 0x331100</code> to make it smolder from within.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 0, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const sun = new THREE.DirectionalLight(0xffffff, 1.1);
sun.position.set(2, 3, 4);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.15));

const knot = new THREE.TorusKnotGeometry(0.62, 0.22, 128, 24);

// 1. glassy: transparent + opacity
const glass = new THREE.Mesh(knot, new THREE.MeshPhongMaterial({
  color: 0x8fd4ff, transparent: true, opacity: 0.45, shininess: 100,
}));
glass.position.x = -2.1;

// 2. low-poly: flat shading
const lowpoly = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.62, 0.22, 48, 8),
  new THREE.MeshStandardMaterial({
    color: 0xffb454, roughness: 0.5, flatShading: true,
  })
);

// 3. emissive: glows without any light
const glow = new THREE.Mesh(knot, new THREE.MeshStandardMaterial({
  color: 0x111111, emissive: 0xc24fff, emissiveIntensity: 1.4,
  roughness: 0.4,
}));
glow.position.x = 2.1;

scene.add(glass, lowpoly, glow);

function animate() {
  requestAnimationFrame(animate);
  for (const m of [glass, lowpoly, glow]) m.rotation.y += 0.01;
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

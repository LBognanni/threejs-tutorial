window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   03 — GEOMETRIES
   ============================================================ */
{
  part: 1,
  title: "Geometries",
  tagline: "Every 3D shape is triangles all the way down. Meet the built-in primitives — then build a shape from raw vertices.",
  blocks: [
    { content: (
      <>
      <h3>The primitive zoo</h3>
      <p>A <strong>geometry</strong> is a bundle of vertex data: positions in 3D space, plus how they connect into triangles. GPUs only ever draw triangles — a "sphere" is just enough small triangles that you can't see the corners.</p>
      <p>three.js ships dozens of ready-made geometries. Below are five staples: <code>BoxGeometry</code>, <code>SphereGeometry</code>, <code>ConeGeometry</code>, <code>TorusGeometry</code> (donut) and <code>TorusKnotGeometry</code> (fancy donut). Note how we reuse one material for all five meshes — geometries and materials are independent and freely mixable.</p>
      <div className="tip"><b>Try this</b>Swap in others: <code>new THREE.CylinderGeometry(0.5, 0.5, 1.2, 24)</code>, <code>new THREE.IcosahedronGeometry(0.7)</code>, or <code>new THREE.PlaneGeometry(1.2, 1.2)</code>.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 1.2, 7);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// Five shapes, one shared material --------------------------
const geometries = [
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.SphereGeometry(0.65, 32, 16),
  new THREE.ConeGeometry(0.6, 1.1, 24),
  new THREE.TorusGeometry(0.5, 0.22, 16, 48),
  new THREE.TorusKnotGeometry(0.45, 0.16, 96, 12),
];
const material = new THREE.MeshNormalMaterial();

const meshes = geometries.map((geo, i) => {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.x = (i - 2) * 1.8;  // spread along x
  scene.add(mesh);
  return mesh;
});

function animate() {
  requestAnimationFrame(animate);
  for (const m of meshes) {
    m.rotation.x += 0.008;
    m.rotation.y += 0.012;
  }
  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Resolution: segments and wireframes</h3>
      <p>Most curved geometries take <strong>segment counts</strong> — how many triangles to spend approximating the curve. <code>SphereGeometry(radius, widthSegments, heightSegments)</code> with 8×6 segments looks like a gem; with 64×32 it looks perfectly round but costs ~20× the triangles.</p>
      <p>To actually <em>see</em> the triangles, set <code>wireframe: true</code> on the material. Wireframe view is a debugging tool you'll use constantly: it reveals the true structure under every smooth surface.</p>
      <div className="tip"><b>Try this</b>Crank the right sphere to <code>SphereGeometry(1.1, 128, 64)</code>, then drop the left one to <code>(1.1, 4, 2)</code>. Performance instinct: spend triangles only where the camera will get close.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// Same shape, different triangle budgets --------------------
const lowPoly  = new THREE.SphereGeometry(1.1, 8, 6);
const highPoly = new THREE.SphereGeometry(1.1, 48, 24);

const wire = new THREE.MeshBasicMaterial({
  color: 0x7bd88f,
  wireframe: true,   // draw edges instead of faces
});

const left  = new THREE.Mesh(lowPoly,  wire);
const right = new THREE.Mesh(highPoly, wire);
left.position.x  = -1.6;
right.position.x =  1.6;
scene.add(left, right);

function animate() {
  requestAnimationFrame(animate);
  left.rotation.y  += 0.006;
  right.rotation.y += 0.006;
  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Under the hood: BufferGeometry</h3>
      <p>Every built-in geometry is a <code>BufferGeometry</code>: typed arrays of raw vertex data, uploaded straight to the GPU. You can build one yourself. The <code>position</code> attribute is a flat <code>Float32Array</code> — every 3 numbers is one vertex (x, y, z), every 3 vertices is one triangle.</p>
      <p>Below we define a single triangle and compute its normals (we'll need those for lighting later). Materials by default only draw the <em>front</em> of a triangle, so we set <code>side: THREE.DoubleSide</code> to keep it visible as it spins.</p>
      <div className="tip"><b>Try this</b>Add three more numbers to make a second vertex row and extend the array to 6 vertices (two triangles) to build a square. Triangle winding order (clockwise vs counter-clockwise) decides which side is the front.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
camera.position.z = 3.2;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// Raw vertex data: 3 vertices x 3 numbers (x, y, z) ---------
const positions = new Float32Array([
  -1.0, -0.8, 0.0,   // vertex A
   1.0, -0.8, 0.0,   // vertex B
   0.0,  1.0, 0.0,   // vertex C
]);

const geometry = new THREE.BufferGeometry();
geometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions, 3) // 3 numbers per vertex
);
geometry.computeVertexNormals();

const material = new THREE.MeshNormalMaterial({
  side: THREE.DoubleSide, // draw both faces
});

const tri = new THREE.Mesh(geometry, material);
scene.add(tri);

function animate() {
  requestAnimationFrame(animate);
  tri.rotation.y += 0.014;
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

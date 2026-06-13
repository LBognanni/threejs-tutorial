window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   06 — TEXTURES
   ============================================================ */
{
  part: 1,
  title: "Textures",
  tagline: "Painting images onto surfaces — and generating those images with code so no downloads are needed.",
  blocks: [
    { content: (
      <>
      <h3>Images on surfaces</h3>
      <p>A <strong>texture</strong> is an image wrapped around a geometry. Every vertex carries <strong>UV coordinates</strong> — a 2D position (0 to 1) into the image — and the GPU stretches the image across each triangle accordingly. Built-in geometries ship with sensible UVs, so usually you just supply the picture.</p>
      <p>Normally you'd load image files with <code>THREE.TextureLoader</code>. In this sandbox we'll do something more interesting: <strong>draw the texture with the 2D canvas API</strong> and wrap it in a <code>CanvasTexture</code>. Procedural textures like this are a real technique — grids, gradients, and text labels are often cheaper to generate than to download.</p>
      <div className="tip"><b>Try this</b>Change the two checker colors, or the <code>squares</code> count. Then delete the <code>magFilter</code> line and re-run: the checkers go blurry, because the default filter smooths the texture when it's magnified.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(2.2, 1.6, 3);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// Draw a checkerboard with the regular 2D canvas API --------
const art = document.createElement("canvas");
art.width = art.height = 256;
const ctx = art.getContext("2d");
const squares = 8, cell = 256 / squares;
for (let yy = 0; yy < squares; yy++) {
  for (let xx = 0; xx < squares; xx++) {
    ctx.fillStyle = (xx + yy) % 2 ? "#62a8ff" : "#10141c";
    ctx.fillRect(xx * cell, yy * cell, cell, cell);
  }
}

// Wrap the canvas in a texture ------------------------------
const texture = new THREE.CanvasTexture(art);
texture.magFilter = THREE.NearestFilter; // keep edges crisp

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1.6, 1.6, 1.6),
  new THREE.MeshStandardMaterial({ map: texture, roughness: 0.7 })
);
scene.add(cube);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(3, 4, 2);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.25));

function animate() {
  requestAnimationFrame(animate);
  cube.rotation.y += 0.008;
  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Tiling, repeats, and fog</h3>
      <p>Textures can <strong>repeat</strong> across a surface: set <code>wrapS</code>/<code>wrapT</code> to <code>RepeatWrapping</code> and choose how many tiles with <code>repeat.set(x, y)</code>. A single 64-pixel grid tile becomes an infinite floor.</p>
      <p>Big floors expose a new problem: an ugly hard edge where the geometry ends. The classic fix is <strong>fog</strong> — <code>scene.fog</code> fades distant pixels toward a color. Match the fog color to the background and the world appears to dissolve into the distance. Nearly every stylized game you've played uses this trick.</p>
      <div className="tip"><b>Try this</b>Pull the fog closer: <code>new THREE.Fog(0x0c0f14, 2, 9)</code>. Then increase <code>repeat.set(40, 40)</code> for a denser grid.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);
scene.fog = new THREE.Fog(0x0c0f14, 4, 16); // color, near, far

const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
camera.position.set(0, 1.4, 5);
camera.lookAt(0, 0.4, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// One small grid tile, drawn in canvas ----------------------
const art = document.createElement("canvas");
art.width = art.height = 64;
const ctx = art.getContext("2d");
ctx.fillStyle = "#10141c"; ctx.fillRect(0, 0, 64, 64);
ctx.strokeStyle = "#2c3a52"; ctx.lineWidth = 2;
ctx.strokeRect(1, 1, 62, 62);

const gridTex = new THREE.CanvasTexture(art);
gridTex.wrapS = THREE.RepeatWrapping;
gridTex.wrapT = THREE.RepeatWrapping;
gridTex.repeat.set(20, 20); // tile it 20x20 times

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40),
  new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.9 })
);
floor.rotation.x = -Math.PI / 2; // lay it flat
scene.add(floor);

const hero = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.45, 0.16, 96, 16),
  new THREE.MeshStandardMaterial({ color: 0xffb454, roughness: 0.3 })
);
hero.position.y = 0.9;
scene.add(hero);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(3, 5, 2);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.2));

function animate() {
  requestAnimationFrame(animate);
  hero.rotation.y += 0.012;
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

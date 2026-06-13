window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   05 — SHADERS: A FIRST LOOK
   ============================================================ */
{
  part: 1,
  title: "Shaders: A First Look",
  tagline: "Every material is secretly two GPU programs. Write your own with GLSL and ShaderMaterial.",
  blocks: [
    { content: (
      <>
      <h3>The secret under every material</h3>
      <p>When the GPU draws a mesh, it runs two tiny programs you wrote — or, until now, that three.js wrote for you:</p>
      <ul>
        <li>The <strong>vertex shader</strong> runs once per vertex and answers: <em>where does this vertex land on screen?</em></li>
        <li>The <strong>fragment shader</strong> runs once per pixel of every triangle and answers: <em>what color is this pixel?</em></li>
      </ul>
      <p>Both are written in <strong>GLSL</strong>, a small C-like language with built-in vector math (<code>vec2</code>, <code>vec3</code>, <code>vec4</code>, <code>mat4</code>). <code>MeshStandardMaterial</code> and friends are just generators for very sophisticated GLSL. With <code>ShaderMaterial</code>, you supply the GLSL yourself — total control over every pixel.</p>
      <p>Three words to know before the code:</p>
      <ul>
        <li><strong>attribute</strong> — per-vertex input data. three.js auto-provides <code>position</code>, <code>uv</code>, and <code>normal</code> from your geometry.</li>
        <li><strong>uniform</strong> — a value you pass in from JavaScript, the same for the whole mesh. Colors, time, mouse position.</li>
        <li><strong>varying</strong> — a value the vertex shader hands to the fragment shader, automatically blended across each triangle's surface.</li>
      </ul>
      </>
    )},
    { content: (
      <>
      <h3>Your first shader: a UV gradient</h3>
      <p>The vertex shader below is the minimal boilerplate — the one line every vertex shader has is <code>gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0)</code>, which moves the vertex from model space through the camera onto the screen. (three.js injects those matrices for you.) It also copies the vertex's <code>uv</code> into a varying.</p>
      <p>The fragment shader receives that <code>vUv</code> — smoothly interpolated, so a pixel halfway up the shape gets <code>vUv.y = 0.5</code> — and mixes two uniform colors with it. Because the colors live in <code>uniforms</code>, JavaScript can change them anytime without recompiling the shader.</p>
      <p>(GLSL must be plain text inside JS. Real projects use template strings or separate files; here we join arrays of lines, which keeps the editor readable.)</p>
      <div className="tip"><b>Try this</b>Debug like a graphics programmer: set <code>gl_FragColor = vec4(vUv, 0.0, 1.0);</code> to see the raw UVs as red/green. Then make stripes: mix by <code>step(0.5, fract(vUv.y * 8.0))</code> instead of <code>vUv.y</code>.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.z = 4;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

// Vertex shader: runs per VERTEX ----------------------------
const vertexShader = [
  "varying vec2 vUv;",
  "",
  "void main() {",
  "  vUv = uv;  // pass the UV on to the fragment shader",
  "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);",
  "}",
].join("\\n");

// Fragment shader: runs per PIXEL ---------------------------
const fragmentShader = [
  "varying vec2 vUv;",
  "uniform vec3 colorA;",
  "uniform vec3 colorB;",
  "",
  "void main() {",
  "  vec3 color = mix(colorA, colorB, vUv.y); // blend by height",
  "  gl_FragColor = vec4(color, 1.0);         // rgb + alpha",
  "}",
].join("\\n");

const material = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: {
    colorA: { value: new THREE.Color(0xff6b6b) },
    colorB: { value: new THREE.Color(0x62a8ff) },
  },
});

const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.8, 0.28, 128, 24),
  material
);
scene.add(knot);
// note: no lights! Our shader IS the lighting model (it has none).

function animate() {
  requestAnimationFrame(animate);
  knot.rotation.y += 0.008;
  knot.rotation.x += 0.004;
  renderer.render(scene, camera);
}
animate();`
    },
    { content: (
      <>
      <h3>Animated shaders: the uTime uniform</h3>
      <p>Shaders become alive the moment you feed them <strong>time</strong>. The pattern: declare a <code>uniform float uTime</code>, and update <code>material.uniforms.uTime.value</code> every frame from JavaScript. That one float, run through <code>sin()</code> in the vertex shader, turns a flat plane into rolling water — the GPU displaces all ~16,000 vertices in parallel, for free.</p>
      <p>The vertex shader also writes the wave height into a varying so the fragment shader can paint crests brighter than troughs. This vertex-displacement + height-coloring duo is the backbone of water, flags, grass, and terrain effects everywhere.</p>
      <div className="tip"><b>Try this</b>The classic GLSL gotcha first: change <code>2.0</code> to <code>2</code> and read the error — GLSL floats <em>require</em> the decimal point. Then make a storm (amplitude 0.35 → 0.8) or a calm pond (frequencies down, amplitude 0.1).</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.set(0, 2.6, 4.5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

const vertexShader = [
  "uniform float uTime;",
  "varying float vWave;",
  "",
  "void main() {",
  "  vec3 p = position;",
  "  float wave = sin(p.x * 2.0 + uTime) * 0.35",
  "             + cos(p.y * 3.0 + uTime * 1.4) * 0.20;",
  "  p.z += wave;        // displace the vertex",
  "  vWave = wave;       // tell the fragment shader how high we are",
  "  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);",
  "}",
].join("\\n");

const fragmentShader = [
  "varying float vWave;",
  "",
  "void main() {",
  "  vec3 deep  = vec3(0.05, 0.13, 0.28);",
  "  vec3 crest = vec3(0.45, 0.75, 1.00);",
  "  vec3 color = mix(deep, crest, vWave * 1.6 + 0.5);",
  "  gl_FragColor = vec4(color, 1.0);",
  "}",
].join("\\n");

const material = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  uniforms: { uTime: { value: 0 } },
  side: THREE.DoubleSide,
});

// lots of segments = lots of vertices for the GPU to displace
const sea = new THREE.Mesh(new THREE.PlaneGeometry(7, 7, 128, 128), material);
sea.rotation.x = -Math.PI / 2.6;
scene.add(sea);

function animate() {
  requestAnimationFrame(animate);

  // the bridge from JavaScript to the GPU, once per frame
  material.uniforms.uTime.value = performance.now() * 0.0012;

  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

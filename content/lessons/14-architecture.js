window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   14 — GAME ARCHITECTURE
   ============================================================ */
{
  part: 4,
  title: "Game Architecture",
  tagline: "States, entities, and the update/render split — the structure that keeps a real game from collapsing.",
  blocks: [
    { content: (
      <>
      <h3>The shape of a game</h3>
      <p>Everything so far has been one continuous animation. Real games are <strong>state machines</strong>: a title screen, gameplay, a game-over screen — each with different rules for the same loop. The discipline that keeps this manageable:</p>
      <ul>
        <li><strong>One state variable</strong> (<code>"ready" | "playing" | "gameover"</code>) and a loop that branches on it. State changes happen in exactly one place each.</li>
        <li><strong>Update, then render.</strong> Each frame: read input → update the world by <code>dt</code> → draw. Never mix "what happens" with "how it looks."</li>
        <li><strong>Entities own their data.</strong> Each game object bundles its mesh with its gameplay state (speed, health, alive) — we've been sneaking this in via <code>userData</code> all along.</li>
      </ul>
      <p>The next block is a tiny but <em>complete</em> game — three states, a HUD, scoring, restart — in about 80 lines. It's the skeleton you'll reuse forever.</p>
      </>
    )},
    { content: (
      <>
      <h3>A complete micro-game: Reflex</h3>
      <p><strong>How to play:</strong> click the viewport once to arm it. The cube is red — wait. After a random delay it snaps to green — <strong>click as fast as you can</strong>. Your reaction time becomes your score. Click too early and it busts.</p>
      <p>Read the code top-down and notice it's just our familiar pieces arranged by state: a <code>setState</code> function that owns all transitions and updates the HUD, a click handler that means something different in each state, and a render loop whose animation also branches on state (idle drift vs. panic spin vs. victory bounce).</p>
      <div className="tip"><b>Try this</b>Add a best-time tracker (a variable that survives restarts), or make the green window time out after 1 second — miss it and you lose. Each is a 3-line change, and finding <em>where</em> the lines go is the real lesson.</div>
      </>
    ),
      code: `const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0f14);

const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
camera.position.z = 4.5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(width, height);
container.appendChild(renderer.domElement);

container.style.position = "relative";
const hud = document.createElement("div");
hud.style.cssText = "position:absolute;inset:auto 0 16px 0;text-align:center;" +
  "color:#dee4ee;font:600 15px ui-monospace,monospace;pointer-events:none;";
container.appendChild(hud);

const sun = new THREE.DirectionalLight(0xffffff, 1.0);
sun.position.set(2, 4, 5);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.25));

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1.6, 1.6, 1.6),
  new THREE.MeshStandardMaterial({ color: 0x44506a, roughness: 0.4 })
);
scene.add(cube);

// ----- the state machine -----------------------------------
let state, goTime = 0, armTimer = 0, reaction = 0;

function setState(next) {
  state = next;
  if (state === "ready") {
    cube.material.color.set(0x44506a);
    hud.textContent = "Click to arm";
  } else if (state === "wait") {
    cube.material.color.set(0xff5252);
    hud.textContent = "Wait for green...";
    armTimer = setTimeout(() => {
      goTime = performance.now();
      setState("go");
    }, 1200 + Math.random() * 2500);
  } else if (state === "go") {
    cube.material.color.set(0x4fe07a);
    hud.textContent = "CLICK!";
  } else if (state === "early") {
    cube.material.color.set(0xffb454);
    hud.textContent = "Too soon! Click to retry";
  } else if (state === "result") {
    cube.material.color.set(0x62a8ff);
    hud.textContent = reaction.toFixed(0) + " ms — click to go again";
  }
}

// one handler, different meaning per state
container.addEventListener("pointerdown", () => {
  if (state === "ready" || state === "early" || state === "result") {
    setState("wait");
  } else if (state === "wait") {
    clearTimeout(armTimer);          // clicked before green
    setState("early");
  } else if (state === "go") {
    reaction = performance.now() - goTime;
    setState("result");
  }
});

setState("ready");

// ----- the loop: animation also branches on state ----------
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  if (state === "wait") {
    cube.rotation.x += 0.06; cube.rotation.y += 0.09;   // tense spin
  } else if (state === "result") {
    cube.rotation.set(0, t * 1.5, 0);
    cube.position.y = Math.abs(Math.sin(t * 4)) * 0.4;  // happy bounce
  } else {
    cube.rotation.y += 0.005;                            // idle drift
    cube.position.y = 0;
  }
  renderer.render(scene, camera);
}
animate();`
    },
  ],
}
);

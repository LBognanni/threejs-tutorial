window.COURSE = window.COURSE || [];
window.COURSE.push(
/* ============================================================
   01 — WELCOME
   ============================================================ */
{
  part: 0,
  title: "Welcome to three.js",
  tagline: "What this library is, how this course works, and the three objects every 3D app is built on.",
  blocks: [
    { content: (
      <>
      <h3>What is three.js?</h3>
      <p>Your browser can talk directly to the GPU through an API called <strong>WebGL</strong>. WebGL is powerful but brutally low-level: drawing a single lit cube takes a couple hundred lines of buffer bindings and shader code.</p>
      <p><strong>three.js</strong> is a JavaScript library that wraps WebGL in a friendly scene-based API. Instead of thinking in vertex buffers and shaders, you think in terms a film director would recognize: a <em>scene</em> full of objects, <em>lights</em> that illuminate them, and a <em>camera</em> that films the result. Everything you see in this course — and a surprising amount of the 3D you see on the modern web, from product configurators to full games — is built this way.</p>
      </>
    )},
    { content: (
      <>
      <h3>How this course works</h3>
      <p>Every hands-on section pairs a <strong>code editor</strong> with a <strong>live viewport</strong>. The code you see is real, complete three.js code — press <code>Run</code> (or <code>Ctrl/Cmd + Enter</code> inside the editor) and it executes against the viewport on the right.</p>
      <ul>
        <li><strong>Edit everything.</strong> The fastest way to learn 3D is to change a number and see what happens. Breaking things is encouraged; <code>Reset</code> restores the original code.</li>
        <li><strong>Each example is self-contained.</strong> Your code receives a few sandbox variables: <code>container</code> (a DOM element to render into), <code>width</code> and <code>height</code> (its size in pixels), and the global <code>THREE</code> library.</li>
        <li><strong>Errors show in the viewport.</strong> If you typo something, the panel tells you what went wrong. Fix it and run again.</li>
      </ul>
      <div className="tip"><b>Pace yourself</b>Tutorials build on each other. The dropdown up top jumps anywhere, but the first time through, Next → Next → Next is the intended path.</div>
      </>
    )},
    { content: (
      <>
      <h3>The big three: Scene, Camera, Renderer</h3>
      <p>Every three.js application, from a spinning logo to an open-world game, is built on the same three objects:</p>
      <ul>
        <li><strong>Scene</strong> — the world. A container that holds every object, light, and camera. Think of it as the film set.</li>
        <li><strong>Camera</strong> — the point of view. It defines where you're looking from, in which direction, and how wide the lens is.</li>
        <li><strong>Renderer</strong> — the cinematographer. Given a scene and a camera, it draws one frame onto a <code>&lt;canvas&gt;</code> element.</li>
      </ul>
      <p>One sentence to memorize: <strong>the renderer draws the scene as seen by the camera.</strong> That sentence is the heart of every frame of 3D you will ever ship. Let's write it in code.</p>
      </>
    )},
  ],
}
);

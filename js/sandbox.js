function disposeHost(host) {
  if (host && host.__sceneState) {
    host.__sceneState.dispose();
    host.__sceneState = null;
  }
}

function runSceneCode(code, host, onAsyncError) {
  disposeHost(host);
  host.innerHTML = "";

  const mount = document.createElement("div");
  mount.className = "scene-mount";
  host.appendChild(mount);

  const w = host.clientWidth || 600;
  const h = host.clientHeight || 400;

  let disposed = false;
  const rafIds = new Set();
  const timeouts = new Set();
  const intervals = new Set();

  const reportErr = (e) => {
    if (disposed) return;
    onAsyncError(String((e && e.message) || e));
    dispose();
  };

  // shimmed scheduling, so re-running a block cancels everything
  const shimRAF = (cb) => {
    if (disposed) return 0;
    const id = window.requestAnimationFrame((t) => {
      rafIds.delete(id);
      try { cb(t); } catch (e) { reportErr(e); }
    });
    rafIds.add(id);
    return id;
  };
  const shimTimeout = (cb, ms, ...args) => {
    if (disposed) return 0;
    const id = window.setTimeout((...a) => {
      timeouts.delete(id);
      try { cb(...a); } catch (e) { reportErr(e); }
    }, ms, ...args);
    timeouts.add(id);
    return id;
  };
  const shimInterval = (cb, ms, ...args) => {
    if (disposed) return 0;
    const id = window.setInterval((...a) => {
      try { cb(...a); } catch (e) { reportErr(e); }
    }, ms, ...args);
    intervals.add(id);
    return id;
  };
  const shimClearTimeout = (id) => { timeouts.delete(id); window.clearTimeout(id); };
  const shimClearInterval = (id) => { intervals.delete(id); window.clearInterval(id); };

  function dispose() {
    if (disposed) return;
    disposed = true;
    rafIds.forEach((id) => window.cancelAnimationFrame(id));
    timeouts.forEach((id) => window.clearTimeout(id));
    intervals.forEach((id) => window.clearInterval(id));
    rafIds.clear(); timeouts.clear(); intervals.clear();
    // free WebGL contexts (browsers cap the number of live contexts)
    mount.querySelectorAll("canvas").forEach((c) => {
      const gl = c.getContext("webgl") || c.getContext("webgl2");
      if (gl) {
        const ext = gl.getExtension("WEBGL_lose_context");
        if (ext) ext.loseContext();
      }
    });
    mount.remove();
  }

  host.__sceneState = { dispose };

  try {
    const fn = new Function(
      "THREE", "container", "width", "height",
      "requestAnimationFrame", "setTimeout", "setInterval",
      "clearTimeout", "clearInterval",
      '"use strict";\n' + code
    );
    fn(THREE, mount, w, h,
       shimRAF, shimTimeout, shimInterval, shimClearTimeout, shimClearInterval);
    return { ok: true };
  } catch (e) {
    dispose();
    return { ok: false, msg: String((e && e.message) || e) };
  }
}

window.disposeHost = disposeHost;
window.runSceneCode = runSceneCode;

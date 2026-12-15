// Backend origin: same origin when served by the Node server (e.g. Render),
// localhost:8081 when running the Vite dev server on a local machine,
// and the Render backend when running in a StackBlitz web container.
export default window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8081"
  : window.location.hostname.endsWith("stackblitz.io") || window.location.hostname.endsWith("webcontainer.io")
    ? "https://my-lab-main.onrender.com"
    : window.location.origin;

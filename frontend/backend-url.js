// Backend origin: same origin when served by the Node server (Render or StackBlitz
// full preview), otherwise localhost:8081 when running the Vite dev server alone.
export default ["localhost", "127.0.0.1", "stackblitz.io", "webcontainer.io"]
  .some((host) => window.location.hostname.endsWith(host))
  ? "http://localhost:8081"
  : window.location.origin;

// Backend origin: localhost dev server, the Render backend from other hosts
// (StackBlitz previews etc.), same origin when Render serves the app itself.
const host = window.location.hostname;
export default host === "localhost" || host === "127.0.0.1"
  ? "http://localhost:8081"
  : host.endsWith("onrender.com")
    ? window.location.origin
    : "https://my-lab-main.onrender.com";

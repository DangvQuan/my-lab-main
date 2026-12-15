import backendOrigin from "../backend-url.js";

export const backendUrl = (path) => `${backendOrigin}${path}`;

export default async function fetchModel(path, options) {
  const response = await fetch(backendUrl(path), options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || `HTTP ${response.status}`);
  }
  return response.json();
}

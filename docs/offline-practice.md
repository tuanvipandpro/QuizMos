# Offline Practice

Use **Download for offline practice** in Quiz Bank in a published HTTPS build. The installable shell is scoped to the deployment path. The explicit download includes the reviewed public JSON and its illustrations. The size shown after download includes both. External illustrations must permit credential-free reads; an unavailable image leaves a prior complete download usable.

Packages are shared public content on this device. Study sessions retain their existing tab and account boundaries. Cache Storage holds the build shell; IndexedDB holds the public packages. The app caps each bank at 48 MiB and all banks together at 128 MiB. The browser can evict storage. Use **Remove download** to free space. Updating a package takes effect on the next load and leaves the current in-memory study session intact.

Run `yarn build && node scripts/test-offline-build.mjs` against the built app. Set `VITE_BASE=/` for the production path or use the default `/quiz-app/`. To roll back, publish a build with `VITE_OFFLINE_DISABLED=true` and continue serving its retirement worker at the original scope. It activates after old clients close, clears this deployment's shell and unregisters. Saved public packages can subsequently be removed through browser site storage.

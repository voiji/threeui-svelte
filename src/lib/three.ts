// Public exports of @voiji/threeui-svelte/three: the components that need three and @threlte/core.
// The root entry leaves them out, so an app without three can import it.
export { default as OrbitalSphereBackground } from './components/OrbitalSphereBackground.svelte';
export type { OrbitalSphereOptions } from './scenes/orbital-sphere/options.js';
export { default as Gallery } from './components/Gallery.svelte';
export type { GalleryOptions, GalleryProps } from './scenes/gallery/options.js';

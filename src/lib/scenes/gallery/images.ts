// Gallery.tsx:5-11. React built these with new URL(..., import.meta.url). That gives a file:
// URL in a server build, so the port imports each file with ?url (plan 3d decision 4).
import gallery1 from './assets/gallery-1.webp?url';
import gallery2 from './assets/gallery-2.webp?url';
import gallery3 from './assets/gallery-3.webp?url';
import gallery4 from './assets/gallery-4.webp?url';
import gallery5 from './assets/gallery-5.webp?url';

export const GALLERY_IMAGE_URLS = [gallery1, gallery2, gallery3, gallery4, gallery5] as const;

import { defineConfig } from 'astro/config';

import {site as SITE, base as BASE} from './site.mjs';

export default defineConfig({
  site: SITE,
  base: BASE,
  compressHTML: true
});

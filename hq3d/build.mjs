// Bundle the Creative HQ into one self-hosted script for the portfolio (no CDN, CSP-safe).
import { build } from 'esbuild';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, format: 'iife', minify: true, target: 'es2020',
  outfile: '../dist/hq3d.js', legalComments: 'none', metafile: true, logLevel: 'warning' });
const out = Object.entries(r.metafile.outputs).find(([k]) => k.endsWith('hq3d.js'));
console.log('built ../dist/hq3d.js', Math.round(out[1].bytes / 1024), 'kB');

// Portfolio gallery (curved wall of work + avatar)
const g = await build({ entryPoints: ['src/gallery.js'], bundle: true, format: 'iife', minify: true, target: 'es2020',
  outfile: '../dist/gallery3d.js', legalComments: 'none', metafile: true, logLevel: 'warning' });
const go = Object.entries(g.metafile.outputs).find(([k]) => k.endsWith('gallery3d.js'));
console.log('built ../dist/gallery3d.js', Math.round(go[1].bytes / 1024), 'kB');

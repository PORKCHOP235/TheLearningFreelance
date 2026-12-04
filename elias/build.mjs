// Bundle the Elias home hero into self-hosted files for the static site (no CDN, CSP-safe).
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import postcss from 'postcss'
import prefix from 'postcss-prefix-selector'

// 1. Tailwind utilities the component uses, scoped to the hero so they never touch the rest of the page
execFileSync('npx', ['@tailwindcss/cli', '-i', 'tw.css', '-o', '.tw.out.css'], { stdio: 'inherit' })
const scope = "[data-slot='elias']"
const tw = await postcss([
  prefix({
    prefix: scope,
    transform: (p, selector, prefixed) => (/^(:root|:host|html|body)/.test(selector) ? selector : prefixed)
  })
]).process(readFileSync('.tw.out.css', 'utf8'), { from: undefined })
const css = `/* Elias home hero. Built by elias/build.mjs, do not edit by hand. */\n${tw.css}\n${readFileSync('src/elias-block.css', 'utf8')}`
writeFileSync('../dist/elias-hero.css', css)

// 2. The component and React, as one script
const r = await build({
  entryPoints: ['src/main.tsx'], bundle: true, format: 'iife', minify: true, target: 'es2020', jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' }, outfile: '../dist/elias-hero.js', legalComments: 'none',
  metafile: true, logLevel: 'warning'
})
const out = Object.entries(r.metafile.outputs).find(([k]) => k.endsWith('elias-hero.js'))
console.log('built ../dist/elias-hero.js', Math.round(out[1].bytes / 1024), 'kB; ../dist/elias-hero.css', Math.round(css.length / 1024), 'kB')

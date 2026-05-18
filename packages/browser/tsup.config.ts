import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs'],
    target: 'es2018',
    dts: true,
    sourcemap: true,
    clean: true,
    minify: true,
    splitting: false,
    platform: 'browser',
    outExtension({ format }) {
      return { js: format === 'cjs' ? '.cjs' : '.js' };
    },
  },
  {
    entry: { 'index.umd': 'src/index.umd.ts' },
    format: ['iife'],
    target: 'es2018',
    globalName: 'UlyroFingerprint',
    sourcemap: true,
    minify: true,
    platform: 'browser',
    outExtension() {
      return { js: '.js' };
    },
    esbuildOptions(options) {
      options.footer = {
        js: 'if(typeof window!=="undefined"){window.UlyroFingerprint=UlyroFingerprint.UlyroFingerprint;}',
      };
    },
  },
]);

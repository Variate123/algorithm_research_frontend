export default {
  base: './',
  esbuild: { jsx: 'automatic' },
  server: {
    host: '127.0.0.1',
    watch: { ignored: ['**/test_results/**'] },
    proxy: { '/api/xattnmark': 'http://127.0.0.1:8790' },
  },
  build: { sourcemap: false },
};

import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt({
  rules: {
    'vue/multi-word-component-names': 'off',
    'vue/no-multiple-template-root': 'off',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'no-debugger': 'error',
  },
  ignores: [
    '.nuxt',
    '.output',
    '.venv',
    'acervo',
    'dist',
    'node_modules',
    'public/js/acervo.js',
    'scripts/*.py',
    'tests/*.py',
  ],
});

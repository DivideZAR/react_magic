module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: ['eslint:recommended'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  rules: {
    'no-console': 'off', // Allow console during development
    'no-unused-vars': 'off', // Disabled for TypeScript compatibility
    'no-empty': 'off', // Allow empty blocks for development
    'no-fallthrough': 'off', // Allow fallthrough during development
    'no-case-declarations': 'off', // Allow declarations in case blocks
  },
  overrides: [
    {
      files: ['*.ts', '*.tsx'],
      parser: '@typescript-eslint/parser',
      plugins: ['@typescript-eslint'],
      extends: ['plugin:@typescript-eslint/recommended'],
      rules: {
        '@typescript-eslint/no-unused-vars': 'off', // Allow unused vars during development
        '@typescript-eslint/no-explicit-any': 'off', // Allow any types during development
        '@typescript-eslint/no-require-imports': 'off', // Allow require during development
        '@typescript-eslint/ban-ts-comment': 'off', // Allow ts-ignore during development
        'prefer-const': 'off', // Allow let during development
      },
    },
  ],
};

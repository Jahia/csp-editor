// Babel config read only by @babel/eslint-parser, the parser of @jahia/eslint-config,
// so that ESLint can parse JSX. The Vite build and Vitest do not use Babel.
module.exports = {
    presets: [
        ['@babel/preset-env', {targets: {node: 'current'}}],
        '@babel/preset-react'
    ],
    plugins: ['@babel/plugin-syntax-dynamic-import']
};

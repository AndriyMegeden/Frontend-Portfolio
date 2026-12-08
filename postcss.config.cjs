// For more information about PostCSS configuration files
// or the correct property values of each plugin,
// check each plugin's documentation.

module.exports = ({ env }) => ({
  plugins: {
    'postcss-nesting': {},
    autoprefixer: {},
    ...(env === 'production'
      ? {
          cssnano: {
            preset: 'default',
          },
        }
      : {}),
  },
});

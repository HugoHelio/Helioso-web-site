// Build du site Helioso (transitoire : à remplacer par Eleventy au lot 2, voir docs/design-site-helioso.md).
const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

// Une entrée par page : modèle dans src/, fichier écrit dans dist/.
// Firebase (cleanUrls) sert services.html à l'adresse /services, etc.
const pages = [
  { template: './src/index.html', filename: 'index.html' },
  { template: './src/pages/services.html', filename: 'services.html' },
  { template: './src/pages/HLCpage.html', filename: 'learning-center.html' },
  { template: './src/pages/contact.html', filename: 'contact.html' },
];

module.exports = (env, argv) => {
  // Le mode vient de la ligne de commande (--mode production dans `npm run build`).
  // Avant le 22 déc. 2026, il était lu dans NODE_ENV, jamais défini : le site en ligne
  // recevait un build de développement de 622 Ko.
  const isProd = argv.mode === 'production';
  console.log('Webpack mode:', isProd ? 'production' : 'development');

  return {
    mode: isProd ? 'production' : 'development',
    devtool: isProd ? false : 'eval-source-map',

    entry: './src/js/index.js',
    output: {
      // Empreinte dans le nom en production : on peut le mettre en cache un an sans risque.
      filename: isProd ? 'bundle.[contenthash:8].js' : 'bundle.js',
      path: path.resolve(__dirname, 'dist'),
      publicPath: '/',
      clean: true,
    },

    devServer: {
      static: { directory: path.join(__dirname, 'dist') },
      compress: true,
      port: 5500,
      open: true,
      hot: true,
      watchFiles: ['src/**/*.html', 'src/**/*.css'],
      // Comme Firebase en ligne : /services sert services.html.
      historyApiFallback: false,
      setupMiddlewares: (middlewares, devServer) => {
        devServer.app.use((req, res, next) => {
          if (!path.extname(req.path) && req.path !== '/') req.url = `${req.path}.html`;
          next();
        });
        return middlewares;
      },
    },

    plugins: [
      ...pages.map((p) => new HtmlWebpackPlugin({
        template: p.template,
        filename: p.filename,
        inject: 'body',
        scriptLoading: 'defer',
      })),

      // 404.html : page autonome, copiée telle quelle (sans bundle).
      new CopyWebpackPlugin({
        patterns: [
          { from: 'robots.txt', to: '' },
          { from: 'src/404.html', to: '404.html' },
          {
            from: 'src/assets',
            to: 'assets',
            noErrorOnMissing: true,
            // Fichiers de sauvegarde de l'éditeur d'images : jamais en ligne.
            globOptions: { ignore: ['**/*~'] },
          },
        ],
      }),
    ],

    resolve: { extensions: ['.js'] },
  };
};

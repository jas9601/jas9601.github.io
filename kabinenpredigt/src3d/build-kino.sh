#!/bin/sh
cd "$(dirname "$0")"
J=/tmp/npm3/node_modules/three/examples/jsm
/tmp/npm3/node_modules/.bin/esbuild kino.src.js --bundle --format=esm --minify --target=es2020 --legal-comments=none --outfile=../kino.js "--banner:js=/* Kabinenpredigt Kino-Vorschau. Enthält three.js (MIT). Figur und Bewegungen: Mesh2Motion (CC0). */" "--alias:three=/tmp/npm3/node_modules/three/build/three.module.js" "--alias:three/addons=$J"

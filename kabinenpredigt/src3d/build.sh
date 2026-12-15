#!/bin/sh
# Baut ../l3d.js aus l3d.src.js (three.js wird mitgebündelt, nur die genutzten Teile)
cd "$(dirname "$0")"
NODE_PATH=/tmp/npm3/node_modules /tmp/npm3/node_modules/.bin/esbuild l3d.src.js --bundle --format=esm --minify --target=es2020 --legal-comments=none --outfile=../l3d.js "--banner:js=/* Kabinenpredigt 3D. Enthält three.js (https://threejs.org), (c) 2010-2025 three.js authors, MIT-Lizenz. */" "--alias:three=/tmp/npm3/node_modules/three/build/three.module.js"

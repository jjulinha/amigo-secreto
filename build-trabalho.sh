#!/bin/sh
# Gera trabalho/index.html a partir do index.html (mesmo código, outro banco e lista)
set -e
cd "$(dirname "$0")"
sed -e 's#<head>#<head>\n<base href="../">#' \
    -e "s#from './firebase-config.js'#from './trabalho/firebase-config.js'#" \
    -e 's#<title>Amigo secreto</title>#<title>Amigo secreto · Equipe</title>#' index.html > trabalho/index.html
grep -q "trabalho/firebase-config.js" trabalho/index.html

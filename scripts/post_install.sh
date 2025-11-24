#!/bin/bash

# Create ~/.netrc for mapbox
# https://dev.to/ajmal_hasan/react-native-mapbox-v10-installation-7ga

MAPBOX_DOWNLOADS_TOKEN=$(awk -F= '$1 == "MAPBOX_DOWNLOADS_TOKEN" {print $2}' .env.prod)

echo "Create ~/.netrc file for mapbox"

cat << EOM > ~/.netrc
machine api.mapbox.com
login mapbox
password $MAPBOX_DOWNLOADS_TOKEN
EOM

# CI 에서 아래 이슈로 인해 파일 권한 변경
# Permission bits for '/Users/runner/.netrc' should be 0600, but are 644
chmod 600 ~/.netrc

# Install husky
husky install

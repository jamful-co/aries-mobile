#!/usr/bin/env bash -e

PACKAGE_JSON="package.json"
IOS_PROJECT_DIR="ios"
AOS_PROJECT_DIR="android"
IOS_PBXPROJ="${IOS_PROJECT_DIR}/AriesMobile.xcodeproj/project.pbxproj"
IOS_INFO_DEV_PLIST="${IOS_PROJECT_DIR}/AriesMobile/Info.dev.plist"
IOS_INFO_PROD_PLIST="${IOS_PROJECT_DIR}/AriesMobile/Info.prod.plist"
AOS_VERSION_PROPERTY="${AOS_PROJECT_DIR}/app/version.properties"

PACKAGE_VERSION=$(cat package.json | grep version | head -1 | awk -F: '{ print $2 }' | sed 's/[\",]//g' | tr -d '[[:space:]]')

# Android
# Update version name
bundle exec fastlane android setVersionName versionName:${PACKAGE_VERSION}
# Update version code
bundle exec fastlane android incrementVersionCode

# Update version
bundle exec fastlane ios setVersionName versionName:${PACKAGE_VERSION}
# Update build number
bundle exec fastlane ios incrementBuildNumber

# Commit changes
git add "${IOS_INFO_DEV_PLIST}" "${IOS_INFO_PROD_PLIST}" "${IOS_PBXPROJ}" "${AOS_VERSION_PROPERTY}" "${PACKAGE_JSON}"

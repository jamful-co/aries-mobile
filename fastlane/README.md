fastlane documentation
----

# Installation

Make sure you have the latest version of the Xcode command line tools installed:

```sh
xcode-select --install
```

For _fastlane_ installation instructions, see [Installing _fastlane_](https://docs.fastlane.tools/#installing-fastlane)

# Available Actions

## iOS

### ios incrementBuildNumber

```sh
[bundle exec] fastlane ios incrementBuildNumber
```

Bump build number incrementally or set specific version

### ios setVersionName

```sh
[bundle exec] fastlane ios setVersionName
```

Set version name

### ios registerDevice

```sh
[bundle exec] fastlane ios registerDevice
```

Register a new device

### ios certificates

```sh
[bundle exec] fastlane ios certificates
```

Download or renew certificates and profiles

### ios build

```sh
[bundle exec] fastlane ios build
```

Build application

### ios distribute

```sh
[bundle exec] fastlane ios distribute
```

Upload build artifact to AppCenter or Testflight

### ios devStaging

```sh
[bundle exec] fastlane ios devStaging
```

Build Peak Dev app and deploy it to AppCenter

### ios prodStaging

```sh
[bundle exec] fastlane ios prodStaging
```

Build Peak app and deploy it to AppCenter

### ios devStore

```sh
[bundle exec] fastlane ios devStore
```

Build Peak Dev app and deploy it to Testflight

### ios prodStore

```sh
[bundle exec] fastlane ios prodStore
```

Build Peak app and deploy it to Testflight

----


## Android

### android incrementVersionCode

```sh
[bundle exec] fastlane android incrementVersionCode
```

버전 코드를 1 증가한다.

### android setVersionName

```sh
[bundle exec] fastlane android setVersionName
```

앱 버전을 변경한다.

### android build

```sh
[bundle exec] fastlane android build
```

Build application (PlayStore -> bundle / AppCenter -> apk)

### android distribute

```sh
[bundle exec] fastlane android distribute
```

Upload build artifact to PlayStore or AppCenter

### android devStaging

```sh
[bundle exec] fastlane android devStaging
```

Build Peak Dev app and deploy it to AppCenter

### android prodStaging

```sh
[bundle exec] fastlane android prodStaging
```

Build Peak app and deploy it to AppCenter

### android devStore

```sh
[bundle exec] fastlane android devStore
```

Build Peak Dev app and deploy it to PlayStore

### android prodStore

```sh
[bundle exec] fastlane android prodStore
```

Build Peak app and deploy it to PlayStore

----

This README.md is auto-generated and will be re-generated every time [_fastlane_](https://fastlane.tools) is run.

More information about _fastlane_ can be found on [fastlane.tools](https://fastlane.tools).

The documentation of _fastlane_ can be found on [docs.fastlane.tools](https://docs.fastlane.tools).

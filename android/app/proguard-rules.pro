# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# react-native-config
-keep class com.ariesmobile.BuildConfig { *; }

# react-native-device-info
-keepclassmembers class com.android.installreferrer.api.** {
  *;
}

# @react-native-seoul/kakao-login
-keep class com.kakao.sdk.**.model.* { <fields>; }
-keep class * extends com.google.gson.TypeAdapter

# @nozbe/watermelondb
-keep class com.nozbe.watermelondb.** { *; }

# react-native-kakao-login
-keep class com.kakao.sdk.**.model.* { <fields>; }
-keep class * extends com.google.gson.TypeAdapter

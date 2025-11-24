package com.ariesmobile

import android.app.Application
import cl.json.ShareApplication
import com.ariesmobile.nativeutil.NativeUtilPackage
import com.ariesmobile.photo.PhotoPackage
import com.ariesmobile.stepcounter.StepCounterPackage
import com.ariesmobile.voiceguide.VoiceGuidePackage
import com.ariesmobile.timer.TimerPackage
import com.bugsnag.android.Bugsnag
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.JSIModulePackage;
import com.facebook.react.common.assets.ReactFontManager;
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load
import com.facebook.react.defaults.DefaultReactNativeHost
import com.facebook.react.flipper.ReactNativeFlipper
import com.facebook.soloader.SoLoader
import com.nozbe.watermelondb.jsi.WatermelonDBJSIPackage;

class MainApplication : Application(), ShareApplication, ReactApplication {
    override fun getFileProviderAuthority(): String {
        return BuildConfig.APPLICATION_ID + ".provider"
    }

    override val reactNativeHost: ReactNativeHost = object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> =
          PackageList(this).packages.apply {
            // Packages that cannot be autolinked yet can be added manually here, for example:
            add(StepCounterPackage())
            add(PhotoPackage())
            add(VoiceGuidePackage())
            add(NativeUtilPackage())
            add(TimerPackage())
          }

        override fun getJSIModulePackage(): JSIModulePackage? {
          return WatermelonDBJSIPackage()
        }

        override fun getJSMainModuleName(): String = "index"

        override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

        override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
        override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
    }

    override fun onCreate() {
        super.onCreate()
        ReactFontManager.getInstance().addCustomFont(this, "Pretendard", R.font.pretendard)
        Bugsnag.start(this)
        SoLoader.init(this,  /* native exopackage */false)
        if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
            // If you opted-in for the New Architecture, we load the native entry point for this app.
            load()
        }
        ReactNativeFlipper.initializeFlipper(this, reactNativeHost.reactInstanceManager)
    }
}

package com.ariesmobile

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.result.ActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import com.bugsnag.android.Bugsnag
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.zoontek.rnbootsplash.RNBootSplash
import dev.matinzd.healthconnect.permissions.HealthConnectPermissionDelegate

interface OnActivityResultImplementation<T> {
  fun execute(a: T): Void
}

class MainActivity : ReactActivity() {
    /**
     * Returns the name of the main component registered from JavaScript. This is used to schedule
     * rendering of the component.
     */
    override fun getMainComponentName(): String? {
        return "AriesMobile"
    }

    /**
     * Returns the instance of the [ReactActivityDelegate]. Here we use a util class [ ] which allows you to easily enable Fabric and Concurrent React
     * (aka React 18) with two boolean flags.
     */
    override fun createReactActivityDelegate(): ReactActivityDelegate {
        return DefaultReactActivityDelegate(
                this,
                mainComponentName!!,  // If you opted-in for the New Architecture, we enable the Fabric Renderer.
                fabricEnabled)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        RNBootSplash.init(this, R.style.BootTheme)
        super.onCreate(null)

        Bugsnag.start(this)

        // In order to handle permission contract results, we need to set the permission delegate.
        HealthConnectPermissionDelegate.setPermissionDelegate(this)
    }

  @JvmField var onActivityResultForPhotoPicker: OnActivityResultImplementation<List<@JvmSuppressWildcards Uri>>? = null
  val mStartForResult =
    registerForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(10)) { uris ->
      onActivityResultForPhotoPicker?.execute(uris);
    }


  @JvmField var onActivityResultForBatteryOptimization: OnActivityResultImplementation<Intent?>? = null
  val mStartForBatteryOptimization =
    registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result: ActivityResult ->
      onActivityResultForBatteryOptimization?.execute(result.data)
    }
}

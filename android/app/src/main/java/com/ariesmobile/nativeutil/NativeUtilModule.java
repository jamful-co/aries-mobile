package com.ariesmobile.nativeutil;

import androidx.annotation.NonNull;

import com.ariesmobile.MainActivity;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.module.annotations.ReactModule;

import android.annotation.SuppressLint;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.content.Intent;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.Log;

public class NativeUtilModule extends ReactContextBaseJavaModule {
  public static final String TAG = "NativeUtilModule";

  private final ReactApplicationContext reactContext;

  public NativeUtilModule(ReactApplicationContext reactContext) {
    super(reactContext);
    this.reactContext = reactContext;
  }

  @Override
  @NonNull
  public String getName() {
    return TAG;
  }

  // Required for rn built in EventEmitter Calls.
  @ReactMethod
  public void addListener(String eventName) {

  }

  @ReactMethod
  public void removeListeners(Integer count) {

  }

  private boolean isBatterOptimizationEnabled() {
    String packageName = reactContext.getPackageName();

    PowerManager pm = (PowerManager) reactContext.getSystemService(Context.POWER_SERVICE);
    Boolean isEnabled = !pm.isIgnoringBatteryOptimizations(packageName);

    return isEnabled;
  }



  @ReactMethod
  public void isBatteryOptEnabled(Promise promise) {
    promise.resolve(this.isBatterOptimizationEnabled());
  }

  @ReactMethod
  public void requestDisableBatteryOptimization(Promise promise) {
    MainActivity activity = (MainActivity) this.getReactApplicationContext().getCurrentActivity();
    if (activity == null) {
      Log.d(TAG, "Failed to openLimitedLibraryPicker");
      promise.reject("Error", "Failed to request disable battery optimization");
      return;
    }

    activity.onActivityResultForBatteryOptimization = data -> {
      promise.resolve(!this.isBatterOptimizationEnabled());
      return null;
    };

    String packageName = reactContext.getPackageName();

    Intent intent = new Intent();
    intent.setAction(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
    intent.setData(Uri.parse("package:" + packageName));

    activity.getMStartForBatteryOptimization().launch(intent);
  }

  @ReactMethod
  public void openBatteryOptimizationSettings() {
    Intent intent = new Intent();
    intent.setAction(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
    reactContext.startActivity(intent);
  }

  @ReactMethod
  public void openSamsungHealthSettings() {
    Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
    intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    intent.setData(Uri.parse("package:com.sec.android.app.shealth"));
    reactContext.startActivity(intent);
  }
}

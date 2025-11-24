package com.ariesmobile.timer

import android.annotation.SuppressLint
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.util.Log
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule.RCTDeviceEventEmitter

class TimerModule(reactContext: ReactApplicationContext): ReactContextBaseJavaModule(reactContext) {

  private data class TimerData(
    var id: Int,
    var runnable: Runnable,
    var wakeLock: PowerManager.WakeLock
  )

  companion object {
    private const val TAG = "TimerModule"
    private const val TIMER_EVENT = "TimerModule.timer"
  }

  private val appContext: ReactApplicationContext = reactApplicationContext

  private val timerDataMap: MutableMap<Int, TimerData> = HashMap()
  // TODO: kotlin timer 로 변경
  private var handler: Handler? = null

  private var hasListener: Boolean = false

  private val lifecycleEventListener: LifecycleEventListener = object : LifecycleEventListener {
    override fun onHostResume() {
      Log.d(TAG, "onHostResume")
    }

    override fun onHostPause() {
      Log.d(TAG, "onHostPause")
    }

    override fun onHostDestroy() {
      Log.d(TAG, "onHostDestroy")
      clearAllTimers()
    }
  }

  init {
      appContext.addLifecycleEventListener(lifecycleEventListener)
  }

  @ReactMethod
  fun addListener(eventName: String?) {
    // Keep: Required for RN built in Event Emitter Calls.
    if (eventName == null) {
      return
    }
    hasListener = true
  }

  @ReactMethod
  fun removeListeners(count: Int) {
    // Keep: Required for RN built in Event Emitter Calls.
    if (count == 0) {
      hasListener = false
    }
  }

  override fun getName(): String {
    return TAG
  }

  @ReactMethod
  fun setTimer(id: Int, millis: Double, repeats: Boolean, promise: Promise) {
    try {
      setTimer(id, millis.toLong(), repeats)
      promise.resolve(null)
      Log.d(TAG, "setTimer for id: $id for $millis ms. Repeats: $repeats")
    } catch (e: Exception) {
      promise.reject(e)
    }
  }

  @SuppressLint("WakelockTimeout")
  private fun setTimer(id: Int, millis: Long, repeats: Boolean) {
    if (handler == null) {
      handler = Handler(Looper.getMainLooper())
    }
    val runnable = if (repeats) getIntervalRunnable(id, millis) else getTimeoutRunnable(id)
    handler?.postDelayed(runnable, millis)
    val powerManager = reactApplicationContext.getSystemService(Context.POWER_SERVICE) as PowerManager
    @SuppressLint("InvalidWakeLockTag")
    val wakeLock = powerManager.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, TAG)
    if (repeats) {
      wakeLock.acquire()
    } else {
      wakeLock.acquire(millis)
    }
    val timerData = TimerData(id, runnable, wakeLock)
    timerDataMap[id] = timerData
  }

  private fun getTimeoutRunnable(id: Int): Runnable {
    return Runnable {
      timerDataMap.remove(id)
      sendTimerEventToJS(id)
    }
  }

  private fun getIntervalRunnable(id: Int, millis: Long): Runnable {
    return object : Runnable {
      override fun run() {
        sendTimerEventToJS(id)
        handler?.postDelayed(this, millis)
      }
    }
  }

  private fun sendTimerEventToJS(id: Int) {
    if (reactApplicationContext.hasCatalystInstance()) {
      reactApplicationContext.getJSModule(RCTDeviceEventEmitter::class.java).emit(TIMER_EVENT, id)
      Log.d(TAG, "send timer event for id: $id")
    } else {
      Log.d(TAG, "could not send event as there is no active react instance. Event id: $id")
    }
  }

  @ReactMethod
  fun clearTimer(id: Int, promise: Promise) {
    try {
      clearTimer(id)
      promise.resolve(null)
      Log.d(TAG, "clearTimer for id: $id")
    } catch (e: Exception) {
      promise.reject(e)
    }
  }

  private fun clearTimer(id: Int) {
    timerDataMap[id]?.let { timerData ->
      if (timerData.wakeLock.isHeld) {
        timerData.wakeLock.release()
      }
      handler?.removeCallbacks(timerData.runnable)
      timerDataMap.remove(id)
    }
  }

  private fun clearAllTimers() {
    timerDataMap.keys.forEach { key ->
      clearTimer(key)
    }
  }

  override fun onCatalystInstanceDestroy() {
    timerDataMap.values.forEach { timerData ->
      try {
        if (timerData.wakeLock.isHeld) {
          timerData.wakeLock.release()
        }
      } catch (e: Exception) {
        Log.e(TAG, "Could not release wakeLock of id: " + timerData.id, e)
      }
    }
  }

  override fun getConstants(): Map<String, Any> {
    val constants: MutableMap<String, Any> = HashMap()
    constants["TIMER_EVENT"] = TIMER_EVENT
    return constants
  }
}

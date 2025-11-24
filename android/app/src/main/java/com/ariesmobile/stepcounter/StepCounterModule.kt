package com.ariesmobile.stepcounter

import android.content.Context
import android.hardware.SensorManager
import android.os.Build.VERSION_CODES
import android.util.Log
import androidx.core.content.PermissionChecker.PERMISSION_GRANTED
import androidx.core.content.PermissionChecker.checkSelfPermission
import com.ariesmobile.stepcounter.services.AccelerometerService
import com.ariesmobile.stepcounter.services.SensorListenService
import com.ariesmobile.stepcounter.services.StepCounterService
import com.ariesmobile.stepcounter.utils.AndroidVersionHelper
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule.RCTDeviceEventEmitter


class StepCounterModule(reactContext: ReactApplicationContext): ReactContextBaseJavaModule(reactContext) {
    companion object {
        const val NAME: String = "StepCounter"
        private val TAG_NAME: String = StepCounterModule::class.java.name
        private const val STEP_COUNTER = "android.permission.ACTIVITY_RECOGNITION"
    }

    private val appContext: ReactApplicationContext = reactApplicationContext
    private val sensorManager: SensorManager
    private val stepsOK: Boolean
        get() = checkSelfPermission(appContext, STEP_COUNTER) == PERMISSION_GRANTED
    private val accelOK: Boolean
        get() = AndroidVersionHelper.isHardwareAccelerometerEnabled(appContext)
    private val supported: Boolean
        get() = AndroidVersionHelper.isHardwareStepCounterEnabled(appContext)
    private val walkingStatus: Boolean
        get() = stepCounterListener !== null

    /**
     * gets the step counter listener
     * @return the step counter listener
     * @see SensorListenService
     * @see StepCounterService
     * @see AccelerometerService
     * @see checkSelfPermission
     * @see PERMISSION_GRANTED
     */
    private var stepCounterListener: SensorListenService? = null

    /**
     * The method that is called when the module is initialized.
     * It checks the permission and the availability for the step counter sensor and initializes the step counter service.
     */
    init {
        sensorManager = appContext.getSystemService(
            Context.SENSOR_SERVICE
        ) as SensorManager
        stepCounterListener = if (stepsOK) {
            StepCounterService(this, sensorManager)
        } else {
            AccelerometerService(this, sensorManager)
        }
        appContext.addLifecycleEventListener(stepCounterListener)
    }

    @ReactMethod
    fun addListener(eventName: String?) {
      // Keep: Required for RN built in Event Emitter Calls.
    }

    @ReactMethod
    fun removeListeners(count: Int?) {
      // Keep: Required for RN built in Event Emitter Calls.
    }

    /**
     * The method ask if the step counter sensor is supported.
     * @param promise the promise that is used to return the result to the react-native code
     * @see Promise.resolve
     * @see VERSION_CODES.ECLAIR
     * @see VERSION_CODES.KITKAT
     * @see WritableMap
     */
    @ReactMethod
    fun isStepCountingAvailable(promise: Promise) {
        Log.d(TAG_NAME, "hardware_step_counter? $supported")
        promise.resolve(supported)
    }

    /**
     * Start the step counter sensor.
     */
    @ReactMethod
    fun startUpdates(startDate: String) {
        stepCounterListener = stepCounterListener ?: if (stepsOK) {
            StepCounterService(this, sensorManager)
        } else {
            AccelerometerService(this, sensorManager)
        }

        Log.d(TAG_NAME, "startStepCounterUpdate")
        stepCounterListener?.startService()
    }

    /**
     * Stop the step counter sensor.
     * @return Nothing.
     */
    @ReactMethod
    fun stopUpdates() {
        Log.d(TAG_NAME, "stopStepCounterUpdate")
        stepCounterListener?.stopService()
        stepCounterListener?.resetSteps()
    }

    /**
     * StepCounterPackage requires this property for the module.
     * @return the name of the module. usually "StepCounter".
     */
    override fun getName(): String = NAME

    /**
     * Send the step counter update event to the react-native code.
     * @param eventPayload the object that contains information about the step counter update.
     * @return Nothing.
     * @see WritableMap
     * @see RCTDeviceEventEmitter
     * @see com.facebook.react.modules.core.DeviceEventManagerModule
     * @throws RuntimeException if the event emitter is not initialized.
     */
    fun sendDeviceEvent(eventType: String, eventPayload: Any) {
        try {
            appContext.getJSModule(RCTDeviceEventEmitter::class.java)
                .emit(eventType, eventPayload)
        } catch (e: RuntimeException) {
            e.message?.let { Log.e(TAG_NAME, it) }
            Log.e(TAG_NAME, eventType, e)
        }
    }
}

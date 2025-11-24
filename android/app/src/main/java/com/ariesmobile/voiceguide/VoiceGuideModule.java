package com.ariesmobile.voiceguide;

import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Log;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.util.Locale;

public class VoiceGuideModule extends ReactContextBaseJavaModule implements AudioManager.OnAudioFocusChangeListener {
  public static final String TAG = "VoiceModule";

  private TextToSpeech tts;
  private Boolean initialized = null;
  private Boolean ducking = false;
  private Boolean isSpeaking = false;
  private AudioManager audioManager;
  private static AudioFocusRequest audioFocusRequest;

  public VoiceGuideModule(ReactApplicationContext reactContext) {
    super(reactContext);

    audioManager = (AudioManager) reactContext.getApplicationContext().getSystemService(reactContext.AUDIO_SERVICE);

    tts = new TextToSpeech(getReactApplicationContext(), new TextToSpeech.OnInitListener() {
      @Override
      public void onInit(int status) {
        if (status == TextToSpeech.SUCCESS) {
          tts.setLanguage(Locale.KOREAN);
        }

        initialized = (status == TextToSpeech.SUCCESS) ? Boolean.TRUE : Boolean.FALSE;
      }
    });

    setUtteranceProgress();

    audioFocusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
      .setAudioAttributes(buildAudioAttributes())
      .setAcceptsDelayedFocusGain(true)
      .setOnAudioFocusChangeListener(this)
      .setWillPauseWhenDucked(true)
      .build();

  }

  // Required for rn built in EventEmitter Calls.
  @ReactMethod
  public void addListener(String eventName) {

  }

  // Required for rn built in EventEmitter Calls.
  @ReactMethod
  public void removeListeners(Integer count) {

  }

  @Override
  public String getName() {
    return "VoiceGuideModule";
  }

  private AudioAttributes buildAudioAttributes() {
    return new AudioAttributes.Builder()
      .setUsage(AudioAttributes.USAGE_MEDIA)
      .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
      .build();
  }

  private void setUtteranceProgress() {
    if (tts == null) {
      return;
    }

    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
      @Override
      public void onStart(String utteranceId) {
        isSpeaking = true;
      }

      @Override
      public void onDone(String utteranceId) {
        isSpeaking = false;

        if (ducking) {
          audioManager.abandonAudioFocusRequest(audioFocusRequest);
        }
      }

      @Override
      public void onError(String utteranceId) {
        isSpeaking = false;

        if (ducking) {
          audioManager.abandonAudioFocusRequest(audioFocusRequest);
        }
      }

      @Override
      public void onStop(String utteranceId, boolean interrupted) {
        isSpeaking = false;
        if (ducking) {
          audioManager.abandonAudioFocusRequest(audioFocusRequest);
        }
      }
    });
  }


  private boolean isInitialized(Promise promise) {
    if (initialized == null) {
      promise.reject("E_VOICE_INIT", "TTS is not ready");
      return false;
    }

    if (initialized == Boolean.FALSE) {
      promise.reject("E_VOICE_INIT", "TTS is not initialized");
      return false;
    }

    return true;
  }

  private static void settlePromiseWithStatusCode(int statusCode, Promise promise) {
    switch (statusCode) {
      case TextToSpeech.SUCCESS -> promise.resolve("success");
      case TextToSpeech.LANG_COUNTRY_AVAILABLE -> promise.resolve("lang_country_available");
      case TextToSpeech.LANG_COUNTRY_VAR_AVAILABLE -> promise.resolve("lang_country_var_available");
      case TextToSpeech.ERROR_INVALID_REQUEST ->
        promise.reject("E_VOICE_INVALID_REQUEST", "Failure caused by an invalid request");
      case TextToSpeech.ERROR_NETWORK ->
        promise.reject("E_VOICE_NETWORK", "Failure caused by a network connectivity problems");
      case TextToSpeech.ERROR_NETWORK_TIMEOUT ->
        promise.reject("E_VOICE_NETWORK", "Failure caused by network timeout.");
      case TextToSpeech.ERROR_NOT_INSTALLED_YET ->
        promise.reject("E_VOICE_INSTALL", "Unfinished download of voice data");
      case TextToSpeech.ERROR_OUTPUT ->
        promise.reject("E_VOICE_OUTPUT", "Failure related to the output (audio device or a file)");
      case TextToSpeech.ERROR_SERVICE ->
        promise.reject("E_VOICE_SERVICE", "Failure of a TTS service");
      case TextToSpeech.ERROR_SYNTHESIS ->
        promise.reject("E_VOICE_SYNTHESIS", "Failure of a TTS engine to synthesize the given input");
      case TextToSpeech.LANG_MISSING_DATA ->
        promise.reject("E_VOICE_LANG", "Language data is missing");
      case TextToSpeech.LANG_NOT_SUPPORTED ->
        promise.reject("E_VOICE_LANG", "Language is not supported");
      default -> promise.reject("E_VOICE_UNKNOWN", "Unknown error code: " + statusCode);
    }
  }

  @ReactMethod
  public void isAvailable(Promise promise) {
    promise.resolve(initialized);
  }

  @ReactMethod
  public void setDucking(Boolean ducking, Promise promise) {
    this.ducking = ducking;
    promise.resolve(null);
  }

  @ReactMethod
  public void isSpeaking(Promise promise) {
    promise.resolve(isSpeaking);
  }

  @ReactMethod
  public void speak(String utterance, ReadableMap params, Promise promise) {
    if (!isInitialized(promise)) {
      return;
    }

    if (ducking) {
      int amResult = audioManager.requestAudioFocus(audioFocusRequest);

      if (amResult != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
        promise.reject("E_VOICE_FOCUS", "Failed to request audio focus");
        return;
      }
    }

    float speechRate = params.hasKey("rate") ? (float) params.getDouble("rate") : 1.0f;
    tts.setSpeechRate(speechRate);

    String utteranceId = Integer.toString(utterance.hashCode());

    Bundle bundle = new Bundle();
    bundle.putInt(TextToSpeech.Engine.KEY_PARAM_STREAM, AudioManager.STREAM_MUSIC);
    bundle.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
    bundle.putFloat(TextToSpeech.Engine.KEY_PARAM_PAN, 0.0f);

    int speakResult = tts.speak(utterance, TextToSpeech.QUEUE_ADD, bundle, utteranceId);
    if (speakResult == TextToSpeech.SUCCESS) {
      promise.resolve(utteranceId);
    } else {
      settlePromiseWithStatusCode(speakResult, promise);
    }
  }

  @ReactMethod
  public void stop(Promise promise) {
    if (!isInitialized(promise)) {
      return;
    }

    int result = tts.stop();
    boolean resultValue = (result == TextToSpeech.SUCCESS) ? Boolean.TRUE : Boolean.FALSE;
    promise.resolve(resultValue);
  }

  /**
   * called on React Native Reloading JavaScript
   * <a href="https://stackoverflow.com/questions/15563361/tts-leaked-serviceconnection">...</a>
   */
  @Override
  public void onCatalystInstanceDestroy() {
    super.onCatalystInstanceDestroy();
    if (tts != null) {
      tts.stop();
      tts.shutdown();
    }
  }

  private void sendEvent(String eventName, WritableMap params) {
    getReactApplicationContext()
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
      .emit(eventName, params);
  }

  @Override
  public void onAudioFocusChange(int focusChange) {
    switch (focusChange) {
      case AudioManager.AUDIOFOCUS_GAIN ->
        // 이제부터 AudioFocus는 우리 앱의 소유!
        Log.d(TAG, "AudioFocus >> AUDIOFOCUS_GAIN");
      case AudioManager.AUDIOFOCUS_GAIN_TRANSIENT ->
        // 일시적으로 AudioFocus를 가져온다.
        Log.d(TAG, "AudioFocus >> AUDIOFOCUS_GAIN_TRANSIENT");
      case AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK ->
        // 15초 이상 점유하면 안 된다. 앱의 소리가 나지만, Background App의 사운드가 작게 들릴 수 있다.
        Log.d(TAG, "AudioFocus >> AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK");
      case AudioManager.AUDIOFOCUS_LOSS -> Log.d(TAG, "AudioFocus >> AUDIOFOCUS_LOSS");
      case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT ->
        // 일시적인 LOSS로, 잠깐 사용한 App이 점유를 끝내면 가장 마지막에 GAIN한 App이 AudioFocus를 점유한다.
        Log.d(TAG, "AudioFocus >> AUDIOFOCUS_LOSS_TRANSIENT");
      case AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK ->
        // 볼륨을 낮추는 것을 권장한다.
        Log.d(TAG, "AudioFocus >> AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK");
      case AudioManager.AUDIOFOCUS_REQUEST_FAILED ->
        // 요청 실패할 경우의 로직을 추가한다.
        Log.d(TAG, "AudioFocus >> AUDIOFOCUS_REQUEST_FAILED");
    }
  }
}

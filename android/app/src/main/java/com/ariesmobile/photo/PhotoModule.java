package com.ariesmobile.photo;

import android.content.ContentResolver;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.database.Cursor;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.provider.MediaStore;
import android.provider.MediaStore.Images;
import android.util.Log;

import androidx.activity.result.PickVisualMediaRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.Nullable;

import com.ariesmobile.MainActivity;
import com.facebook.common.logging.FLog;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeArray;
import com.facebook.react.bridge.WritableNativeMap;
import com.facebook.react.common.ReactConstants;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;

public class PhotoModule extends ReactContextBaseJavaModule {
  public static final String TAG = "PhotoModule";

  private static final String[] PROJECTION = {
    Images.Media._ID,
    Images.Media.MIME_TYPE,
    Images.Media.BUCKET_DISPLAY_NAME,
    Images.Media.DATE_TAKEN,
    MediaStore.Images.Media.DATA,
    MediaStore.MediaColumns.DATE_ADDED,
    MediaStore.MediaColumns.DATE_MODIFIED,
    MediaStore.MediaColumns.WIDTH,
    MediaStore.MediaColumns.HEIGHT,
    MediaStore.MediaColumns.SIZE,
    MediaStore.MediaColumns.DATA,
    MediaStore.MediaColumns.ORIENTATION,
  };

  private static final String INCLUDE_FILENAME = "filename";
  private static final String INCLUDE_FILE_SIZE = "fileSize";
  private static final String INCLUDE_FILE_EXTENSION = "fileExtension";
  private static final String INCLUDE_LOCATION = "location";
  private static final String INCLUDE_IMAGE_SIZE = "imageSize";
  private static final String INCLUDE_PLAYABLE_DURATION = "playableDuration";
  private static final String INCLUDE_ORIENTATION = "orientation";
  private static final String INCLUDE_ALBUMS = "albums";

  private ReactApplicationContext mContext;

  public PhotoModule(ReactApplicationContext reactContext) {
    super(reactContext);

    this.mContext = reactContext;
  }

  // Required for rn built in EventEmitter Calls.
  @ReactMethod
  public void addListener(String eventName) {

  }

  @ReactMethod
  public void removeListeners(Integer count) {

  }

  @Override
  public String getName() {
    return "PhotoModule";
  }

  private void sendEvent(String eventName, @Nullable WritableMap params) {
    this.getReactApplicationContext()
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
      .emit(eventName, params);
  }

  private static boolean putImageSize(
    ContentResolver resolver,
    Cursor media,
    WritableMap image,
    int widthIndex,
    int heightIndex,
    int orientationIndex,
    Uri photoUri) {
    image.putNull("width");
    image.putNull("height");

    boolean success = true;

    int width = media.getInt(widthIndex);
    int height = media.getInt(heightIndex);

    /* If the columns don't contain the size information, read the media file */
    if (width <= 0 || height <= 0) {
      @Nullable AssetFileDescriptor mediaDescriptor = null;
      try {
        mediaDescriptor = resolver.openAssetFileDescriptor(photoUri, "r");
      } catch (FileNotFoundException e) {
        success = false;
        FLog.e(ReactConstants.TAG, "Could not open asset file " + photoUri.toString(), e);
      }
      if (mediaDescriptor != null) {
        BitmapFactory.Options options = new BitmapFactory.Options();
        // Set inJustDecodeBounds to true so we don't actually load the Bitmap, but only get its
        // dimensions instead.
        options.inJustDecodeBounds = true;
        BitmapFactory.decodeFileDescriptor(mediaDescriptor.getFileDescriptor(), null, options);
        width = options.outWidth;
        height = options.outHeight;

        try {
          mediaDescriptor.close();
        } catch (IOException e) {
          FLog.e(
            ReactConstants.TAG,
            "Can't close media descriptor "
              + photoUri.toString(),
            e);
        }
      }
    }

    if (!media.isNull(orientationIndex)) {
      int orientation = media.getInt(orientationIndex);
      if (orientation >= 0 && orientation % 180 != 0) {
        int temp = width;
        width = height;
        height = temp;
      }
    }

    image.putInt("width", width);
    image.putInt("height", height);
    return success;
  }

  //---------------------------------------------------------------
  // EXPORTED METHODS
  //---------------------------------------------------------------

  @ReactMethod
  public void openLimitedLibraryPicker() {
    MainActivity activity = (MainActivity) this.getReactApplicationContext().getCurrentActivity();
    if (activity == null) {
      Log.d(TAG, "Failed to openLimitedLibraryPicker");
      return;
    }


    activity.onActivityResultForPhotoPicker = result -> {
      ContentResolver resolver = getReactApplicationContext().getContentResolver();

      WritableMap response = new WritableNativeMap();
      WritableArray images = new WritableNativeArray();


      result.forEach(uri -> {
        Cursor media = resolver.query(uri, PROJECTION, null, null);
        media.moveToFirst();

//        int idIndex = media.getColumnIndex(Images.Media._ID);
//        int mimeTypeIndex = media.getColumnIndex(Images.Media.MIME_TYPE);
//        int groupNameIndex = media.getColumnIndex(Images.Media.BUCKET_DISPLAY_NAME);
//        int dateTakenIndex = media.getColumnIndex(Images.Media.DATE_TAKEN);
//        int dateAddedIndex = media.getColumnIndex(MediaStore.MediaColumns.DATE_ADDED);
//        int dateModifiedIndex = media.getColumnIndex(MediaStore.MediaColumns.DATE_MODIFIED);
        int widthIndex = media.getColumnIndex(MediaStore.MediaColumns.WIDTH);
        int heightIndex = media.getColumnIndex(MediaStore.MediaColumns.HEIGHT);
        int sizeIndex = media.getColumnIndex(MediaStore.MediaColumns.SIZE);
        int dataIndex = media.getColumnIndex(MediaStore.MediaColumns.DATA);
        int orientationIndex = media.getColumnIndex(MediaStore.MediaColumns.ORIENTATION);

        WritableMap map = new WritableNativeMap();

        Uri photoUri = Uri.parse("file://" + media.getString(dataIndex));
        map.putString("filePath", photoUri.toString());

        File file = new File(media.getString(dataIndex));
        map.putString("fileName", file.getName());

        map.putDouble("fileSize", media.getLong(sizeIndex));

        boolean imageInfoSuccess = putImageSize(resolver, media, map, widthIndex, heightIndex, orientationIndex, photoUri);

        if (imageInfoSuccess) {
          images.pushMap(map);
        }

        media.close();
      });

      response.putArray("images", images);

      sendEvent("UpdateSelectedImages", response);

      return null;
    };

    activity.getMStartForResult().launch(new PickVisualMediaRequest.Builder()
      .setMediaType(ActivityResultContracts.PickVisualMedia.ImageOnly.INSTANCE)
      .build());
  }
}

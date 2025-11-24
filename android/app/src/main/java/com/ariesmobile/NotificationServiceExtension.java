package com.ariesmobile;

import android.app.ActivityManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

import androidx.annotation.Keep;

import com.facebook.react.HeadlessJsTaskService;
import com.onesignal.notifications.IActionButton;
import com.onesignal.notifications.IDisplayableMutableNotification;
import com.onesignal.notifications.INotificationReceivedEvent;
import com.onesignal.notifications.INotificationServiceExtension;

import java.util.List;

@Keep // Keep is required to prevent minification from renaming or removing your class
public class NotificationServiceExtension implements INotificationServiceExtension {
  private static final String TAG = "NotificationServiceExtension";

   @Override
   public void onNotificationReceived(INotificationReceivedEvent event) {
     Context context = event.getContext().getApplicationContext();

     if (this.isAppOnForeground(context)) {
       return;
     }

     try {
       Intent backgroundIntent = new Intent(context, NotificationHeadlessService.class);
       backgroundIntent.putExtra("notification", event.getNotification().getRawPayload());
       ComponentName name = context.startForegroundService(backgroundIntent);
       if (name != null) {
         HeadlessJsTaskService.acquireWakeLockNow(context);
       }
     } catch (IllegalStateException ex) {
       // By default, data only messages are "default" priority and cannot trigger Headless tasks
       Log.e(TAG, "Background messages only work if the message priority is set to 'high'", ex);
     }
   }

   private boolean isAppOnForeground(Context context) {
    /**
     We need to check if app is in foreground otherwise the app will crash.
     https://stackoverflow.com/questions/8489993/check-android-application-is-in-foreground-or-not
     **/
    ActivityManager activityManager = (ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE);
    List<ActivityManager.RunningAppProcessInfo> appProcesses = activityManager.getRunningAppProcesses();
    if (appProcesses == null) {
        return false;
    }
    final String packageName = context.getPackageName();
    for (ActivityManager.RunningAppProcessInfo appProcess : appProcesses) {
        if (appProcess.importance ==
                ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND &&
                appProcess.processName.equals(packageName)) {
            return true;
        }
    }
    return false;
  }
}

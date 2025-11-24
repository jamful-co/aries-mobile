package com.ariesmobile;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import com.facebook.react.HeadlessJsTaskService;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.jstasks.HeadlessJsTaskConfig;

import javax.annotation.Nullable;

public class NotificationHeadlessService extends HeadlessJsTaskService {
  private static final long TIMEOUT_DEFAULT = 60000;
  private static final String TIMEOUT_JSON_KEY = "messaging_android_headless_task_timeout";
  private static final String TASK_KEY = "NotificationHeadlessTask";

  @Override
  public void onCreate() {
    super.onCreate();

    Context mContext = this.getApplicationContext();
    String CHANNEL_ID = "data-sync";
    String CHANNEL_NAME = "데이터 동기화";

    NotificationChannel channel = new NotificationChannel(CHANNEL_ID, CHANNEL_NAME, NotificationManager.IMPORTANCE_LOW);
    ((NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE)).createNotificationChannel(channel);

    Notification notification =
      new Notification.Builder(mContext, CHANNEL_ID)
        .setContentTitle("운동 데이터 동기화")
        .setContentText(mContext.getPackageName())
        .setSmallIcon(R.drawable.ic_stat_onesignal_default)
        .build();

    startForeground(1, notification);
  }

  @Override
  protected @Nullable HeadlessJsTaskConfig getTaskConfig(Intent intent) {
    Bundle extras = intent.getExtras();
    if (extras == null) {
      return null;
    }

    return new HeadlessJsTaskConfig(
        TASK_KEY,
        Arguments.fromBundle(extras),
        TIMEOUT_DEFAULT, // timeout in milliseconds for the task
        false // optional: defines whether or not the task is allowed in foreground. Default is false
    );
  }
}

package com.buddyhub.wfh;
import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;

final class NativePush {
 static final String CHANNEL="buddyhub_updates";
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("buddyhub_native_notifications",Context.MODE_PRIVATE);}
 static String device(Context c){SharedPreferences p=prefs(c);String id=p.getString("device","");if(id.isEmpty()){id=java.util.UUID.randomUUID().toString();p.edit().putString("device",id).commit();}return id;}
 static boolean allowed(Context c){
  NotificationManager n=c.getSystemService(NotificationManager.class);
  if(Build.VERSION.SDK_INT>=33&&c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)return false;
  if(n==null||(Build.VERSION.SDK_INT>=24&&!n.areNotificationsEnabled()))return false;
  if(Build.VERSION.SDK_INT>=26){NotificationChannel ch=n.getNotificationChannel(CHANNEL);if(ch!=null&&ch.getImportance()==NotificationManager.IMPORTANCE_NONE)return false;}
  return true;
 }
 static void channel(Context c){
  if(Build.VERSION.SDK_INT>=26){NotificationManager n=c.getSystemService(NotificationManager.class);if(n!=null)n.createNotificationChannel(new NotificationChannel(CHANNEL,"BuddyHub reminders and messages",NotificationManager.IMPORTANCE_HIGH));}
 }
 static void deactivate(Context c){
  prefs(c).edit().remove("lease").remove("account").remove("expires").commit();
  NotificationManager n=c.getSystemService(NotificationManager.class);if(n!=null)n.cancelAll();
 }
}

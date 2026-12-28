package com.buddyhub.wfh;
import android.app.*;
import android.content.*;
import android.os.Build;
import com.google.firebase.messaging.*;
import java.util.Map;

public class BuddyMessagingService extends FirebaseMessagingService {
 private static String value(Map<String,String> data,String key,String fallback){String v=data.get(key);return v==null?fallback:v;}
 @Override public void onMessageReceived(RemoteMessage msg){
  Map<String,String>d=msg.getData();SharedPreferences p=NativePush.prefs(this);
  String lease=p.getString("lease","");long now=System.currentTimeMillis();
  if(lease.isEmpty()||!lease.equals(d.get("lease"))||p.getLong("expires",0)<=now||!NativePush.allowed(this))return;
  try{if(Long.parseLong(value(d,"expiresAt","0"))<=now)return;}catch(NumberFormatException e){return;}
  NativePush.channel(this);
  String tag=value(d,"tag","buddyhub");
  Intent open=new Intent(this,MainActivity.class).putExtra("notification_page",value(d,"page","Today")).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
  PendingIntent pi=PendingIntent.getActivity(this,tag.hashCode(),open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
  Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(this,NativePush.CHANNEL):new Notification.Builder(this).setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
  b.setSmallIcon(R.drawable.ic_notification).setContentTitle(value(d,"title","BuddyHub")).setContentText(value(d,"body","Open BuddyHub to view your update.")).setStyle(new Notification.BigTextStyle().bigText(value(d,"body","Open BuddyHub to view your update."))).setContentIntent(pi).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PRIVATE).setColor(0xff6355d3);
  NotificationManager n=getSystemService(NotificationManager.class);if(n!=null)n.notify(tag,1,b.build());
 }
 // Firebase can rotate the token. The web app re-registers it for the current signed-in account whenever opened.
 @Override public void onNewToken(String token){super.onNewToken(token);}
}

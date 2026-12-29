package com.buddyhub.wfh;
import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.widget.FrameLayout;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsAnimationCompat;
import java.util.List;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import androidx.webkit.*;
import com.google.firebase.messaging.FirebaseMessaging;
import org.json.JSONObject;
import java.util.Collections;
import java.util.Arrays;

public class MainActivity extends Activity {
 private WebView web;
 private FrameLayout safeRoot;
 private boolean imeOpen=false;
 private static final String HOME="https://rvworkclaude-sudo.github.io/wfh-buddies/";
 private static final String ORIGIN="https://rvworkclaude-sudo.github.io";
 private static final int NOTIFY=71, PICK=72;
 private JavaScriptReplyProxy permissionReply;
 private String permissionId;
 private ValueCallback<Uri[]> fileReply;
 private static boolean trusted(Uri u){return u!=null&&"https".equals(u.getScheme())&&"rvworkclaude-sudo.github.io".equals(u.getHost())&&(u.getPort()==-1||u.getPort()==443)&&u.getUserInfo()==null&&u.getPath()!=null&&u.getPath().startsWith("/wfh-buddies/");}
 @Override public void onCreate(Bundle state){
  super.onCreate(state);NativePush.channel(this);
  // Give the WebView a measured safe content rectangle instead of padding the
  // WebView itself, which can still draw web content under Android system bars.
  Window window=getWindow();
  WindowCompat.setDecorFitsSystemWindows(window,false);
  window.setStatusBarColor(Color.TRANSPARENT);
  window.setNavigationBarColor(Build.VERSION.SDK_INT>=26?Color.TRANSPARENT:Color.BLACK);
  window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
  if(Build.VERSION.SDK_INT>=29){
   window.setStatusBarContrastEnforced(false);
   window.setNavigationBarContrastEnforced(false);
  }
  safeRoot=new FrameLayout(this);
  safeRoot.setClipToPadding(true);
  web=new WebView(this);
  safeRoot.addView(web,new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.MATCH_PARENT));
  ViewCompat.setOnApplyWindowInsetsListener(safeRoot,(view,insets)->{
   applySafeInsets(view,insets);
   return WindowInsetsCompat.CONSUMED;
  });
  ViewCompat.setWindowInsetsAnimationCallback(safeRoot,new WindowInsetsAnimationCompat.Callback(WindowInsetsAnimationCompat.Callback.DISPATCH_MODE_STOP){
   @Override public WindowInsetsCompat onProgress(WindowInsetsCompat insets,List<WindowInsetsAnimationCompat> runningAnimations){
    applySafeInsets(safeRoot,insets);
    return insets;
   }
  });
  setContentView(safeRoot);
  applyAppearance(getPreferences(MODE_PRIVATE).getString("appearance","light"));
  ViewCompat.requestApplyInsets(safeRoot);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setBuiltInZoomControls(true);s.setDisplayZoomControls(false);s.setUserAgentString(s.getUserAgentString()+" BuddyHubAndroid/1.8");
  web.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){if(fileReply!=null)fileReply.onReceiveValue(null);fileReply=cb;try{startActivityForResult(params.createIntent(),PICK);return true;}catch(Exception ex){fileReply=null;cb.onReceiveValue(null);return true;}}
  });
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){Uri u=r.getUrl();if(trusted(u))return false;if(!r.isForMainFrame())return true;if("https".equals(u.getScheme())||"mailto".equals(u.getScheme())){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception ignored){}}return true;}
  });
  if(WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)){
   WebViewCompat.addWebMessageListener(web,"BuddyHubAndroid",Collections.singleton(ORIGIN),(v,m,origin,main,reply)->{
    if(!main||!("https".equals(origin.getScheme())&&"rvworkclaude-sudo.github.io".equals(origin.getHost())&&(origin.getPort()==-1||origin.getPort()==443))||!trusted(Uri.parse(v.getUrl()==null?"":v.getUrl())))return;
    handle(m.getData(),reply);
   });
  }
  if(getIntent().hasExtra("notification_page"))openNotification(getIntent());
  else if(state==null||web.restoreState(state)==null)web.loadUrl(HOME);
 }
 private void applyAppearance(String theme){
  int panel,background; boolean dark=false;
  switch(theme){
   case "dark":panel=Color.rgb(27,34,48);background=Color.rgb(16,20,28);dark=true;break;
   case "midnight":panel=Color.rgb(20,32,57);background=Color.rgb(11,18,33);dark=true;break;
   case "ocean":panel=Color.WHITE;background=Color.rgb(238,247,249);break;
   case "paper":panel=Color.rgb(255,252,246);background=Color.rgb(246,242,233);break;
   default:theme="light";panel=Color.WHITE;background=Color.rgb(245,247,251);
  }
  safeRoot.setBackgroundColor(panel);
  web.setBackgroundColor(background);
  WindowCompat.getInsetsController(getWindow(),safeRoot).setAppearanceLightStatusBars(!dark);
  WindowCompat.getInsetsController(getWindow(),safeRoot).setAppearanceLightNavigationBars(!dark);
  getPreferences(MODE_PRIVATE).edit().putString("appearance",theme).apply();
 }
 private void applySafeInsets(View view,WindowInsetsCompat insets){
  Insets bars=insets.getInsets(WindowInsetsCompat.Type.systemBars()|WindowInsetsCompat.Type.displayCutout());
  Insets keyboard=insets.getInsets(WindowInsetsCompat.Type.ime());
  view.setPadding(Math.max(bars.left,keyboard.left),Math.max(bars.top,keyboard.top),Math.max(bars.right,keyboard.right),Math.max(bars.bottom,keyboard.bottom));
  boolean visible=insets.isVisible(WindowInsetsCompat.Type.ime());
  if(visible!=imeOpen){imeOpen=visible;if(web!=null)web.post(()->web.evaluateJavascript("window.dispatchEvent(new CustomEvent('buddyhub-keyboard',{detail:"+visible+"}))",null));}
 }
 private void send(JavaScriptReplyProxy r,String id,JSONObject result,String error){
  try{JSONObject o=new JSONObject().put("id",id);if(error==null)o.put("result",result);else o.put("error",error);r.postMessage(o.toString());}catch(Exception ignored){}
 }
 private JSONObject status(){
  SharedPreferences p=NativePush.prefs(this);try{return new JSONObject().put("device",NativePush.device(this)).put("account",p.getString("account","")).put("lease",p.getString("lease","")).put("expires",p.getLong("expires",0)).put("allowed",NativePush.allowed(this));}catch(Exception e){return new JSONObject();}
 }
 private void token(JavaScriptReplyProxy r,String id){
  FirebaseMessaging.getInstance().getToken().addOnCompleteListener(this,task->{
   if(!task.isSuccessful()){send(r,id,null,"Cannot obtain a Firebase token. Check Google Play services and your internet connection.");return;}
   try{send(r,id,status().put("token",task.getResult()),null);}catch(Exception ex){send(r,id,null,"Could not prepare device notifications.");}
  });
 }
 private void handle(String raw,JavaScriptReplyProxy r){
  String id="";try{JSONObject x=new JSONObject(raw);id=x.getString("id");String op=x.getString("op");
   switch(op){
    case "status":send(r,id,status(),null);break;
    case "theme":
     String theme=x.optString("theme","light");
     if(!Arrays.asList("light","dark","midnight","ocean","paper").contains(theme)){send(r,id,null,"Invalid appearance.");break;}
     applyAppearance(theme);send(r,id,new JSONObject().put("theme",theme),null);break;
    case "prepare":
     if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){
      if(permissionReply!=null){send(r,id,null,"Notification permission request is already open.");break;}
      permissionReply=r;permissionId=id;requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},NOTIFY);
     }else if(!NativePush.allowed(this))send(r,id,null,"Allow BuddyHub notifications in Android Settings → Apps → BuddyHub → Notifications.");
     else token(r,id);break;
    case "token":if(NativePush.allowed(this))token(r,id);else send(r,id,null,"Android notifications are disabled.");break;
    case "activate":
     String lease=x.getString("lease"),account=x.getString("account");long expiry=x.getLong("expires");
     if(!lease.matches("[A-Za-z0-9_-]{20,80}")||account.isEmpty()||expiry<=System.currentTimeMillis()||!NativePush.allowed(this)){send(r,id,null,"Notification authorization is invalid or Android permission is disabled.");break;}
     NativePush.prefs(this).edit().putString("lease",lease).putString("account",account).putLong("expires",expiry).commit();
     FirebaseMessaging.getInstance().setAutoInitEnabled(true);send(r,id,status(),null);break;
    case "deactivate":NativePush.deactivate(this);FirebaseMessaging.getInstance().setAutoInitEnabled(false);send(r,id,status(),null);break;
    default:send(r,id,null,"Unknown notification operation.");
   }
  }catch(Exception ex){send(r,id,null,"Could not complete Android notification operation.");}
 }
 @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] results){
  super.onRequestPermissionsResult(request,permissions,results);
  if(request==NOTIFY&&permissionReply!=null){JavaScriptReplyProxy r=permissionReply;String id=permissionId;permissionReply=null;permissionId=null;if(NativePush.allowed(this))token(r,id);else send(r,id,null,"Permission denied. Enable notifications in Android Settings → Apps → BuddyHub.");}
 }
 @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request==PICK&&fileReply!=null){fileReply.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));fileReply=null;}}
 private void openNotification(Intent intent){String page=intent.getStringExtra("notification_page");if(page==null||!Arrays.asList("Today","Overview","Calendar","My pay","Messages").contains(page))web.loadUrl(HOME);else web.loadUrl(HOME+"?page="+Uri.encode(page));intent.removeExtra("notification_page");}
 @Override protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);if(i.hasExtra("notification_page"))openNotification(i);}
 @Override protected void onSaveInstanceState(Bundle b){web.saveState(b);super.onSaveInstanceState(b);}
 @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
}

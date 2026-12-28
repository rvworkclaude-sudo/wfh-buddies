package com.buddyhub.wfh;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.content.Intent;
import android.net.Uri;
import android.view.View;
public class MainActivity extends Activity {
 private WebView web;
 private static final String HOME="https://rvworkclaude-sudo.github.io/wfh-buddies/";
 @Override public void onCreate(Bundle state) {
  super.onCreate(state); web=new WebView(this); setContentView(web);
  if(android.os.Build.VERSION.SDK_INT>=35) web.setOnApplyWindowInsetsListener((v,i)->{ android.graphics.Insets b=i.getInsets(android.view.WindowInsets.Type.systemBars()); v.setPadding(b.left,b.top,b.right,b.bottom); return i; });
  WebSettings s=web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){ @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){ Uri u=r.getUrl(); if("https".equals(u.getScheme()) && "rvworkclaude-sudo.github.io".equals(u.getHost()) && u.getPath()!=null && u.getPath().startsWith("/wfh-buddies/")) return false; if("https".equals(u.getScheme()) || "mailto".equals(u.getScheme())) {try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception ignored){}} return true; }});
  if(state==null || web.restoreState(state)==null) web.loadUrl(HOME);
 }
 @Override protected void onSaveInstanceState(Bundle b){web.saveState(b);super.onSaveInstanceState(b);}
 @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
}

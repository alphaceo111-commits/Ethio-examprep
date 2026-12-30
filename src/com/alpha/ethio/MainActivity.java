package com.alpha.ethio;

import android.Manifest;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.Context;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.URLUtil;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

public class MainActivity extends Activity {
  private static final int DOWNLOAD_PERMISSION = 41;
  private WebView w;
  private String pendingUrl, pendingUserAgent, pendingDisposition, pendingMime;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this);
    w.getSettings().setJavaScriptEnabled(true);
    w.getSettings().setDomStorageEnabled(true);
    w.getSettings().setAllowFileAccess(true);
    w.getSettings().setSupportMultipleWindows(false);
    w.setBackgroundColor(0xff061c66);
    w.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        if (!request.isForMainFrame()) return false;
        Uri uri = request.getUrl();
        if ("https".equalsIgnoreCase(uri.getScheme())) {
          String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
          if (host.equals("youtube.com") || host.endsWith(".youtube.com") || host.equals("youtu.be")) {
            Toast.makeText(MainActivity.this, "Video lessons stay inside ETHIO EXAM PREP.", Toast.LENGTH_SHORT).show();
            return true;
          }
          return false;
        }
        return true;
      }
      @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
        Uri uri = Uri.parse(url);
        if ("https".equalsIgnoreCase(uri.getScheme())) {
          String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
          if (host.equals("youtube.com") || host.endsWith(".youtube.com") || host.equals("youtu.be")) {
            Toast.makeText(MainActivity.this, "Video lessons stay inside ETHIO EXAM PREP.", Toast.LENGTH_SHORT).show();
            return true;
          }
          return false;
        }
        return true;
      }
    });
    w.setDownloadListener(new DownloadListener() {
      @Override public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimeType, long contentLength) {
        Uri uri = Uri.parse(url);
        if (!"https".equalsIgnoreCase(uri.getScheme())) {
          Toast.makeText(MainActivity.this, "Only secure HTTPS downloads are allowed.", Toast.LENGTH_LONG).show();
          return;
        }
        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
          pendingUrl = url; pendingUserAgent = userAgent; pendingDisposition = contentDisposition; pendingMime = mimeType;
          requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, DOWNLOAD_PERMISSION);
          return;
        }
        startDownload(url, userAgent, contentDisposition, mimeType);
      }
    });
    setContentView(w);
    w.loadUrl("file:///android_asset/index.html");
  }

  private void startDownload(String url, String userAgent, String disposition, String mimeType) {
    try {
      String name = URLUtil.guessFileName(url, disposition, mimeType);
      name = name.replaceAll("[^A-Za-z0-9._-]", "_");
      DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
      request.setTitle(name);
      request.setDescription("ETHIO EXAM PREP download");
      request.setMimeType(mimeType);
      request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
      request.setAllowedOverMetered(true);
      if (Build.VERSION.SDK_INT >= 24) request.setAllowedOverRoaming(false);
      request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "EthioExamPrep_" + name);
      String cookie = CookieManager.getInstance().getCookie(url);
      if (cookie != null) request.addRequestHeader("Cookie", cookie);
      if (userAgent != null) request.addRequestHeader("User-Agent", userAgent);
      ((DownloadManager)getSystemService(Context.DOWNLOAD_SERVICE)).enqueue(request);
      Toast.makeText(this, "Download started: " + name, Toast.LENGTH_LONG).show();
    } catch (Exception e) {
      Toast.makeText(this, "Could not start download. Please try again.", Toast.LENGTH_LONG).show();
    }
  }

  @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
    super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    if (requestCode == DOWNLOAD_PERMISSION) {
      if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED && pendingUrl != null) {
        startDownload(pendingUrl, pendingUserAgent, pendingDisposition, pendingMime);
      } else {
        Toast.makeText(this, "Storage permission is needed to save this download.", Toast.LENGTH_LONG).show();
      }
      pendingUrl = pendingUserAgent = pendingDisposition = pendingMime = null;
    }
  }

  @Override public void onBackPressed() {
    if (w != null && w.canGoBack()) w.goBack();
    else super.onBackPressed();
  }
}

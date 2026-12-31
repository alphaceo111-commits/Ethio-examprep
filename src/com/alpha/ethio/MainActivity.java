package com.alpha.ethio;

import android.Manifest;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.Context;
import android.content.pm.PackageManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.URLUtil;
import android.webkit.WebView;
import android.webkit.WebChromeClient;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import android.webkit.JavascriptInterface;
import android.webkit.WebViewClient;
import android.widget.Toast;

public class MainActivity extends Activity {
  private static final int DOWNLOAD_PERMISSION = 41;
  private WebView w;
  private String pendingUrl, pendingUserAgent, pendingDisposition, pendingMime;
  private static final int FILE_CHOOSER_REQUEST = 42;
  private ValueCallback<Uri[]> pendingFileCallback;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this);
    w.getSettings().setJavaScriptEnabled(true);
    w.addJavascriptInterface(new Object() {
      @JavascriptInterface public int getVersionCode() {
        try {
          android.content.pm.PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
          return info.versionCode;
        } catch (Exception e) { return 0; }
      }
      @JavascriptInterface public String getVersionName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; }
        catch (Exception e) { return ""; }
      }
    }, "EthioApp");
    w.getSettings().setDomStorageEnabled(true);
    w.getSettings().setAllowFileAccess(true);
    w.getSettings().setSupportMultipleWindows(false);
    w.getSettings().setMediaPlaybackRequiresUserGesture(false);
    CookieManager.getInstance().setAcceptThirdPartyCookies(w, true);
    w.setBackgroundColor(0xff061c66);
    // Android WebView does not open HTML file inputs unless the host Activity
    // implements WebChromeClient.onShowFileChooser. This enables every admin PDF picker.
    w.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
        if (pendingFileCallback != null) pendingFileCallback.onReceiveValue(null);
        pendingFileCallback = filePathCallback;
        Intent intent;
        try {
          intent = fileChooserParams.createIntent();
        } catch (Exception e) {
          intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
          intent.addCategory(Intent.CATEGORY_OPENABLE);
          intent.setType("application/pdf");
        }
        try {
          startActivityForResult(intent, FILE_CHOOSER_REQUEST);
          return true;
        } catch (Exception e) {
          pendingFileCallback = null;
          filePathCallback.onReceiveValue(null);
          Toast.makeText(MainActivity.this, "No file manager is available on this device.", Toast.LENGTH_LONG).show();
          return false;
        }
      }
    });
    w.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
        Uri uri = Uri.parse(url);
        // Keep HTTPS navigation—including embedded YouTube player requests—inside this WebView.
        // The app never launches an external browser for lesson playback.
        if ("https".equalsIgnoreCase(uri.getScheme())) return false;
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

  @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
    super.onActivityResult(requestCode, resultCode, data);
    if (requestCode == FILE_CHOOSER_REQUEST) {
      if (pendingFileCallback != null) {
        Uri[] results = null;
        if (resultCode == RESULT_OK && data != null) {
          if (data.getClipData() != null) {
            int count = data.getClipData().getItemCount();
            results = new Uri[count];
            for (int i = 0; i < count; i++) results[i] = data.getClipData().getItemAt(i).getUri();
          } else if (data.getData() != null) {
            results = new Uri[]{data.getData()};
          }
        }
        pendingFileCallback.onReceiveValue(results);
        pendingFileCallback = null;
      }
      return;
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

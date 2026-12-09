package com.refos.referee;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
      @Override public void handleOnBackPressed() {
        WebView webView = getBridge() == null ? null : getBridge().getWebView();
        if (webView == null) { moveTaskToBack(true); return; }
        webView.evaluateJavascript("!window.dispatchEvent(new Event('refos:android-back',{cancelable:true}))", handled -> {
          if ("true".equals(handled)) return;
          if (webView.canGoBack()) webView.goBack();
          else moveTaskToBack(true);
        });
      }
    });
  }
}

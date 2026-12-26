package com.voyagersquare.firechess;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONObject;

public class MainActivity extends Activity {

    private static final String APP_URL = "file:///android_asset/index.html";
    private WebView webView;
    private StockfishEngine stockfish;
    private OnBackInvokedCallback backCallback;

    public class StockfishBridge {
        @JavascriptInterface
        public boolean isAvailable() {
            return stockfish != null && stockfish.isAvailable();
        }

        @JavascriptInterface
        public boolean start() {
            return stockfish != null && stockfish.start();
        }

        @JavascriptInterface
        public void send(String cmd) {
            if (stockfish != null) {
                stockfish.send(cmd);
            }
        }

        @JavascriptInterface
        public void stopSearch() {
            if (stockfish != null) {
                stockfish.stopSearch();
            }
        }

        @JavascriptInterface
        public int getRecommendedThreads() {
            int cores = Runtime.getRuntime().availableProcessors();
            return Math.max(1, Math.min(4, cores / 2));
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        int barColor = Color.parseColor("#1a2226");
        window.setStatusBarColor(barColor);
        window.setNavigationBarColor(barColor);

        stockfish = new StockfishEngine(this, line -> runOnUiThread(() -> {
            if (webView != null) {
                String quoted = JSONObject.quote(line);
                webView.evaluateJavascript(
                        "window.onStockfishLine && window.onStockfishLine(" + quoted + ");",
                        null
                );
            }
        }));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#11171a"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setTextZoom(100);

        webView.addJavascriptInterface(new StockfishBridge(), "StockfishNative");
        webView.setWebChromeClient(new WebChromeClient());
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !"file".equals(request.getUrl().getScheme());
            }
        });

        setContentView(webView);

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(APP_URL);
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            backCallback = this::handleBackNavigation;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    backCallback
            );
        }
    }

    private void handleBackNavigation() {
        if (webView == null) {
            finish();
            return;
        }
        webView.evaluateJavascript(
                "typeof window.handleAndroidBack === 'function' && window.handleAndroidBack()",
                value -> {
                    if (!"true".equals(value)) {
                        finish();
                    }
                }
        );
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        handleBackNavigation();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
    }

    @Override
    protected void onPause() {
        if (stockfish != null) {
            stockfish.stopSearch();
        }
        if (webView != null) {
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
            backCallback = null;
        }
        if (stockfish != null) {
            stockfish.destroy();
            stockfish = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}

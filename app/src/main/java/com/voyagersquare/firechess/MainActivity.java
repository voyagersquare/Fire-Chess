package com.voyagersquare.firechess;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

public class MainActivity extends Activity {

    private static final String APP_URL = "file:///android_asset/index.html";
    private static final Set<String> ALLOWED_ASSETS = new HashSet<>(Arrays.asList(
            "lichess_puzzles.json",
            "famous_games.json",
            "eco_openings.tsv",
            "STOCKFISH_LICENSE.txt"
    ));

    private WebView webView;
    private StockfishEngine stockfish;
    private OnBackInvokedCallback backCallback;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;
    private Vibrator vibrator;

    private synchronized void ensureTts() {
        if (tts != null) return;
        tts = new TextToSpeech(this, status -> ttsReady = (status == TextToSpeech.SUCCESS));
    }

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
            if (stockfish != null) stockfish.send(cmd);
        }

        @JavascriptInterface
        public void stopSearch() {
            if (stockfish != null) stockfish.stopSearch();
        }

        @JavascriptInterface
        public int getRecommendedThreads() {
            int cores = Runtime.getRuntime().availableProcessors();
            return Math.max(1, Math.min(4, cores / 2));
        }

        @JavascriptInterface
        public String readAsset(String name) {
            if (name == null || !ALLOWED_ASSETS.contains(name)) return "";
            try (InputStream is = getAssets().open(name);
                 ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
                byte[] buf = new byte[16384];
                int n;
                while ((n = is.read(buf)) != -1) bos.write(buf, 0, n);
                return new String(bos.toByteArray(), StandardCharsets.UTF_8);
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            try {
                if (vibrator != null && vibrator.hasVibrator()) {
                    long dur = Math.max(10, Math.min(180, ms));
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        vibrator.vibrate(VibrationEffect.createOneShot(dur, VibrationEffect.DEFAULT_AMPLITUDE));
                    } else {
                        @SuppressWarnings("deprecation")
                        Runnable r = () -> vibrator.vibrate(dur);
                        r.run();
                    }
                }
            } catch (Exception ignored) {}
        }

        @JavascriptInterface
        public void speak(String text, String langCode) {
            if (text == null || text.trim().isEmpty()) return;
            runOnUiThread(() -> {
                try {
                    ensureTts();
                    if (!ttsReady || tts == null) return;
                    if (langCode != null && !langCode.isEmpty()) {
                        Locale loc = new Locale(langCode);
                        int res = tts.isLanguageAvailable(loc);
                        if (res >= TextToSpeech.LANG_AVAILABLE) tts.setLanguage(loc);
                        else tts.setLanguage(Locale.ENGLISH);
                    }
                    tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "fc_move");
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void stopSpeak() {
            runOnUiThread(() -> {
                try { if (tts != null) tts.stop(); } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void shareText(String title, String text) {
            if (text == null || text.isEmpty()) return;
            runOnUiThread(() -> {
                try {
                    Intent sendIntent = new Intent(Intent.ACTION_SEND);
                    sendIntent.setType("text/plain");
                    sendIntent.putExtra(Intent.EXTRA_SUBJECT, title != null ? title : "Fire Chess");
                    sendIntent.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(sendIntent, title != null ? title : "Share"));
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void fetchLichess(String reqId, String urlStr) {
            if (urlStr == null || !urlStr.startsWith("https://lichess.org/")) {
                dispatchLichess(reqId, false, "");
                return;
            }
            new Thread(() -> {
                HttpURLConnection conn = null;
                try {
                    URL url = new URL(urlStr);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setRequestMethod("GET");
                    conn.setConnectTimeout(7000);
                    conn.setReadTimeout(9000);
                    conn.setRequestProperty("User-Agent", "FireChess-Android/1.3");
                    if (urlStr.contains("/api/tv/channels")) {
                        conn.setRequestProperty("Accept", "application/json");
                    }
                    int code = conn.getResponseCode();
                    if (code != 200) {
                        dispatchLichess(reqId, false, "");
                        return;
                    }
                    try (InputStream is = conn.getInputStream();
                         ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
                        byte[] buf = new byte[8192];
                        int n;
                        while ((n = is.read(buf)) != -1) bos.write(buf, 0, n);
                        dispatchLichess(reqId, true, new String(bos.toByteArray(), StandardCharsets.UTF_8));
                    }
                } catch (Exception e) {
                    dispatchLichess(reqId, false, "");
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }, "lichess-tv-fetch").start();
        }
    }

    private void dispatchLichess(String reqId, boolean ok, String body) {
        runOnUiThread(() -> {
            if (webView != null) {
                String js = "window.onLichessResponse && window.onLichessResponse("
                        + JSONObject.quote(reqId) + ","
                        + (ok ? "true" : "false") + ","
                        + JSONObject.quote(body != null ? body : "") + ");";
                webView.evaluateJavascript(js, null);
            }
        });
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Window window = getWindow();
        int barColor = Color.parseColor("#1a2226");
        if (Build.VERSION.SDK_INT < 35) {
            @SuppressWarnings("deprecation")
            Runnable setBars = () -> {
                window.setStatusBarColor(barColor);
                window.setNavigationBarColor(barColor);
            };
            setBars.run();
        }

        vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);

        stockfish = new StockfishEngine(this, line -> runOnUiThread(() -> {
            if (webView != null) {
                String quoted = JSONObject.quote(line);
                webView.evaluateJavascript(
                        "window.onStockfishLine && window.onStockfishLine(" + quoted + ");",
                        null
                );
            }
        }));

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(barColor);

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

        root.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        // Clean edge-to-edge system bar & cutout padding from Android 7 (API 24) through Android 16 (API 36)
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            int top, bottom, left, right;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets sys = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                );
                top = sys.top;
                bottom = sys.bottom;
                left = sys.left;
                right = sys.right;
            } else {
                top = insets.getSystemWindowInsetTop();
                bottom = insets.getSystemWindowInsetBottom();
                left = insets.getSystemWindowInsetLeft();
                right = insets.getSystemWindowInsetRight();
            }
            v.setPadding(left, top, right, bottom);
            return insets;
        });

        setContentView(root);
        root.requestApplyInsets();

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
                    if (!"true".equals(value)) finish();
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
        if (webView != null) webView.saveState(outState);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onPause() {
        if (stockfish != null) stockfish.stopSearch();
        if (tts != null) {
            try { tts.stop(); } catch (Exception ignored) {}
        }
        if (webView != null) webView.onPause();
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
        if (tts != null) {
            try { tts.shutdown(); } catch (Exception ignored) {}
            tts = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}

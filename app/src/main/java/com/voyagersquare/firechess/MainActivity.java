package com.voyagersquare.firechess;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.speech.tts.TextToSpeech;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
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

    private FrameLayout rootLayout;
    private WebView webView;
    private LinearLayout portalContainer;
    private WebView portalWebView;
    private TextView portalTitleView;

    private StockfishEngine stockfish;
    private OnlineStreamClient onlineClient;
    private FicsClient ficsClient;
    private OnBackInvokedCallback backCallback;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;
    private Vibrator vibrator;

    private synchronized void ensureTts() {
        if (tts != null) return;
        tts = new TextToSpeech(this, status -> ttsReady = (status == TextToSpeech.SUCCESS));
    }

    private void evalJs(String js) {
        runOnUiThread(() -> {
            if (webView != null) {
                webView.evaluateJavascript(js, null);
            }
        });
    }

    private int dp(int v) {
        return Math.round(TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()
        ));
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void openServerPortal(String url, String title) {
        if (url == null || (!url.startsWith("https://") && !url.startsWith("http://"))) return;
        runOnUiThread(() -> {
            if (portalContainer == null) {
                portalContainer = new LinearLayout(this);
                portalContainer.setOrientation(LinearLayout.VERTICAL);
                portalContainer.setBackgroundColor(Color.parseColor("#11171a"));

                LinearLayout bar = new LinearLayout(this);
                bar.setOrientation(LinearLayout.HORIZONTAL);
                bar.setBackgroundColor(Color.parseColor("#1a2226"));
                bar.setGravity(Gravity.CENTER_VERTICAL);
                bar.setPadding(dp(8), dp(6), dp(8), dp(6));

                TextView backBtn = new TextView(this);
                backBtn.setText("← Fire Chess");
                backBtn.setTextColor(Color.parseColor("#36c469"));
                backBtn.setTextSize(14);
                backBtn.setTypeface(null, Typeface.BOLD);
                backBtn.setPadding(dp(8), dp(6), dp(12), dp(6));
                backBtn.setOnClickListener(v -> closeServerPortal());

                portalTitleView = new TextView(this);
                portalTitleView.setTextColor(Color.parseColor("#eef2f4"));
                portalTitleView.setTextSize(14);
                portalTitleView.setTypeface(null, Typeface.BOLD);
                portalTitleView.setSingleLine(true);
                LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
                portalTitleView.setLayoutParams(titleLp);

                TextView reloadBtn = new TextView(this);
                reloadBtn.setText("↻");
                reloadBtn.setTextColor(Color.parseColor("#eef2f4"));
                reloadBtn.setTextSize(18);
                reloadBtn.setPadding(dp(12), dp(4), dp(8), dp(4));
                reloadBtn.setOnClickListener(v -> {
                    if (portalWebView != null) portalWebView.reload();
                });

                bar.addView(backBtn);
                bar.addView(portalTitleView);
                bar.addView(reloadBtn);

                portalWebView = new WebView(this);
                portalWebView.setBackgroundColor(Color.parseColor("#11171a"));
                WebSettings ps = portalWebView.getSettings();
                ps.setJavaScriptEnabled(true);
                ps.setDomStorageEnabled(true);
                ps.setDatabaseEnabled(true);
                ps.setCacheMode(WebSettings.LOAD_DEFAULT);
                ps.setSupportMultipleWindows(false);
                CookieManager.getInstance().setAcceptCookie(true);
                CookieManager.getInstance().setAcceptThirdPartyCookies(portalWebView, true);
                portalWebView.setWebChromeClient(new WebChromeClient());
                portalWebView.setWebViewClient(new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                        String scheme = request.getUrl().getScheme();
                        return !"https".equals(scheme) && !"http".equals(scheme);
                    }
                });

                portalContainer.addView(bar, new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, dp(48)
                ));
                portalContainer.addView(portalWebView, new LinearLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f
                ));
                rootLayout.addView(portalContainer, new FrameLayout.LayoutParams(
                        FrameLayout.LayoutParams.MATCH_PARENT,
                        FrameLayout.LayoutParams.MATCH_PARENT
                ));
            }
            portalTitleView.setText(title != null && !title.isEmpty() ? title : "Online Chess");
            portalContainer.setVisibility(View.VISIBLE);
            portalWebView.loadUrl(url);
        });
    }

    private void closeServerPortal() {
        runOnUiThread(() -> {
            if (portalContainer != null) {
                portalContainer.setVisibility(View.GONE);
            }
            if (portalWebView != null) {
                portalWebView.loadUrl("about:blank");
            }
        });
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
        public void openExternalUrl(String url) {
            if (url == null || !url.startsWith("https://")) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void openPortal(String url, String title) {
            openServerPortal(url, title);
        }

        @JavascriptInterface
        public void closePortal() {
            closeServerPortal();
        }

        // Backwards-compatible helper used by v1.3
        @JavascriptInterface
        public void fetchLichess(String reqId, String urlStr) {
            onlineClient.request(reqId, "GET", urlStr, null, null, (id, status, body) -> {
                String js = "window.onLichessResponse && window.onLichessResponse("
                        + JSONObject.quote(id) + ","
                        + (status >= 200 && status < 300 ? "true" : "false") + ","
                        + JSONObject.quote(body != null ? body : "") + ");";
                evalJs(js);
            });
        }

        // General HTTPS REST helper for Lichess / PlayStrategy / Explorer APIs
        @JavascriptInterface
        public void httpRequest(String reqId, String method, String urlStr, String token, String formBody) {
            onlineClient.request(reqId, method, urlStr, token, formBody, (id, status, body) -> {
                String js = "window.onOnlineHttp && window.onOnlineHttp("
                        + JSONObject.quote(id) + ","
                        + status + ","
                        + JSONObject.quote(body != null ? body : "") + ");";
                evalJs(js);
            });
        }

        // NDJSON Streaming helper for Lichess TV live feed + Lichess/PlayStrategy Board API streams
        @JavascriptInterface
        public void startStream(String streamId, String method, String urlStr, String token, String formBody) {
            onlineClient.startStream(streamId, method, urlStr, token, formBody, new OnlineStreamClient.StreamCallback() {
                @Override
                public void onLine(String sid, String line) {
                    String js = "window.onOnlineStreamLine && window.onOnlineStreamLine("
                            + JSONObject.quote(sid) + ","
                            + JSONObject.quote(line) + ");";
                    evalJs(js);
                }

                @Override
                public void onClosed(String sid, int status, String error) {
                    String js = "window.onOnlineStreamClosed && window.onOnlineStreamClosed("
                            + JSONObject.quote(sid) + ","
                            + status + ","
                            + JSONObject.quote(error != null ? error : "") + ");";
                    evalJs(js);
                }
            });
        }

        @JavascriptInterface
        public void stopStream(String streamId) {
            if (onlineClient != null) onlineClient.stopStream(streamId);
        }

        // FICS (Free Internet Chess Server — freechess.org:5000) native TCP bridge
        @JavascriptInterface
        public void ficsConnect(String user, String pass) {
            if (ficsClient != null) ficsClient.connect(user, pass);
        }

        @JavascriptInterface
        public void ficsSend(String cmd) {
            if (ficsClient != null) ficsClient.send(cmd);
        }

        @JavascriptInterface
        public void ficsDisconnect() {
            if (ficsClient != null) ficsClient.disconnect();
        }

        @JavascriptInterface
        public boolean ficsIsConnected() {
            return ficsClient != null && ficsClient.isConnected();
        }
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
        onlineClient = new OnlineStreamClient();
        ficsClient = new FicsClient(new FicsClient.Listener() {
            @Override
            public void onStatus(String status, String handle) {
                String js = "window.onFicsStatus && window.onFicsStatus("
                        + JSONObject.quote(status) + ","
                        + JSONObject.quote(handle != null ? handle : "") + ");";
                evalJs(js);
            }

            @Override
            public void onLine(String line) {
                String js = "window.onFicsLine && window.onFicsLine("
                        + JSONObject.quote(line) + ");";
                evalJs(js);
            }
        });

        stockfish = new StockfishEngine(this, line -> evalJs(
                "window.onStockfishLine && window.onStockfishLine(" + JSONObject.quote(line) + ");"
        ));

        rootLayout = new FrameLayout(this);
        rootLayout.setBackgroundColor(barColor);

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

        rootLayout.addView(webView, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        rootLayout.setOnApplyWindowInsetsListener((v, insets) -> {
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

        setContentView(rootLayout);
        rootLayout.requestApplyInsets();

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
        if (portalContainer != null && portalContainer.getVisibility() == View.VISIBLE) {
            if (portalWebView != null && portalWebView.canGoBack()) {
                portalWebView.goBack();
            } else {
                closeServerPortal();
            }
            return;
        }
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
        if (onlineClient != null) {
            onlineClient.stopAll();
            onlineClient = null;
        }
        if (ficsClient != null) {
            ficsClient.disconnect();
            ficsClient = null;
        }
        if (stockfish != null) {
            stockfish.destroy();
            stockfish = null;
        }
        if (tts != null) {
            try { tts.shutdown(); } catch (Exception ignored) {}
            tts = null;
        }
        if (portalWebView != null) {
            portalWebView.destroy();
            portalWebView = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}

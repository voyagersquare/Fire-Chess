package com.voyagersquare.firechess;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class OnlineStreamClient {

    public interface HttpCallback {
        void onComplete(String reqId, int status, String body);
    }

    public interface StreamCallback {
        void onLine(String streamId, String line);
        void onClosed(String streamId, int status, String error);
    }

    private final Map<String, HttpURLConnection> activeStreams = new ConcurrentHashMap<>();

    public static boolean isAllowedUrl(String urlStr) {
        if (urlStr == null) return false;
        return urlStr.startsWith("https://lichess.org/")
                || urlStr.startsWith("https://explorer.lichess.ovh/")
                || urlStr.startsWith("https://playstrategy.org/");
    }

    public void request(String reqId, String method, String urlStr, String token, String formBody, HttpCallback cb) {
        if (!isAllowedUrl(urlStr)) {
            cb.onComplete(reqId, 403, "Host not allowed");
            return;
        }
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                URL url = new URL(urlStr);
                conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod(method != null && !method.isEmpty() ? method : "GET");
                conn.setConnectTimeout(8000);
                conn.setReadTimeout(12000);
                conn.setRequestProperty("User-Agent", "FireChess-Android/1.4");
                if (token != null && !token.trim().isEmpty()) {
                    conn.setRequestProperty("Authorization", "Bearer " + token.trim());
                }
                if (urlStr.contains("/api/") && !urlStr.contains("/export/")) {
                    conn.setRequestProperty("Accept", "application/json, application/x-ndjson, text/plain");
                }
                if (formBody != null && !formBody.isEmpty() && ("POST".equalsIgnoreCase(method) || "PUT".equalsIgnoreCase(method))) {
                    conn.setDoOutput(true);
                    conn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded; charset=UTF-8");
                    byte[] payload = formBody.getBytes(StandardCharsets.UTF_8);
                    try (OutputStream os = conn.getOutputStream()) {
                        os.write(payload);
                        os.flush();
                    }
                } else if ("POST".equalsIgnoreCase(method)) {
                    conn.setDoOutput(true);
                    conn.setFixedLengthStreamingMode(0);
                }
                int code = conn.getResponseCode();
                InputStream is = code >= 200 && code < 400 ? conn.getInputStream() : conn.getErrorStream();
                String body = "";
                if (is != null) {
                    try (InputStream stream = is; ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
                        byte[] buf = new byte[8192];
                        int n;
                        while ((n = stream.read(buf)) != -1) bos.write(buf, 0, n);
                        body = new String(bos.toByteArray(), StandardCharsets.UTF_8);
                    }
                }
                cb.onComplete(reqId, code, body);
            } catch (Exception e) {
                cb.onComplete(reqId, 0, e.getMessage() != null ? e.getMessage() : "Network error");
            } finally {
                if (conn != null) conn.disconnect();
            }
        }, "online-http-" + reqId).start();
    }

    public void startStream(String streamId, String method, String urlStr, String token, String formBody, StreamCallback cb) {
        stopStream(streamId);
        if (!isAllowedUrl(urlStr)) {
            cb.onClosed(streamId, 403, "Host not allowed");
            return;
        }
        new Thread(() -> {
            HttpURLConnection conn = null;
            int status = 0;
            String err = "";
            try {
                URL url = new URL(urlStr);
                conn = (HttpURLConnection) url.openConnection();
                activeStreams.put(streamId, conn);
                conn.setRequestMethod(method != null && !method.isEmpty() ? method : "GET");
                conn.setConnectTimeout(9000);
                conn.setReadTimeout(0); // Streaming NDJSON stays open
                conn.setRequestProperty("User-Agent", "FireChess-Android/1.4");
                conn.setRequestProperty("Accept", "application/x-ndjson, application/json");
                if (token != null && !token.trim().isEmpty()) {
                    conn.setRequestProperty("Authorization", "Bearer " + token.trim());
                }
                if (formBody != null && !formBody.isEmpty() && "POST".equalsIgnoreCase(method)) {
                    conn.setDoOutput(true);
                    conn.setRequestProperty("Content-Type", "application/x-www-form-urlencoded; charset=UTF-8");
                    byte[] payload = formBody.getBytes(StandardCharsets.UTF_8);
                    try (OutputStream os = conn.getOutputStream()) {
                        os.write(payload);
                        os.flush();
                    }
                }
                status = conn.getResponseCode();
                if (status < 200 || status >= 400) {
                    InputStream es = conn.getErrorStream();
                    if (es != null) {
                        try (BufferedReader br = new BufferedReader(new InputStreamReader(es, StandardCharsets.UTF_8))) {
                            StringBuilder sb = new StringBuilder();
                            String l;
                            while ((l = br.readLine()) != null) sb.append(l);
                            err = sb.toString();
                        }
                    }
                    return;
                }
                try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while (activeStreams.get(streamId) == conn && (line = br.readLine()) != null) {
                        String trimmed = line.trim();
                        if (!trimmed.isEmpty()) {
                            cb.onLine(streamId, trimmed);
                        }
                    }
                }
            } catch (Exception e) {
                if (activeStreams.containsKey(streamId)) {
                    err = e.getMessage() != null ? e.getMessage() : "Stream interrupted";
                }
            } finally {
                activeStreams.remove(streamId, conn);
                if (conn != null) {
                    try { conn.disconnect(); } catch (Exception ignored) {}
                }
                cb.onClosed(streamId, status, err);
            }
        }, "online-stream-" + streamId).start();
    }

    public void stopStream(String streamId) {
        if (streamId == null) return;
        HttpURLConnection conn = activeStreams.remove(streamId);
        if (conn != null) {
            new Thread(() -> {
                try { conn.disconnect(); } catch (Exception ignored) {}
            }, "stream-close").start();
        }
    }

    public void stopAll() {
        for (String id : activeStreams.keySet().toArray(new String[0])) {
            stopStream(id);
        }
    }
}

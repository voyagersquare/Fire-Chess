package com.voyagersquare.firechess;

import android.content.Context;
import android.util.Log;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;

public class StockfishEngine {
    private static final String TAG = "StockfishEngine";
    private static final String LIB_NAME = "libstockfish.so";

    public interface LineListener {
        void onLine(String line);
    }

    private final File binaryFile;
    private final LineListener listener;
    private Process process;
    private BufferedWriter writer;
    private Thread readerThread;
    private volatile boolean running = false;

    public StockfishEngine(Context context, LineListener listener) {
        this.binaryFile = new File(context.getApplicationInfo().nativeLibraryDir, LIB_NAME);
        this.listener = listener;
    }

    public boolean isAvailable() {
        return binaryFile.exists() && binaryFile.canExecute();
    }

    public String getBinaryPath() {
        return binaryFile.getAbsolutePath();
    }

    public synchronized boolean start() {
        if (running && process != null) {
            return true;
        }
        if (!isAvailable()) {
            Log.w(TAG, "Stockfish binary not available at " + binaryFile.getAbsolutePath());
            return false;
        }
        try {
            ProcessBuilder pb = new ProcessBuilder(binaryFile.getAbsolutePath());
            pb.redirectErrorStream(true);
            process = pb.start();
            writer = new BufferedWriter(new OutputStreamWriter(process.getOutputStream(), StandardCharsets.UTF_8));
            running = true;

            final Process activeProc = process;
            readerThread = new Thread(() -> {
                try (BufferedReader br = new BufferedReader(new InputStreamReader(activeProc.getInputStream(), StandardCharsets.UTF_8))) {
                    String line;
                    while ((line = br.readLine()) != null) {
                        if (listener != null) {
                            listener.onLine(line);
                        }
                    }
                } catch (IOException e) {
                    if (running) {
                        Log.e(TAG, "Reader error", e);
                    }
                } finally {
                    running = false;
                }
            }, "stockfish-uci-reader");
            readerThread.setDaemon(true);
            readerThread.start();
            return true;
        } catch (IOException e) {
            Log.e(TAG, "Failed to start Stockfish", e);
            running = false;
            process = null;
            writer = null;
            return false;
        }
    }

    public synchronized void send(String cmd) {
        if (!running || writer == null || cmd == null) return;
        try {
            writer.write(cmd);
            writer.newLine();
            writer.flush();
        } catch (IOException e) {
            Log.e(TAG, "Failed to write UCI cmd: " + cmd, e);
        }
    }

    public synchronized void stopSearch() {
        send("stop");
    }

    public synchronized void destroy() {
        running = false;
        if (writer != null) {
            try {
                writer.write("quit");
                writer.newLine();
                writer.flush();
            } catch (IOException ignored) {}
            try {
                writer.close();
            } catch (IOException ignored) {}
            writer = null;
        }
        if (process != null) {
            try {
                process.destroy();
            } catch (Exception ignored) {}
            process = null;
        }
        readerThread = null;
    }
}

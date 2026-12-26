package com.voyagersquare.firechess;

import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.InputStreamReader;
import java.io.OutputStreamWriter;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;

public class FicsClient {

    public interface Listener {
        void onStatus(String status, String handle);
        void onLine(String line);
    }

    private static final String HOST = "freechess.org";
    private static final int PORT = 5000;

    private final Listener listener;
    private Socket socket;
    private BufferedWriter writer;
    private volatile boolean connected = false;
    private volatile boolean loggedIn = false;
    private String handle = "";

    public FicsClient(Listener listener) {
        this.listener = listener;
    }

    public boolean isConnected() {
        return connected && loggedIn;
    }

    public String getHandle() {
        return handle;
    }

    public void connect(String user, String pass) {
        disconnect();
        final String loginUser = (user == null || user.trim().isEmpty()) ? "guest" : user.trim();
        final String loginPass = pass != null ? pass : "";
        final boolean isGuest = "guest".equalsIgnoreCase(loginUser);

        new Thread(() -> {
            try {
                if (listener != null) listener.onStatus("connecting", "");
                socket = new Socket();
                socket.connect(new InetSocketAddress(HOST, PORT), 9000);
                socket.setKeepAlive(true);
                writer = new BufferedWriter(new OutputStreamWriter(socket.getOutputStream(), StandardCharsets.ISO_8859_1));
                connected = true;

                BufferedReader br = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.ISO_8859_1));
                boolean sentUser = false;
                boolean sentPass = false;
                StringBuilder buf = new StringBuilder();
                int ch;
                while (connected && (ch = br.read()) != -1) {
                    // Strip telnet IAC bytes (255 + 2 bytes)
                    if (ch == 255) {
                        br.read();
                        br.read();
                        continue;
                    }
                    if (ch == '\r') continue;
                    if (ch == '\n') {
                        String line = buf.toString();
                        buf.setLength(0);
                        handleLine(line);
                        continue;
                    }
                    buf.append((char) ch);
                    String cur = buf.toString();
                    if (!sentUser && cur.endsWith("login: ")) {
                        sentUser = true;
                        buf.setLength(0);
                        rawWrite(loginUser);
                    } else if (!sentPass && isGuest && cur.contains("Press return to enter the server as")) {
                        sentPass = true;
                        extractGuestHandle(cur);
                        buf.setLength(0);
                        rawWrite("");
                    } else if (!sentPass && !isGuest && cur.endsWith("password: ")) {
                        sentPass = true;
                        buf.setLength(0);
                        rawWrite(loginPass);
                    }
                }
            } catch (Exception e) {
                if (listener != null) {
                    listener.onStatus("error", e.getMessage() != null ? e.getMessage() : "FICS connection failed");
                }
            } finally {
                connected = false;
                loggedIn = false;
                if (listener != null) listener.onStatus("disconnected", handle);
            }
        }, "fics-tcp-client").start();
    }

    private void extractGuestHandle(String text) {
        int q1 = text.indexOf('"');
        int q2 = q1 >= 0 ? text.indexOf('"', q1 + 1) : -1;
        if (q1 >= 0 && q2 > q1) {
            handle = text.substring(q1 + 1, q2);
        }
    }

    private void handleLine(String raw) {
        String line = raw;
        while (line.startsWith("fics% ")) {
            line = line.substring(6);
        }
        line = line.trim();
        if (line.isEmpty()) return;

        if (!loggedIn && line.contains("Starting FICS session as ")) {
            int i = line.indexOf("Starting FICS session as ") + 25;
            int sp = line.indexOf(' ', i);
            String token = sp > i ? line.substring(i, sp) : line.substring(i);
            int paren = token.indexOf('(');
            if (paren > 0) token = token.substring(0, paren);
            handle = token.trim();
            loggedIn = true;
            // Configure clean machine-readable Style 12 protocol
            send("set style 12");
            send("set shout 0");
            send("set cshout 0");
            send("set pin 0");
            send("set seek 0");
            send("set autoflag 1");
            if (listener != null) listener.onStatus("connected", handle);
            return;
        }
        if (!loggedIn && (line.contains("Invalid password") || line.contains("not a registered name"))) {
            if (listener != null) listener.onStatus("error", line);
            disconnect();
            return;
        }
        if (listener != null) {
            listener.onLine(line);
        }
    }

    private synchronized void rawWrite(String cmd) {
        if (writer == null) return;
        try {
            writer.write(cmd);
            writer.write("\n");
            writer.flush();
        } catch (Exception ignored) {}
    }

    public void send(String cmd) {
        if (!connected || cmd == null) return;
        new Thread(() -> rawWrite(cmd), "fics-send").start();
    }

    public synchronized void disconnect() {
        connected = false;
        loggedIn = false;
        if (writer != null) {
            try {
                writer.write("quit\n");
                writer.flush();
            } catch (Exception ignored) {}
            try { writer.close(); } catch (Exception ignored) {}
            writer = null;
        }
        if (socket != null) {
            try { socket.close(); } catch (Exception ignored) {}
            socket = null;
        }
    }
}

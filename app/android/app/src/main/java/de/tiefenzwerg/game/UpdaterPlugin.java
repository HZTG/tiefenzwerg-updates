package de.tiefenzwerg.game;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Spiel-Update direkt in der App: update.json lesen, APK laden, Installation öffnen (siehe docs/update.js). */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {

    private HttpURLConnection open(String u) throws Exception {
        for (int i = 0; i < 8; i++) {
            HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            c.setRequestProperty("User-Agent", "Tiefenzwerg-Updater");
            int code = c.getResponseCode();
            if (code >= 300 && code < 400) {
                String loc = c.getHeaderField("Location");
                c.disconnect();
                u = new URL(new URL(u), loc).toString();
            } else if (code != 200) {
                c.disconnect();
                throw new Exception("HTTP " + code);
            } else {
                return c;
            }
        }
        throw new Exception("Zu viele Weiterleitungen");
    }

    private Context ui() {
        return getActivity() != null ? getActivity() : getContext();
    }

    @PluginMethod
    public void getVersion(PluginCall call) {
        try {
            PackageInfo pi = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            JSObject r = new JSObject();
            r.put("versionName", pi.versionName);
            r.put("versionCode", Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode);
            call.resolve(r);
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void fetchText(final PluginCall call) {
        final String url = call.getString("url");
        new Thread(() -> {
            try {
                HttpURLConnection c = open(url + (url.contains("?") ? "&" : "?") + "t=" + System.currentTimeMillis());
                InputStream in = c.getInputStream();
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                in.close();
                c.disconnect();
                JSObject r = new JSObject();
                r.put("text", out.toString("UTF-8"));
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Keine Verbindung zum Update-Server: " + e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void canInstall(PluginCall call) {
        JSObject r = new JSObject();
        r.put("allowed", Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls());
        call.resolve(r);
    }

    @PluginMethod
    public void openInstallSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 26) {
            Intent i = new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
        }
        call.resolve();
    }

    @PluginMethod
    public void download(final PluginCall call) {
        final String url = call.getString("url");
        new Thread(() -> {
            try {
                File dir = new File(getContext().getCacheDir(), "updates");
                dir.mkdirs();
                File f = new File(dir, "update.apk");
                if (f.exists()) f.delete();
                HttpURLConnection c = open(url);
                long total = c.getContentLengthLong(), done = 0;
                int lastPct = -2;
                InputStream in = c.getInputStream();
                FileOutputStream out = new FileOutputStream(f);
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                    done += n;
                    int pct = total > 0 ? (int) (100 * done / total) : -1;
                    if (pct != lastPct || pct < 0) {
                        lastPct = pct;
                        JSObject p = new JSObject();
                        p.put("pct", pct);
                        p.put("done", done);
                        p.put("total", total);
                        notifyListeners("progress", p);
                    }
                }
                out.close();
                in.close();
                c.disconnect();
                if (total > 0 && done != total) throw new Exception("Datei unvollständig (" + done + " von " + total + " Bytes) – bitte erneut versuchen");
                if (done < 100000) throw new Exception("Datei zu klein – keine gültige APK");
                JSObject r = new JSObject();
                r.put("path", f.getAbsolutePath());
                r.put("size", done);
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Download fehlgeschlagen: " + e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void openUrl(PluginCall call) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(call.getString("url")));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Browser konnte nicht geöffnet werden: " + e.getMessage());
        }
    }

    @PluginMethod
    public void install(PluginCall call) {
        try {
            File f = new File(new File(getContext().getCacheDir(), "updates"), "update.apk");
            if (!f.exists()) {
                call.reject("Keine heruntergeladene Version gefunden");
                return;
            }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            int flags = Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION;
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(uri, "application/vnd.android.package-archive");
            i.addFlags(flags);
            try {
                ui().startActivity(i);
            } catch (Exception e) {
                Intent j = new Intent(Intent.ACTION_INSTALL_PACKAGE);
                j.setData(uri);
                j.addFlags(flags);
                j.putExtra(Intent.EXTRA_NOT_UNKNOWN_SOURCE, true);
                ui().startActivity(j);
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("Installation konnte nicht gestartet werden: " + e.getMessage());
        }
    }
}

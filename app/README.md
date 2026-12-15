# Tiefenzwerg – Android-App

Capacitor-Hülle um den Spielcode aus `../docs`. Gebaut wird automatisch bei GitHub
(`.github/workflows/apk.yml`), die fertige APK hängt am Lauf unter „Artifacts“.

- Versionsnummer: aus `docs/version.js` (`code` = versionCode, `name` = versionName)
- Signatur: Repo-Geheimnisse `TZ_KEYSTORE_B64` und `TZ_KEYSTORE_PASSWORD` (Alias `tiefenzwerg`).
  Der Schlüssel liegt **nie** im Repo. Ohne denselben Schlüssel lassen sich Updates nicht über die installierte App spielen.
- Eigener Code: `android/app/src/main/java/de/tiefenzwerg/game/` (MainActivity = hohe Bildrate, UpdaterPlugin = Update in der App)

Lokal bauen: `npm ci && npm run sync && cd android && ./gradlew assembleRelease`

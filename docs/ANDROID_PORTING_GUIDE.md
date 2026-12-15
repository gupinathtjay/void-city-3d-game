# VOID CITY — Android Porting Guide

## Architecture Overview
VOID CITY is architected with complete input decoupling:
- Input handling (keyboard, mouse, touch stick) only outputs a normalized 2D movement vector `(vx, vz)`.
- The gameplay loop, consumption math, and AI behavior run independently of the underlying input device.

## Android Prerequisites
1. Android Studio / Android SDK (command-line tools + platform-tools).
2. OpenJDK 17.
3. Godot Android Export Templates.
4. Android Debug Bridge (ADB) for direct deployment.

## Step-by-Step Porting Steps
1. **Renderer Selection**:
   In `project.godot`, verify `renderer/rendering_method.mobile="mobile"` (or `"gl_compatibility"` for maximum compatibility on older Android devices).
2. **Virtual Touch Joystick**:
   In the UI root scene, the `VirtualJoystick` node captures touch coordinates and forwards them to `player_controller.gd`.
3. **Android Keystore Setup**:
   Generate a debug keystore:
   ```bash
   keytool -keyalg RSA -genkeypair -alias androiddebugkey -keypass android -keystore debug.keystore -storepass android -dname "CN=Android Debug,O=Android,C=US" -validity 9999 -deststoretype pkcs12
   ```
4. **Exporting APK / AAB**:
   - Go to `Project > Export... > Android`.
   - Configure Package Name: `com.voidcity.arcade`.
   - Set Release / Debug Keystore paths.
   - Click `Export Mesh & Package` to generate `VoidCity.apk` or `VoidCity.aab` for Google Play Store release.

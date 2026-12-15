# VOID CITY — Windows PC Build & Export Guide

## Prerequisites
- Windows 10/11 x64
- Godot Engine 4.2+ or 4.3+ (Standard 64-bit version)
- Godot Export Templates for Windows Desktop

## Step-by-Step Instructions

### Step 1: Open Project in Godot 4
1. Launch Godot Engine.
2. In the Project Manager, click **Import**.
3. Browse to the extracted `VOID_CITY` folder and select `project.godot`.
4. Click **Import & Edit**.

### Step 2: Install Export Templates (First Time Only)
1. In the Godot top menu bar, go to **Editor > Manage Export Templates**.
2. Click **Download and Install** matching your Godot version.

### Step 3: Configure Windows Export
1. Click **Project > Export...**.
2. Click **Add...** and choose **Windows Desktop**.
3. Set **Binary Format**: 64-bit.
4. Set **Export Path**: `build/windows/VoidCity.exe`.
5. Under **Options**:
   - Application Name: `VOID CITY`
   - Company Name: `Void City Studio`
   - File Description: `VOID CITY - 3D City Eating Arcade Game`

### Step 4: Export Executable
1. Click **Export Project**.
2. Select destination folder and click **Save**.
3. The standalone `VoidCity.exe` and `VoidCity.pck` will be generated in `build/windows/`.
4. Run `VoidCity.exe` directly on any Windows PC without needing Godot installed!

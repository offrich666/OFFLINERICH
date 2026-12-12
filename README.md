# FaceForge Studio 1.0.0 - Windows installer

1. Download both parts (click each file, then the **Download raw file** button):
   - `FaceForgeSetup.part0.bin`
   - `FaceForgeSetup.part1.bin`
2. Open **PowerShell** and run:
   ```
   cd "$HOME\Downloads"
   cmd /c "copy /b FaceForgeSetup.part0.bin+FaceForgeSetup.part1.bin FaceForgeStudio-Setup-1.0.0.exe"
   .\FaceForgeStudio-Setup-1.0.0.exe
   ```
3. Follow the setup wizard. A **FaceForge Studio** icon is added to your desktop.

If Windows shows "Windows protected your PC", click **More info → Run anyway**.

SHA-256 of the joined installer: `32f52f2313b464d63a9f2e7e2e07028abed48482157dbe1b751f43e5d61872d7`

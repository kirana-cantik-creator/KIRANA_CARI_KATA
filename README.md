# Kirana Word Explorer (KIRANA CANTIK © 2026)
## GitHub
1. Settings > Pages > Source: GitHub Actions.
2. Add file > Create new file, nama: .github/workflows/ekstrak-zip.yml, tempel isi workflow.
3. Settings > Actions > General > Workflow permissions: Read and write.
4. Unggah KIRANA-WORD-EXPLORER.zip ke root branch main. Ulangi untuk setiap pembaruan.
## APK
Salin file web ke www/, lalu:
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Kirana Word Explorer" com.kiranacantik.wordexplorer --web-dir=www
npx cap add android && npx cap open android

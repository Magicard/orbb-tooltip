Unicode true
Target amd64-unicode
RequestExecutionLevel user
!include "MUI2.nsh"
!include "LogicLib.nsh"
!define PRODUCT "ORBB ToolTip RU"
!define UNINSTALL "Software\Microsoft\Windows\CurrentVersion\Uninstall\ORBBToolTipRU"
Name "${PRODUCT}"
OutFile "${OUTPUT}/ORBBToolTip-RU-Setup-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\ORBBToolTip-RU"
SetCompressor zlib
VIProductVersion "${FILEVERSION}"
VIAddVersionKey "ProductName" "${PRODUCT}"
VIAddVersionKey "FileDescription" "${PRODUCT} Setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "ORBB ToolTip contributors"
!define MUI_ICON "../icon.ico"
!define MUI_WELCOMEPAGE_TEXT "Install the Russian and English overlay for this Windows user. Exit any running copy of ORBB first (right-click its tray icon, then Exit).$\r$\n$\r$\nIf the Microsoft Visual C++ runtime is missing, its installer will open first."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\app\ORBBToolTip.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Install"
  ${IfNot} ${FileExists} "$SYSDIR\msvcp140.dll"
  ${OrIfNot} ${FileExists} "$SYSDIR\vcruntime140.dll"
  ${OrIfNot} ${FileExists} "$SYSDIR\vcruntime140_1.dll"
    InitPluginsDir
    File "/oname=$PLUGINSDIR\VC_redist.x64.exe" "${REDIST}"
    ExecShellWait "open" "$PLUGINSDIR\VC_redist.x64.exe" "/install /norestart" SW_SHOWNORMAL $0
    ${If} $0 != 0
    ${AndIf} $0 != 3010
      Abort "The Microsoft Visual C++ runtime is required."
    ${EndIf}
  ${EndIf}

  SetOutPath "$INSTDIR\app"
!ifdef NSIS_WIN32_MAKENSIS
  File /r "${APP}\*"
!else
  File /r "${APP}/*"
!endif
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\${PRODUCT}.lnk" "$INSTDIR\app\ORBBToolTip.exe"
  WriteRegStr HKCU "${UNINSTALL}" "DisplayName" "${PRODUCT}"
  WriteRegStr HKCU "${UNINSTALL}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTALL}" "DisplayIcon" "$INSTDIR\app\ORBBToolTip.exe"
  WriteRegStr HKCU "${UNINSTALL}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd

Section "Uninstall"
  Delete "$SMPROGRAMS\${PRODUCT}.lnk"
  DeleteRegKey HKCU "${UNINSTALL}"
!ifdef NSIS_WIN32_MAKENSIS
  !include "${OUTPUT}\uninstall.nsh"
!else
  !include "${OUTPUT}/uninstall.nsh"
!endif
  RMDir "$INSTDIR\app"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd

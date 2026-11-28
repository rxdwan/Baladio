; Custom NSIS script for Baladio
; Ensures desktop and start menu shortcuts are preserved across updates

!macro customInit
  ; If an existing installation is detected, ensure the KeepShortcuts registry entry is active
  ${if} ${FileExists} "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
    WriteRegStr HKCU "${INSTALL_REGISTRY_KEY}" KeepShortcuts "true"
  ${endif}
!macroend

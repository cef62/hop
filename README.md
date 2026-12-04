# hop

A minimal macOS app launcher for Apple silicon Macs. Docs: <https://cef62.github.io/hop/>.

## Install

1. Download `hop_<version>_aarch64.dmg` from the [latest release](https://github.com/cef62/hop/releases/latest).
2. Open the dmg and drag hop to Applications.
3. Open hop from Applications. hop is not signed with an Apple Developer ID, so macOS blocks the first launch. Either
   go to System Settings › Privacy & Security and click **Open Anyway** next to hop, or run
   `xattr -dr com.apple.quarantine /Applications/hop.app` and open hop again. Later versions install from inside hop
   (see the Updates item under Use) and need neither step.

hop has no Dock icon: press **⌥Space** (the default hotkey) or click its menu-bar icon.

## Use

- **⌥Space** shows the palette over any app, on the screen under the mouse; press it again to hide.
- Type to find an app by name, by its English file name, or by initials (`vsc` finds Visual Studio Code). Apps you
  open often rank higher, and hop learns which result you pick for what you type: pick the second result for `me` and
  it comes first the next time you type `me`, `mee` or `meet`. With nothing typed, the palette lists the apps you use most. **↑↓** select, **Enter** opens,
  **⌘Enter** reveals the app in Finder. **⌘1**–**⌘9** open the Nth result directly (hold **⌘** to see the
  numbers). **⌘⌫** then **Enter** adds the selected app to the ignore list (Settings › Ignored apps undoes it).
- System Settings sections: type a section's name, such as `privacy` or `storage`, and **Enter** opens System
  Settings on it (Privacy & Security, General › Storage). Sections match by their name in each of your Mac's
  languages and in English, carry a "System Settings" tag, and rank with the apps.
- System commands: Lock Screen (`lock`), Sleep, Restart (`reboot`), Shut Down (`shutdown`, `power off`), Log Out
  (`logout`, `sign out`) and Empty Trash (`trash`). They match their English names and their Italian, Spanish,
  German and French names (`Riavvia`, `Neustart`), and rank with the apps. Lock Screen and Sleep run on **Enter**.
  Restart, Shut Down, Log Out and Empty Trash ask for a second **Enter**: the row
  reads "Press Enter again to restart", and any other key, a click or a new query cancels. Commands never show in the
  list you see with nothing typed. Apps with unsaved work can still stop a restart, shut down or log out. The first
  Empty Trash asks you to let hop control Finder (macOS may ask for Restart, Shut Down and Log Out too); hop is not
  signed with an Apple Developer ID, so macOS may ask again after an update. Settings › System commands turns them
  off.
- Calculator: type a sum such as `2+3*4` and the answer shows above the apps; **Enter** (or **⌘1**) copies it and
  hides the palette, ready to paste. It takes `+ - * / % ^` (`%` is the remainder), parentheses and decimals with a
  `.`; `×` and `÷` work too, and so do exponent numbers such as `1.2e+21`. A bare number such as `2024` stays an app
  search. Whole numbers up to 9007199254740991 are exact; other answers round to 12 significant digits, in exponent
  form (`9.00719925474e+15`) when that rounding reaches the units.
- Calculator history: hop keeps the last 20 results you copied. Under a sum, the latest 5 show below its answer as
  `expression = result`; type `=` alone to list all 20. A sum that waits for its last number (`1+`, `12*`, `(`) lists
  the latest 5 too, unless an item matches what you typed (`7-` lists 7-Zip). **Enter** (or **⌘N**, or a click) on one puts its expression in the field to edit. **⌘Enter**
  inserts its result: after `1+` it makes `1+87`, on `=` or an empty field it replaces them with the result. Under a
  complete sum (`1+2`) or a number there is no place for it, so **⌘Enter** does nothing there and the footer does not
  offer it. Settings › Calculator turns the answer and the history off, and `=` becomes a plain search.
- hop finds apps in `/Applications`, `/System/Applications`, their `Utilities` folders and `~/Applications`, one
  folder deep (vendor folders work), and picks up installed or removed apps by itself.
- **Esc**, or clicking away, hides it and returns focus to the app you were in.
- The menu-bar icon opens the palette or **Settings…**, and quits hop. It is always there, so hop stays reachable
  when another app holds the hotkey.
- **⌘,** in the palette opens Settings; **Esc** closes Settings.
- Settings: the hotkey (click it, press a new chord; ⌫ removes it, Esc cancels), start at login (on by default),
  extra folders to index, apps to hide, system commands and the calculator (both on by default), theme (System, Light, Dark) and palette
  style (Compact or Roomy). Changes
  apply at once. If another app (Raycast, Alfred) uses the same hotkey, both respond: change one of them.
- Opening the hop app again while it runs shows the palette.
- Updates: while Settings › Check every day is on, hop checks for a new version 30 seconds after it starts, then
  once a day. **Check now** in Settings and **Check for Updates…** in the menu-bar icon check at once. hop never
  interrupts you: a found update shows as a small pill in the palette footer (click it or press **⌘U**) and as
  **Update to hop X…** in the menu-bar icon. Both open the What's new window with the release notes and **Install
  and restart**. Updates are verified against hop's signing key before they install; after the restart hop stays
  hidden until you call it.

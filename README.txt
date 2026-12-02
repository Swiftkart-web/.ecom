SwiftKart PWA files: upload using these exact paths
- Replace index.html at repository root
- Replace Js/manifest.json
- Create SK.js at repository root
- Create swiftkart-icon.svg at repository root

The root service worker gives pages at the site root control. Manifest URLs
are adjusted because manifest.json is inside Js/. After deployment, remove
the old installed shortcut/PWA and revisit the website in Chrome.

---
"@inkorange/space-ui": minor
---

Dialog and AlertDialog render their contents from the first open on, not while closed. A closed dialog no longer puts its markup into server-rendered HTML, so pages with dialogs in a header or footer get lighter. Once opened, the contents stay mounted as before.

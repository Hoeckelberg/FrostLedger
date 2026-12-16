<img src="docs/FrostLedger.png" alt="Mage Atlas" width="100" align="right">

# Mage Atlas

Plan your next dungeon or raid as an Arcane or Frost Mage in WoW Forever. Import equipped gear, compare potential drops and check how a swap changes your set bonuses.

[Arcane guide](https://frost-ledger-forever.milky-hen-9896.chatgpt.site/arcane/) · [Frost guide](https://frost-ledger-forever.milky-hen-9896.chatgpt.site/) · [Player instructions](docs/README.md) · [Changelog](CHANGELOG.md)

## Mage Atlas 1.8

Run **/mageatlas** in game. Import the export to check your add-on version and compare gear history. Back up both guides in a single JSON file before switching browsers. Restoring replaces local progress after confirmation. The original FrostLedger folder, URLs and /fledger command remain compatible.

## Local development

Run these commands from the repository root with Node.js and Python 3 installed.

```sh
node tests/gear.cjs
python build.py
python -m http.server 8774 --bind 127.0.0.1 --directory website
```

Open [Frost](http://127.0.0.1:8774/) or [Arcane](http://127.0.0.1:8774/arcane/). Copy the folder `addon/FrostLedger` into the Forever client's Interface/AddOns folder for in-game testing. Run `/mageatlas` outside combat.

## Releases

Run **Mage Atlas release** manually on main to verify the build and CurseForge version lookup without uploading a file. Only a pushed version tag can publish. This check does not verify project write permission.

- Pull requests run checks and produce test artifacts. Successful pushes to main also deploy the website with its generated add-on download to GitHub Pages under `/FrostLedger/site/`. The existing Sites address serves those files through a Worker. Use the guide links above to keep browser progress on the same origin. The Pages root directs visitors back to that address.
- For an add-on update, change the TOC version and prepend its notes to CHANGELOG.md. Check the version with `python build.py v1.3.1` using the intended tag. Verify the export in WoW before pushing the tag.
- Version tags trigger the CurseForge workflow for project 1875957. Configure the repository secret `CF_API_TOKEN` before pushing a new release tag. Version 1.3.0 was submitted manually and must not be uploaded again.
- To roll back a guide change, revert the corresponding commit on main. Check `/revision.txt` at the guide origin after deployment and cache expiry. Keep existing storage keys and paths.

## Data and assets

The guides store progress in the browser. Use synthetic characters in tests. Keep personal exports, saved variables and deployment credentials out of Git. The project is distributed with all rights reserved. Third-party assets remain subject to their respective owners' rights.

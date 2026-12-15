<img src="docs/FrostLedger.png" alt="Frost Ledger" width="100" align="right">

# Frost Ledger

Plan your next dungeon or raid as an Arcane or Frost Mage in WoW Forever. Import equipped gear, compare potential drops and check how a swap changes your set bonuses.

[Arcane guide](https://frost-ledger-forever.milky-hen-9896.chatgpt.site/arcane/) · [Frost guide](https://frost-ledger-forever.milky-hen-9896.chatgpt.site/) · [Player instructions](docs/README.md) · [Changelog](CHANGELOG.md)

## Local development

Run these commands from the repository root with Node.js and Python 3 installed.

```sh
node tests/gear.cjs
python build.py
python -m http.server 8774 --bind 127.0.0.1 --directory website
```

Open [Frost](http://127.0.0.1:8774/) or [Arcane](http://127.0.0.1:8774/arcane/). Copy the folder `addon/FrostLedger` into the Forever client's Interface/AddOns folder for in-game testing. Run `/fledger` outside combat.

## Releases

Run **Frost Ledger release** manually on main to verify the build and CurseForge version lookup without uploading a file. Only a pushed version tag can publish. This check does not verify project write permission.

- Changes to main and pull requests run the checks and build the installable ZIP and website artifacts. The website artifact includes the generated download. Deploy its contents at the existing Sites origin to preserve local browser progress. Publishing to Sites is a separate step.
- For an add-on update, change the TOC version and prepend its notes to CHANGELOG.md. Check the version with `python build.py v1.3.1` using the intended tag. Verify the export in WoW before pushing the tag.
- Version tags trigger the CurseForge workflow for project 1875957. Configure the repository secret `CF_API_TOKEN` before pushing a new release tag. Version 1.3.0 was submitted manually and must not be uploaded again.
- To roll back the guide, redeploy a previous verified website artifact. Preserve the existing storage keys and origin.

## Data and assets

The guides store progress in the browser. Use synthetic characters in tests. Keep personal exports, saved variables and deployment credentials out of Git. The project is distributed with all rights reserved. Third-party assets remain subject to their respective owners' rights.

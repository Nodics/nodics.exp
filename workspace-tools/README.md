# nodics.exp workspace tools

This folder contains lightweight frontend workspace helpers. They read
`apps.json`, operate only on selected frontend application repositories, and
delegate verification to each app's own `package.json` scripts.

These tools must not own Axis, Nexus, or Agora source code and must not create
backend-importable data.

Run `node workspace-tools/apps-storefront-ports.js --check` from the frontend
workspace to compare each present storefront’s generated port input and Circa’s
Telegram origin input with their Framework owners. The workspace matches each storefront package to the browser and optional Telegram roles declared by its accelerator in Framework metadata. Run the command without
`--check` to regenerate the copies.
Use `--framework-root=/path/to/nodics.ai` when the Framework checkout is elsewhere.

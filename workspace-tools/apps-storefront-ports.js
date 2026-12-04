/*
    Nodics - Frontend Workspace Tooling

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.
 */

"use strict";

const fs = require("node:fs");
const path = require("node:path");
const catalogue = require("./app-catalogue");

/**
 * @module nodics.exp/workspace-tools/apps-storefront-ports
 * @description Copies public Framework endpoint bindings into present storefront repositories for standalone launch.
 * @layer tooling
 * @owner nodics.exp
 */
/** Finds frontend endpoint declarations in the Framework accelerator module hierarchy. */
function findFrontendSources(modulesDirectory) {
    const sources = [];
    for (const entry of fs.readdirSync(modulesDirectory, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const owner = path.join(modulesDirectory, entry.name);
        const frontend = catalogue.readPackage(owner)?.nodics?.storefrontCors?.frontend;
        if (frontend !== undefined) {
            if (typeof frontend?.packageName !== "string" ||
                !/^(?:@[A-Za-z0-9._-]+\/)?[A-Za-z0-9._-]+$/.test(frontend.packageName))
                throw new Error("Invalid Framework storefront package identity in " + owner);
            sources.push({ owner, frontend });
        }
        const children = path.join(owner, "modules");
        if (fs.existsSync(children)) sources.push(...findFrontendSources(children));
    }
    return sources;
}

const args = process.argv.slice(2);
const check = catalogue.hasFlag(args, "--check");
const framework = catalogue.readOption(args, "--framework-root",
    process.env.NODICS_FRAMEWORK_ROOT || path.resolve(catalogue.workspaceRoot(), "../nodics.ai"));
const acceleratorModules = path.resolve(framework, "nodics.accelerators/modules");
const workspace = catalogue.loadCatalogue();
catalogue.validateCatalogue(workspace);
const outputs = [];
let frontendSources;
for (const [app, entry] of Object.entries(workspace.apps)) {
    if (entry.type !== "storefront") continue;
    const resolved = catalogue.resolveAppDirectory(entry);
    if (!resolved.present) {
        console.log(app + " checkout absent");
        continue;
    }
    if (catalogue.readPackage(resolved.directory)?.name !== entry.packageName)
        throw new Error("Unexpected storefront checkout for " + app);
    frontendSources ??= findFrontendSources(acceleratorModules);
    const matches = frontendSources.filter(({ frontend }) => frontend.packageName === entry.packageName);
    if (matches.length !== 1)
        throw new Error((matches.length ? "Multiple" : "Missing") +
            " Framework storefront endpoint declarations for " + entry.packageName);
    const { owner, frontend } = matches[0];
    const code = frontend.endpoints?.browser;
    const telegramOrigin = frontend.endpoints?.telegram;
    if (typeof code !== "string" || !code ||
        (telegramOrigin !== undefined && (typeof telegramOrigin !== "string" || !telegramOrigin)))
        throw new Error("Invalid Framework storefront endpoint roles for " + entry.packageName);
    const properties = require(path.join(owner, "config/properties.js"));
    const endpoints = properties.httpHardening?.cors?.originEndpointDefaults;
    const port = endpoints?.[code]?.port;
    if (port?.$config !== "env" || port.type !== "number" ||
        !/^[A-Z][A-Z0-9_]*$/.test(port.name) ||
        !Number.isInteger(port.fallback) || port.fallback < 1 || port.fallback > 65535)
        throw new Error("Invalid Framework port declaration for " + code);
    const snapshot = { name: port.name, fallback: port.fallback };
    if (telegramOrigin) {
        const origin = endpoints[telegramOrigin];
        if (origin?.$config !== "env" || origin.type !== "string" ||
            !/^VITE_[A-Z0-9_]+$/.test(origin.name) || typeof origin.fallback !== "string" || !origin.fallback)
            throw new Error("Invalid Framework Telegram origin declaration for " + code);
        snapshot.telegramOrigin = { name: origin.name, fallback: origin.fallback };
    }
    const contents = JSON.stringify(snapshot, null, 2) + "\n";
    outputs.push({ app, file: path.join(resolved.directory, "storefront-port.generated.json"), contents });
}
if (!outputs.length) throw new Error("No storefront checkouts found");
for (const { app, file, contents } of outputs) {
    const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : undefined;
    if (current === contents) {
        console.log(app + " endpoint copy matches");
    } else if (check) {
        console.error(app + " endpoint copy needs regeneration");
        process.exitCode = 1;
    } else {
        fs.writeFileSync(file, contents);
        console.log(app + " endpoint copy updated");
    }
}

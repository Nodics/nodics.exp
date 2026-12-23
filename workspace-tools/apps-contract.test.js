/*
    Nodics - Frontend Workspace Tooling

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.
 */

/**
 * @module nodics.exp/workspace-tools/apps-contract.test
 * @description Checks child package identity, repository paths and command delegation against the workspace catalogue.
 * @layer test
 * @owner nodics.exp
 * @override Add assertions for catalogue changes without requiring child checkouts.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const catalogueService = require('./app-catalogue');

const catalogue = catalogueService.loadCatalogue();
assert.strictEqual(catalogueService.validateCatalogue(catalogue), true);
assert.deepStrictEqual(catalogueService.appCodes(catalogue), [
    'agoraApparel',
    'axis',
    'circaEWaste',
    'nexus'
]);

catalogueService.appCodes(catalogue).forEach(code => {
    const app = catalogue.apps[code];
    assert.strictEqual(app.name, app.packageName, code + ' app identity must match package name');
    assert(app.repository.includes(app.name + '.git'), code + ' repository must point to its own app repo');
    assert(!path.isAbsolute(app.folder), code + ' nested folder must be relative');
    assert(!app.folder.split('/').includes('..'), code + ' nested folder must not escape nodics.exp');
});

const apparel = catalogue.apps.agoraApparel;
assert.strictEqual(apparel.consumesPackages, undefined,
    'agoraApparel must be self-contained and not require a shared UI source/package checkout');
const apparelStatus = catalogueService.statusFor(apparel);
assert.strictEqual(apparelStatus.name, 'nodics.agora.apparel');
if (apparelStatus.present) {
    assert.strictEqual(apparelStatus.packageMatches, true, 'Detected agoraApparel package must preserve app identity');
}

const dryRun = catalogueService.fetchApp(catalogue.apps.agoraApparel, 'agoraApparel', true);
assert.strictEqual(dryRun.fetched, false, 'Dry-run fetch must not clone');
const verifyDryRun = catalogueService.verifyApp(catalogue.apps.agoraApparel, 'agoraApparel', true);
assert.strictEqual(verifyDryRun.dryRun || verifyDryRun.skipped, true,
    'Dry-run verify must not execute child app checks');

const readme = fs.readFileSync(path.join(catalogueService.workspaceRoot(), 'README.md'), 'utf8');
[
    'does not take ownership',
    'Commit workspace tool changes in `nodics.exp`',
    'Commit Axis changes in `nodics.axis`',
    'Commit Agora Apparel changes in `nodics.agora.apparel`',
    'Domain storefront templates must be self-contained',
    'Do not put backend-importable data in `nodics.exp`'
].forEach(clause => {
    assert(readme.includes(clause), 'README must preserve ownership guidance: ' + clause);
});

[
    'AGENTS.md',
    'README.md'
].forEach(relativePath => {
    const content = fs.readFileSync(path.join(catalogueService.workspaceRoot(), relativePath), 'utf8')
        .replace(/\s+/g, ' ');
    [
        'Codex',
        'Claude Code',
        'GitHub Copilot',
        'repository URL',
        'does not need to run `nodics.installer` first'
    ].forEach(clause => {
        assert(content.includes(clause), relativePath + ' must preserve AI repository entry guidance: ' + clause);
    });
});


// A present storefront must resolve its accelerator through the declared package identity.
const presentStorefront = Object.values(catalogue.apps).find(entry =>
    entry.type === 'storefront' && catalogueService.resolveAppDirectory(entry).present);
if (presentStorefront) {
    const framework = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'nodics-storefront-owners-'));
    try {
        fs.mkdirSync(path.join(framework, 'nodics.accelerators', 'modules'), { recursive: true });
        const result = require('node:child_process').spawnSync(process.execPath, [
            path.join(__dirname, 'apps-storefront-ports.js'), '--check', '--framework-root=' + framework
        ], { encoding: 'utf8' });
        assert.strictEqual(result.status, 1);
        assert(result.stderr.includes('Missing Framework storefront endpoint declarations for ' + presentStorefront.packageName));
    } finally {
        fs.rmSync(framework, { recursive: true, force: true });
    }
}

console.log('nodics.exp app catalogue contract validated');

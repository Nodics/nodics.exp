#!/usr/bin/env node
/*
    Nodics - Frontend Workspace Tooling

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.
 */

/**
 * @module nodics.exp/workspace-tools/apps-list
 * @description Validates the application catalogue and prints the entries as text or JSON.
 * @layer cli
 * @owner nodics.exp
 * @override Keep display fields aligned with the catalogue and preserve the JSON output contract.
 */
const catalogueService = require('./app-catalogue');

const args = process.argv.slice(2);
const catalogue = catalogueService.loadCatalogue();
catalogueService.validateCatalogue(catalogue);
const rows = catalogueService.appCodes(catalogue).map(code => {
    const app = catalogue.apps[code];
    return code + ' - ' + app.displayName + ' [' + app.name + ', ' + app.type + ']';
});
catalogueService.printResult(catalogueService.hasFlag(args, '--json') ?
    catalogueService.appCodes(catalogue).map(code => Object.assign({ code: code }, catalogue.apps[code])) : rows,
catalogueService.hasFlag(args, '--json'));

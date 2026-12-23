#!/usr/bin/env node
/*
    Nodics - Frontend Workspace Tooling

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.
 */

/**
 * @module nodics.exp/workspace-tools/apps-status
 * @description Reports repository state for selected catalogue entries without changing the child checkouts.
 * @layer cli
 * @owner nodics.exp
 * @override Extend the status projection in the catalogue service and preserve machine-readable output.
 */
const catalogueService = require('./app-catalogue');

const args = process.argv.slice(2);
const catalogue = catalogueService.loadCatalogue();
catalogueService.validateCatalogue(catalogue);
const statuses = catalogueService.appCodes(catalogue)
    .map(code => Object.assign({ code: code }, catalogueService.statusFor(catalogue.apps[code])));
if (catalogueService.hasFlag(args, '--json')) {
    catalogueService.printResult(statuses, true);
} else {
    statuses.forEach(status => {
        console.log(status.code + ' ' + (status.present ? 'present' : 'missing') +
            ' location=' + status.location +
            ' package=' + (status.packageName || '-') +
            ' branch=' + (status.branch || '-') +
            ' dirty=' + (status.dirty === null ? '-' : status.dirty));
    });
}

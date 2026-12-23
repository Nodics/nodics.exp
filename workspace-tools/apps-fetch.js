#!/usr/bin/env node
/*
    Nodics - Frontend Workspace Tooling

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.
 */

/**
 * @module nodics.exp/workspace-tools/apps-fetch
 * @description Fetches the selected application repositories through the workspace catalogue and reports each outcome.
 * @layer cli
 * @owner nodics.exp
 * @override Preserve repository isolation and dry-run behavior when adding fetch options.
 */
const catalogueService = require('./app-catalogue');

const args = process.argv.slice(2);
const catalogue = catalogueService.loadCatalogue();
catalogueService.validateCatalogue(catalogue);
const dryRun = catalogueService.hasFlag(args, '--dry-run');
const selected = catalogueService.selectedCodes(args, catalogue, false);
const results = selected.map(code => catalogueService.fetchApp(catalogue.apps[code], code, dryRun));
catalogueService.printResult(results, catalogueService.hasFlag(args, '--json'));

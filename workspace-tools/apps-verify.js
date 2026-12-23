#!/usr/bin/env node
/*
    Nodics - Frontend Workspace Tooling

    Copyright (c) 2026 Nodics All rights reserved.

    This software is governed by the Nodics Source-Available Commercial License.
    You may use, copy, modify, deploy, or distribute it only as permitted by the
    root LICENSE file or a separate written agreement with Nodics.
 */

/**
 * @module nodics.exp/workspace-tools/apps-verify
 * @description Runs the selected applications’ own verification commands or describes them for a dry run.
 * @layer cli
 * @owner nodics.exp
 * @override Keep verification owned by each child package and preserve explicit selection.
 */
const catalogueService = require('./app-catalogue');

const args = process.argv.slice(2);
const catalogue = catalogueService.loadCatalogue();
catalogueService.validateCatalogue(catalogue);
const dryRun = catalogueService.hasFlag(args, '--dry-run');
const selected = catalogueService.selectedCodes(args, catalogue, catalogueService.hasFlag(args, '--all-present'));
const results = selected.map(code => catalogueService.verifyApp(catalogue.apps[code], code, dryRun));
catalogueService.printResult(results, catalogueService.hasFlag(args, '--json'));

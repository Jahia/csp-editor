/**
 * Tests for init.js — the selectorType-registration glue consumed by a hosting
 * Jahia UI via Module Federation (see vite.config.js's `./init` exposed module).
 *
 * F1 (SUPPORT-646 gap list, Tier 3): no test file for init.js existed before this.
 *
 * init.js has a MODULE-LEVEL side effect (`window.jahia.i18n.loadNamespaces('csp-editor')`,
 * init.js:4) that runs at import time, before `window.jahia` is guaranteed to exist in a
 * real host. To capture that call under test, `window.jahia` must be stubbed BEFORE the
 * module is imported, and each test needs a fresh module registry (vi.resetModules +
 * dynamic import) so the import-time side effect actually re-fires per test rather
 * than being cached from a previous import.
 */

import {vi} from 'vitest';

vi.mock('@jahia/ui-extender', () => ({
    registry: {add: vi.fn()}
}));

describe('init.js — registerCspPolicyEditor (F1)', () => {
    let loadNamespaces;
    let registryAdd;
    let registerCspPolicyEditor;
    let CspPolicyEditor;

    beforeEach(async () => {
        vi.resetModules();
        loadNamespaces = vi.fn();
        window.jahia = {i18n: {loadNamespaces}};

        // Deliberately dynamic imports: must import after window.jahia is
        // stubbed above, and after vi.resetModules() so init.js's
        // module-level side effect (loadNamespaces) re-fires per test.
        registryAdd = (await import('@jahia/ui-extender')).registry.add;
        registerCspPolicyEditor = (await import('./init')).default;
        ({CspPolicyEditor} = await import('./CspPolicyEditor/CspPolicyEditor'));
    });

    afterEach(() => {
        delete window.jahia;
    });

    test('module-level side effect calls window.jahia.i18n.loadNamespaces("csp-editor") at import time', () => {
        expect(loadNamespaces).toHaveBeenCalledTimes(1);
        expect(loadNamespaces).toHaveBeenCalledWith('csp-editor');
    });

    test('registerCspPolicyEditor() registers the CspPolicyEditor selectorType with supportMultiple: false', () => {
        registerCspPolicyEditor();

        expect(registryAdd).toHaveBeenCalledTimes(1);
        const [type, name, options] = registryAdd.mock.calls[0];
        expect(type).toBe('selectorType');
        expect(name).toBe('CspPolicyEditor');
        // Referential equality: must be the exact component, not an equivalent copy.
        expect(options.cmp).toBe(CspPolicyEditor);
        expect(options.supportMultiple).toBe(false);
    });

    test('calling registerCspPolicyEditor() twice registers twice (no internal de-duplication)', () => {
        registerCspPolicyEditor();
        registerCspPolicyEditor();
        expect(registryAdd).toHaveBeenCalledTimes(2);
    });
});

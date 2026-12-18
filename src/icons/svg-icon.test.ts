/**
 * svg-icon.test.ts — deterministic tests for the STRING layer machinery
 * (./svg-icon.ts): the iconRegistry accessor, the svgIcon renderer output
 * contract, svgIconDataUri, and createSvgIcon registration semantics.
 *
 * EXPECTED VALUES: every expected string is composed from the documented
 * OUTPUT CONTRACT in svg-icon.ts (fixed attribute emission order:
 * xmlns → viewBox → width → height → fill → [class] → [extra attributes…],
 * then the definition content verbatim inside the shell) and each composed
 * value was verified against the real runtime via a scratch probe under the
 * repo-root Temp/ directory. svgIcon is pure, so these are exact pins.
 *
 * CONTRACTS PINNED:
 *   1. Default render of a built-in (sword — R2: the generic 'check' left
 *      visual's registry with the migration, so the machinery pins ride a
 *      THEMED built-in instead) — exact full string, identical through the
 *      bound factory (svgSword) and the registry path (svgIcon).
 *   2. Option plumbing: size (number → px suffix, string verbatim), fill
 *      override on the shell, className emitted right after the fixed
 *      attributes, extra attributes emitted last with &-then-" escaping.
 *   3. Safe failure: unknown names and non-string names → '' (never throw).
 *      The non-string guard exists because iconRegistry(<non-string>)
 *      returns the WHOLE registry map (objectRegistry edge case, see the
 *      registry test below) — svgIcon string-checks BEFORE lookup.
 *   4. svgIconDataUri = 'data:image/svg+xml,' + encodeURIComponent(default).
 *   5. createSvgIcon registers the name and binds a working factory;
 *      re-registering the same name REPLACES the entry (last registration
 *      wins) and even the OLD bound factory re-reads the live registry.
 *   6. iconRegistry accessor: get returns the stored definition, unknown
 *      names return undefined, non-string keys return the raw map.
 *   7. flatPath (the shared flat-design markup helper exported from
 *      svg-icon.ts): wraps a raw path `d` in exactly
 *      `<path d="…" fill="currentColor" stroke="none"/>`, and the sword
 *      definition (ICON_SWORD from fantasy/sword.ts) appears VERBATIM
 *      inside the rendered svgSword() output.
 *
 * NOTE on test isolation: ./fantasy/sword is imported for BOTH the built-in
 * 'sword' registration side effect (createSvgIcon runs at module load) and
 * the ICON_SWORD geometry — R2 deleted generic/ (the generic set migrated
 * to @rightless/icons), so a themed per-icon file carries the pins now.
 * Vitest gives this file its own module registry, so the 'temp-custom'
 * registrations below never leak into the sibling suites.
 */
import { describe, expect, it } from 'vitest';
import { objectHasKey } from '@presource/core';
import {
    createSvgIcon,
    DEFAULT_VIEW_BOX,
    flatPath,
    iconRegistry,
    svgIcon,
    svgIconDataUri,
} from './svg-icon';
// Themed per-icon file: loading it performs the 'sword' registration side
// effect AND exports the ICON_SWORD geometry + the svgSword bound factory.
import { ICON_SWORD, svgSword } from './fantasy/sword';

// ── expected-string scaffolding (encodes the documented OUTPUT CONTRACT) ────
// Fixed opening attributes, in the renderer's exact emission order
// (svg-icon.ts parts array: xmlns, viewBox, width, height, fill).
const FIXED_ATTRS = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"';
// The sword definition's inner markup (fantasy/sword.ts: ICON_SWORD is TWO
// literal evenodd path elements — the main silhouette + the pommel ring).
// Pinned as a literal (probe-verified via Temp/t4/probe-sword-uri.ts) so any
// change to the geometry or the render pipeline fails loudly here.
const SWORD_CONTENT =
    '<path d="M12 1L14.5 5V15H9.5V5ZM11.45 6H12.55V13.9H11.45ZM6 15H18V17.5H6ZM11 17.5H13V21H11ZM11 18.4H13V19H11ZM11 19.8H13V20.4H11Z" fill="currentColor" stroke="none" fill-rule="evenodd"/>' +
    '<path d="M12 20.6a1.5 1.5 0 1 1 0 3a1.5 1.5 0 1 1 0-3zM12 21.45a0.65 0.65 0 1 0 0 1.3a0.65 0.65 0 1 0 0-1.3z" fill="currentColor" stroke="none" fill-rule="evenodd"/>';
// Full standalone shell — svgIcon assembles exactly `<svg ${parts.join(' ')}>${content}</svg>`.
const shell = (attributes: string, content: string): string => `<svg ${attributes}>${content}</svg>`;

const SWORD_DEFAULT = shell(`${FIXED_ATTRS} width="1em" height="1em" fill="currentColor"`, SWORD_CONTENT);
const SWORD_SIZE_32PX = shell(`${FIXED_ATTRS} width="32px" height="32px" fill="currentColor"`, SWORD_CONTENT);
const SWORD_SIZE_2EM = shell(`${FIXED_ATTRS} width="2em" height="2em" fill="currentColor"`, SWORD_CONTENT);
const SWORD_FILL_RED = shell(`${FIXED_ATTRS} width="1em" height="1em" fill="red"`, SWORD_CONTENT);
// class sits immediately after the fixed attributes, before extras
const SWORD_CLASS_FOO = shell(`${FIXED_ATTRS} width="1em" height="1em" fill="currentColor" class="foo"`, SWORD_CONTENT);
// data-x emitted LAST (attributes win by clear precedence); value escaped
// with & first, then " — the escaping ORDER is the correctness contract.
const SWORD_DATA_X = shell(
    `${FIXED_ATTRS} width="1em" height="1em" fill="currentColor" data-x="a&amp;b&quot;c"`,
    SWORD_CONTENT
);
// svgIconDataUri('sword') = prefix + encodeURIComponent(SWORD_DEFAULT)
// (captured verbatim from the Temp/t4/probe-sword-uri.ts runtime probe).
const SWORD_DATA_URI =
    'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20width%3D%221em%22%20height%3D%221em%22%20fill%3D%22currentColor%22%3E%3Cpath%20d%3D%22M12%201L14.5%205V15H9.5V5ZM11.45%206H12.55V13.9H11.45ZM6%2015H18V17.5H6ZM11%2017.5H13V21H11ZM11%2018.4H13V19H11ZM11%2019.8H13V20.4H11Z%22%20fill%3D%22currentColor%22%20stroke%3D%22none%22%20fill-rule%3D%22evenodd%22%2F%3E%3Cpath%20d%3D%22M12%2020.6a1.5%201.5%200%201%201%200%203a1.5%201.5%200%201%201%200-3zM12%2021.45a0.65%200.65%200%201%200%200%201.3a0.65%200.65%200%201%200%200-1.3z%22%20fill%3D%22currentColor%22%20stroke%3D%22none%22%20fill-rule%3D%22evenodd%22%2F%3E%3C%2Fsvg%3E';

describe('svgIcon output contract', () => {
    it('renders a built-in with the exact default shell, identically via factory and registry lookup', () => {
        expect(svgSword()).toBe(SWORD_DEFAULT);
        expect(svgIcon('sword')).toBe(SWORD_DEFAULT);
    });

    it('uses the shared 24×24 default viewBox constant', () => {
        expect(DEFAULT_VIEW_BOX).toBe('0 0 24 24');
    });

    it('resolves size: number → px suffix, string → verbatim (width AND height)', () => {
        expect(svgSword({ size: 32 })).toBe(SWORD_SIZE_32PX);
        expect(svgSword({ size: '2em' })).toBe(SWORD_SIZE_2EM);
    });

    it('lets the fill option override the shell default (content keeps its own fills)', () => {
        expect(svgSword({ fill: 'red' })).toBe(SWORD_FILL_RED);
    });

    it('emits className as class right after the fixed attributes', () => {
        expect(svgSword({ className: 'foo' })).toBe(SWORD_CLASS_FOO);
    });

    it('emits extra attributes last, escaping & first then " (order contract)', () => {
        expect(svgSword({ attributes: { 'data-x': 'a&b"c' } })).toBe(SWORD_DATA_X);
    });

    it('returns the empty string for unknown names (never throws)', () => {
        expect(svgIcon('does-not-exist')).toBe('');
    });

    it('returns the empty string for non-string names (isString guard BEFORE registry access)', () => {
        // iconRegistry(<non-string>) would return the whole map — svgIcon
        // guards first, so the cast undefined degrades to '' instead.
        expect(svgIcon(undefined as unknown as string)).toBe('');
    });

    it('encodes the default render as a data: URI (encodeURIComponent of the SVG string)', () => {
        expect(svgIconDataUri('sword')).toBe(SWORD_DATA_URI);
    });
});

describe('flatPath helper', () => {
    it('wraps a raw path d in exactly the flat-design element markup', () => {
        // Exact pin: verbatim d interpolation, fixed fill/stroke pair, no
        // extra whitespace or elements (svg-icon.ts flatPath definition).
        expect(flatPath('M1 2')).toBe('<path d="M1 2" fill="currentColor" stroke="none"/>');
    });

    it('pins the sword definition verbatim — ICON_SWORD IS two literal evenodd paths', () => {
        // fantasy/sword.ts composes ICON_SWORD from two literal path
        // elements (main silhouette + pommel ring, both explicit
        // fill-rule="evenodd"); assert equality against the pinned literal
        // so the per-icon geometry and the render pipeline stay locked.
        expect(ICON_SWORD).toBe(SWORD_CONTENT);
    });

    it('the definition appears VERBATIM inside the svgSword() render', () => {
        // Compose the FULL expected default shell from the pinned content:
        // equality proves the definition output is the entire inner content
        // of the render — verbatim, nothing added, escaped or trimmed.
        expect(svgSword()).toBe(
            shell(`${FIXED_ATTRS} width="1em" height="1em" fill="currentColor"`, SWORD_CONTENT)
        );
    });
});

describe('createSvgIcon registration lifecycle', () => {
    it('registers the name, binds a working factory, and last registration wins', () => {
        // Register a custom icon — the name becomes resolvable via svgIcon
        // immediately, and the returned bound factory renders it too.
        const svgTempCustom = createSvgIcon('temp-custom', '<circle cx="12" cy="12" r="4"/>');
        const TEMP_CIRCLE = shell(
            `${FIXED_ATTRS} width="1em" height="1em" fill="currentColor"`,
            '<circle cx="12" cy="12" r="4"/>'
        );
        expect(svgIcon('temp-custom')).toBe(TEMP_CIRCLE);
        expect(svgTempCustom()).toBe(TEMP_CIRCLE);
        // Options flow through the bound factory like any built-in.
        expect(svgTempCustom({ size: 8 })).toBe(
            shell(`${FIXED_ATTRS} width="8px" height="8px" fill="currentColor"`, '<circle cx="12" cy="12" r="4"/>')
        );

        // Re-registering the SAME name REPLACES the entry (idempotent
        // singleton registry — last registration wins, e.g. hot reloads).
        createSvgIcon('temp-custom', '<rect x="4" y="4" width="16" height="16"/>');
        const TEMP_RECT = shell(
            `${FIXED_ATTRS} width="1em" height="1em" fill="currentColor"`,
            '<rect x="4" y="4" width="16" height="16"/>'
        );
        expect(svgIcon('temp-custom')).toBe(TEMP_RECT);
        // The OLD factory is a pure re-read of the LIVE registry, so it
        // reflects the replacement too (svg-icon.ts re-registration note).
        expect(svgTempCustom()).toBe(TEMP_RECT);
    });
});

describe('iconRegistry accessor', () => {
    it('returns the stored definition for a registered name', () => {
        expect(iconRegistry('sword')).toEqual({ content: ICON_SWORD, viewBox: '0 0 24 24' });
    });

    it('returns undefined for an unregistered name', () => {
        expect(iconRegistry('nope')).toBe(undefined);
    });

    it('returns the WHOLE registry map for a non-string key (objectRegistry edge case)', () => {
        // objectRegistry's typeSwitch falls through non-string keys to its
        // default case, which returns the raw registry object — the SAME
        // reference as the no-arg call. Consumers must string-guard before
        // lookup (svgIcon and VisualIcon both do).
        const raw = iconRegistry(undefined as unknown as string);
        expect(raw).toBe(iconRegistry());
        // And the raw map really is the registry: it holds the registered
        // 'sword' definition as an own key.
        expect(objectHasKey(raw as { [key: string]: unknown }, 'sword')).toBe(true);
    });
});

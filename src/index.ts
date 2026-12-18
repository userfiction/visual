// ============================================================================
// @userfiction/visual — src-level public barrel
// ============================================================================
// Owner of the package's public export list (the same one-place pattern as
// @userfiction/combat's src/index.ts). The root index.ts forwards HERE, so
// the npm surface, the UI showcase and the tests resolve one identical
// surface.
//
// Layers (bottom-up):
//   icons/svg-icon.ts  — string layer machinery (iconRegistry, svgIcon,
//                        svgIconDataUri, createSvgIcon, flatPath)
//   icons/react.tsx    — React layer machinery (IconBase, VisualIcon)
//   generic            — R2: migrated to @rightless/icons; the 23 component
//                        names are re-exported through icons/index.ts
//   icons/fantasy/     — FANTASY icon set (sword, wand, …), same pattern
//   icons/builtins.ts  — svgIcons discovery map over every built-in
//                        (generic components + themed factories)
// ============================================================================

export * from './icons';

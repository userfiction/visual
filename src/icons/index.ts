// ============================================================================
// @userfiction/visual — icons barrel (the single import point for the icons
// folder — "barreling input": every consumer imports through THIS file)
// ============================================================================
// Layers (bottom-up):
//   svg-icon.ts     — string layer machinery (iconRegistry, svgIcon,
//                     svgIconDataUri, createSvgIcon, flatPath)
//   react.tsx       — React layer machinery (IconBase, VisualIcon, props)
//   generic         — R2 MIGRATION: the 23 generic glyphs now live in
//                     @rightless/icons (visual's generic/ files are DELETED).
//                     The React-layer public names (CheckIcon, PauseIcon, …)
//                     are re-exported from '@rightless/icons' below under
//                     the SAME names so the surface keeps working; visual's
//                     former generic svg<Name>/ICON_<NAME> string exports
//                     are gone — import those from '@rightless/icons'
//                     directly. Explicit NAMED re-exports (not `export *`)
//                     because rightless also exports IconBase/IconProps,
//                     which would collide with react.tsx's machinery names
//                     and drop BOTH sides of every ambiguous star export.
//   fantasy/        — FANTASY/RPG icon set, same per-icon pattern: weapons,
//                     armor, alchemy, magic and loot ×30; complete ordered
//                     catalog in fantasy/index.ts and builtins.ts
//   flags/          — FLAGS subset, same pattern (flag, pennant, banner,
//                     wavingFlag, checkeredFlag, nordicFlag,
//                     swallowtailFlag, bunting + 16 silhouettes/heraldry ×24;
//                     complete ordered catalog in flags/index.ts)
//   animals/        — ANIMALS subset, same pattern (cat, dog, bird, fish,
//                     rabbit, bear, dragon, snake, turtle, paw + horse,
//                     lion, owl, fox, whale, frog, snail, penguin,
//                     butterfly, duck + 40 land, bird, marine and reptile
//                     species ×60; full list in animals/index.ts)
//   fruits/         — FRUITS subset, same pattern (apple, banana, cherry,
//                     grape, orange, lemon, watermelon, pear, strawberry,
//                     peach + pineapple, kiwi, mango, avocado, blueberry,
//                     coconut, pomegranate, plum, melon ×19)
//   nature/         — NATURE subset (trees + plants), same pattern (oak,
//                     pine, palm, birch, maple, fir, cypress, willow,
//                     appleTree, cherryTree, redwood, spruce, bush,
//                     cactus, fern, flower, tulip, sunflower ×18), landscape
//                     ×3 and sky/weather/celestial ×30; nature/index.ts
//   builtins.ts     — the svgIcons discovery map over ALL per-icon modules
//                     (importing it registers every built-in)
//
// TREE-SHAKING: plain `export *` re-exports keep the per-name tree-shakable
// contract — a bundler keeps only the named exports a consumer imports
// (package.json "sideEffects": false). Importing the barrel namespace as a
// whole (`import * as visual`) keeps everything, including every registry
// registration.
// ============================================================================

export * from './svg-icon';
export * from './react';
// Generic-set React components (R2 migration to @rightless/icons — the
// public names CheckIcon/CloseIcon/… keep resolving through this barrel)
export {
    ArrowRightIcon,
    BookIcon,
    BookmarkIcon,
    CheckIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ChevronUpIcon,
    CloseIcon,
    DownloadIcon,
    HeartIcon,
    HomeIcon,
    MenuIcon,
    MinusIcon,
    PauseIcon,
    PinIcon,
    PlayIcon,
    PlusIcon,
    SearchIcon,
    StarIcon,
    StopIcon,
    TrashIcon,
    UserIcon,
} from '@rightless/icons';
export * from './fantasy';
export * from './flags';
export * from './animals';
export * from './fruits';
export * from './nature';
export * from './builtins';

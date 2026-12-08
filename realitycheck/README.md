# Reality Check V1

Reality Check is a two-page static microsite in the KXROS GitHub Pages repository. Home features released films and original Substack links. Shop previews the Five-Act Storytelling Workbook.

| Page | Production URL | Published document |
| --- | --- | --- |
| Home | [kxros.io/realitycheck/](https://kxros.io/realitycheck/) | `realitycheck/index.html` |
| Shop | [kxros.io/realitycheck/shop/](https://kxros.io/realitycheck/shop/) | `realitycheck/shop/index.html` |
| Workbook | [kxros.io/realitycheck/shop/#workbook](https://kxros.io/realitycheck/shop/#workbook) | Shop’s `workbook` section |

The host resolves each directory to its own `index.html`. GitHub Pages redirects requests to directory paths to the trailing-slash form. The checked-in HTML is generated, and GitHub Pages publishes it from the repository root. All microsite files live under `realitycheck/`. The `_source` directory holds the generator and content file.

## Preview locally

From the repository root, with Node.js 20 or later and Python 3 installed:

```sh
preview_dir="$(mktemp -d)"
RC_ORIGIN=http://127.0.0.1:8000 node realitycheck/_source/build.mjs --out "$preview_dir"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$preview_dir"
```

Open [Home](http://127.0.0.1:8000/realitycheck/) and [the workbook](http://127.0.0.1:8000/realitycheck/shop/#workbook). The build has no package install step.

## Update the next release

1. Edit `realitycheck/_source/content.json`. Give a story a stable ID, a `film` or `article` format, title, teaser, public URL and `published` status. Set `featuredStoryId` to your pick. A published film takes precedence. Published articles become eligible for the lead when the film list is empty. List additional stories in the order you want them displayed.
2. Add owned or approved images to `realitycheck/assets/`. Story images accept an asset filename, width, height and alt text, plus an optional smaller variant with its width. A film can include an embeddable YouTube ID, orientation and runtime. With a YouTube ID, the player loads on interaction and requests available captions. The public watch link stays visible.
3. Edit the workbook listing in `products`, including its promise, development status, prompts and updates link. Preserve the `workbook` anchor for shared links. The optional `site.subscribeEmbedUrl` takes the official Substack embed URL. The plain signup link is present with or without the embed.

The launch lead is the published Changi waterfall short. The lead still comes from Chase’s Jewel Changi footage. Watch thumbnails come from Chase’s published YouTube videos. The globe check favicon and Chase’s orange profile photo are existing Reality Check artwork. The workbook cover is rendered in CSS, and the two bundled font licenses are in `assets/`.

## Build and publish on KXROS

Run these commands from the repository root after editing the content or layout:

```sh
build_dir="$(mktemp -d)"
RC_ORIGIN=https://kxros.io RC_MOUNT=/realitycheck node realitycheck/_source/build.mjs --out "$build_dir"
cp "$build_dir/realitycheck/index.html" realitycheck/index.html
mkdir -p realitycheck/shop
cp "$build_dir/realitycheck/shop/index.html" realitycheck/shop/index.html
git diff --check
```

The complete output is in `"$build_dir/realitycheck/"`. Commit the generated pages along with the source changes and any updated assets, then deploy through the repository’s Pages branch. Verify both URLs above, including a direct Shop refresh. Check the KXROS homepage and one existing route such as `/markets/` after the deploy.

## Rehearse or move to a standalone domain

Set `RC_ORIGIN` to the new origin and `RC_MOUNT` to an empty string. This emits Home at the output root and Shop at `shop/index.html`. Internal links, paths, canonicals and share image URLs use those values.

```sh
standalone_dir="$(mktemp -d)"
RC_ORIGIN=http://127.0.0.1:8001 RC_MOUNT='' node realitycheck/_source/build.mjs --out "$standalone_dir"
python3 -m http.server 8001 --bind 127.0.0.1 --directory "$standalone_dir"
```

For a future migration, first verify the new domain. Then configure permanent redirects on KXROS from the old Home and Shop paths to their corresponding destinations. Preserve query strings and keep existing section IDs, including `workbook`.


## Launch checks

- Mounted preview at `/realitycheck/` and standalone rehearsal at `/`. Both passed direct Home and Shop loads, anchor navigation, refresh, back navigation, asset resolution and page-specific canonicals.
- Chromium at 375 px and 1440 px. Both pages fit without horizontal overflow. The primary film action appears in the first viewport. Keyboard navigation reached the on-demand player, and Escape closed it and restored focus.
- Film, article-only, no-release and single-film fixtures passed. The direct YouTube and Substack signup links remain available if an embed is blocked.

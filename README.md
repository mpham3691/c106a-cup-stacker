# Cup Stacker · UC Berkeley EECS/ME C106A

Group 25 · Fall 2026

This repository builds the [public report](https://mpham3691.github.io/c106a-cup-stacker/) from a snapshot of the [team’s Google Site](https://sites.google.com/berkeley.edu/cup-stacker/home). Later Google Sites edits need to be copied separately. The [original website](https://cup-stacker-berkeley-25.mossycuckoo8.chatgpt.site) is a separate deployment. Its team editor does not sync with this repository. Use GitHub for new edits.

## Edit the report

Open a file below, click the pencil in GitHub, and propose your change on a new branch. Open a pull request so a teammate can review it. Alternatively, select this repo in Codex and ask it to edit the relevant section, run npm test and open a pull request.

| File | What to edit |
| --- | --- |
| [Overview](content/overview.json) | Summary, scope and goals |
| [Design](content/design.json) | Criteria, targets, trade-offs and performance |
| [Implementation](content/implementation.json) | Hardware, perception, grasps, motion and stack height |
| [Trials](content/trials.json) | RRT counts, Drive preview URLs, thumbnails and failures |
| [Results](content/results.json) | Demo results, interpretation, limitations and next steps |
| [Team](content/team.json) | Names, degrees, photo filenames and bios |
| [Videos](content/videos.json) | YouTube IDs, titles and summaries for both robustness demos |
| [Resources](content/resources.json) | Materials, code links and captions |

Keep JSON keys intact. For team photos, add the file to public/ and enter its filename in the photo field. Empty photos show initials and empty bios are hidden. Update results.json if trial counts change. Store figure and demo images in public/figures/.

## Preview and deploy

Use Node.js 20 or newer. No package installation is needed.

```sh
npm test
python -m http.server 8000 --directory dist
```

Open http://localhost:8000. The template, CSS and interactions are in src. Original media and the slide deck are in public. Icons are from Lucide, see LUCIDE-LICENSE.

Pushes to main run GitHub Actions and deploy dist/ to GitHub Pages after a successful build. Check the [deployment log](https://github.com/mpham3691/c106a-cup-stacker/actions) and test the public links when replacing videos.

# Cup Stacker · UC Berkeley EECS/ME C106A

Group 25 · Fall 2026

This repository builds the public report from the project presentation and lab photos. The [original website](https://cup-stacker-berkeley-25.mossycuckoo8.chatgpt.site) is a separate deployment. Its team editor does not sync with this repository. Use GitHub for new edits.

## Edit the report

Open a file below, click the pencil in GitHub, and propose your change on a new branch. Open a pull request so a teammate can review it. Alternatively, select this repo in Codex and ask it to edit the relevant section, run npm test and open a pull request.

| File | What to edit |
| --- | --- |
| [Overview](content/overview.json) | Summary, scope and goals |
| [Design](content/design.json) | Architecture, perception and grasp scoring |
| [Implementation](content/implementation.json) | Planning, motion and stack height |
| [Trials](content/trials.json) | Counts, photo filenames and failures |
| [Results](content/results.json) | Test protocol, interpretation, limitations and next steps |
| [Team](content/team.json) | Names, individual contributions and acknowledgments |
| [Videos](content/videos.json) | Replace the empty array with a JSON array of HTTPS demo links |

Keep the JSON keys intact and put text inside double quotes. For example, the videos file accepts `["https://example.org/demo1", "https://example.org/demo2"]`. Use real links accessible to graders. The buttons appear automatically. The build calculates the headline and bars from trials. Update the interpretation manually if counts change.

## Preview and deploy

Use Node.js 20 or newer. No package installation is needed.

```sh
npm test
python -m http.server 8000 --directory dist
```

Open http://localhost:8000. The template, CSS and interactions are in src. Original media and the slide deck are in public. Icons are from Lucide, see LUCIDE-LICENSE.

For Cloudflare Pages, connect this repository, choose main as the production branch, leave the framework preset unset, run `npm run build` and publish `dist`. Enable branch previews for review. This requires a separate hosting connection. There are no deployment credentials in this repository.

## Before submission

- Add the functional demo links and check access in a signed-out browser.
- Define exactly what counted as a successful run in Protocol.
- Add each teammate’s responsibilities in Contributions.
- Report orientation-specific outcomes only when individual cup records are available.

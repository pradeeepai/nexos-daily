# The Nexos Daily

An AI-first morning paper, served at https://pradeeepai.github.io/nexos-daily/.

- `index.html` is the reader. It loads `editions/index.json` and one JSON file per edition.
- Designs: Paper (default), Magazine, Minimal, Unslop, Delve and Signal, chosen in the menu. The theme is Light by default; Dark and System are in the menu. Paper uses the Paper design system (ink on paper, hairlines, one yellow highlighter); `scripts/publish/apply_paper.py` regenerates `paper.css` from `unslop.css` and inlines it into `index.html`. Signal (grey page, dark header band, lime accent, dark lead card, colour-coded section tags, Space Grotesk) is built the same way by `scripts/publish/apply_signal.py`. The Unslop design follows the [unslop](https://github.com/heydamir/unslop) method by Damir Sokolovsky (CC BY 4.0); its CSS source is `scripts/publish/unslop.css`. Delve uses the Classic (Delve look) design system (white pages, zinc greys, 1px borders, black primary buttons, Inter); `scripts/publish/apply_delve.py` regenerates `delve.css` from `unslop.css` and inlines it into `index.html`.
- The reader also shows Trending repos (`#trending`), the Ecosystem tracker (`#tracker`), the Layoffs tracker (`#layoffs`) and the Week in review (`#week`) in the same page, without a reload. Data: `trending/`, `stars/`, `layoffs/tracker.json` and `weekly/`.
- A scheduled publisher adds `editions/YYYY-MM-DD.json` every morning at 8:00 am IST and updates `editions/index.json`.
- Stories are picked and summarised by AI desks. Every story links to its source.
- Product Hunt: the Tech desk files a daily `producthunt` part with new Product Hunt launches for AI, DevOps and AWS engineers. It shows as the Product Hunt section of each edition.

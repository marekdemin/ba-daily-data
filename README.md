# Buenos Aires daily data

Small public JSON files for a travel guide app. Updated automatically: headlines every three hours, the rest once a day.

- `news.json`: short news in three languages, weather (`wx`) and football (`fb`)
- `updates.json`: confirmed, moved and cancelled milongas, plus one-off events
- `program.json`: usual weekly programme used for checking
- `weekend.json`: a few tips for the coming Friday to Sunday
- `headlines.json`: titles and links from public RSS feeds of local newspapers, written by `headlines.mjs` in GitHub Actions
- `check.mjs`: run `node check.mjs` before every commit

News items link to the original newspapers. Always confirm milonga times with the organiser.

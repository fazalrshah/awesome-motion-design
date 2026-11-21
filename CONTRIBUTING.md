# Contributing

Open one pull request per entry. Small pull requests are easy to review.

## What goes in

A site, tool, course or reference that helps someone make motion graphics or video.

Include it when all of these are true:

- The link opens and the site is still kept up (a change in the last three years, unless it is a classic).
- It does real work. A page that only links to other pages does not count.
- You opened the page and read the price or the licence there.

Leave it out when the site is mostly AI-written filler, an affiliate list, or a copy of another list.

## Entry format

Add the entry to `README.md` and to `data/resources.json`.

```
- [Name](https://example.com) - What it does, in one short line. Free.
```

- Keep the section's alphabetical order.
- Start the line with a capital letter and end it with a period.
- End with the price: `Free`, `Freemium`, `Paid` or `Open source`. Add the licence in brackets when the page names one, for example `Open source (MIT)`.
- Write the description yourself in plain words. Do not copy it from the site or from another list.
- No ranking words such as "best" or "top".
- If you made the thing, say so in the pull request.

## data/resources.json

Each entry has `name`, `url`, `section`, `description`, `pricing`, `licence`, `tags` and `checked` (the day you opened the page, as `YYYY-MM-DD`). The `description` is the same text as in the README, without the final period and the price. Add `"botProtected": true` if the site blocks scripts but opens in a browser.

## In the pull request

Give the link to the page where you read the price or the licence. One or two lines are enough.

Run `node scripts/check-links.mjs` before you push. It checks every link and that the README and the JSON list the same links.

## Fixing an entry

If a price or a licence changed, or a link is dead, open a pull request with the fix and the source. Dead links are removed.

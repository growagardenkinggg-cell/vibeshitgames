# My Games

A static site for games you make. No build step. Each game is a folder in `games/`, listed in `games.json`.

## Add a game

```sh
node scripts/add-game.mjs path/to/game.html --title "My Game" --desc "One line" --tags shooter,3D --thumb cover.png
```

`path` can be a single `.html` file or a folder containing `index.html` (with its assets). Running it again with the same title updates that game.

## Publish on Vercel

1. Put this folder in a GitHub repo and import it at vercel.com/new. Framework preset: **Other**, no build command, output directory: leave empty.
2. Every `git push` redeploys. Or from this folder: `npx vercel --prod`.

Games live at `/games/<slug>/`.

## Run locally

`npx serve .` (opening index.html directly won't load games.json).

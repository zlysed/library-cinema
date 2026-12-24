<img src="docs/logo.svg" width="96" alt="">

# Library Cinema

A [Millennium](https://github.com/SteamClientHomebrew/Millennium) plugin that turns your Steam library into a cinematic, streaming-style browser. A red **cinema ticket** appears next to your name at the top of Steam, together with a matching **on/off switch**. Use either one to open the cinema view and to go back.

![Clicking the ticket opens the cinema view; hovering a game shows its trailer and achievement progress; installing shows the download progress](docs/demo.gif)

*Recorded with the built-in demo and sample games.*

## Features

- **Big banner** with the artwork, logo and description of the game you played last
- **Rows** for games to continue, favorites, installed games, your own collections, games to rediscover and games you never started
- **Hover effects:** the game grows, a shimmer runs across it and the background glows red
- **Achievement progress on hover**, as a percentage with a progress bar
- **Trailers on hover**, muted and streamed from the Steam store (can be turned off in the plugin settings)
- **Download progress** on the game itself, with percentage, speed and remaining time
- **Search** and a full list of all games, also with very large libraries
- English and German

Your normal library is not changed. Hidden games stay hidden.

## Installation

Requires Millennium 3.4 or newer.

1. Install [Millennium](https://docs.steambrew.app/users/getting-started/installation).
2. Copy `library-cinema.star` into `millennium/plugins` inside your Steam folder.
3. Restart Steam and enable **Library Cinema** in Millennium's plugin settings.

## Usage

| Action | Result |
| --- | --- |
| Click the ticket or the switch | Open or close the cinema view |
| Hover a game | Preview with trailer, playtime and buttons |
| Click a game | Open its normal library page |
| Click a download's progress | Open Steam's download page |
| Escape | Clear the search, then close |

## Development

Requires Node.js 22.18 or newer.

```bash
npm ci
npm run types   # Millennium type definitions
npm run check   # type check
npm test
npm run build   # creates dist/library-cinema.star
npm run demo    # preview without Steam at http://127.0.0.1:4173
```

On Windows, keep the project in a folder with a short path. The build fails without a message if the path to the compiler exceeds 260 characters.

## Privacy

To show descriptions and trailers, the plugin requests public store pages for the banner game and the games you hover. These requests go only to Steam. Nothing else is collected or sent.

## Disclaimer

Unofficial fan project. Not affiliated with or endorsed by Valve or Netflix. All game artwork belongs to its respective owners.

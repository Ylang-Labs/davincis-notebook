# Old Inventor's Notebook Image Generator

DaVinci-style inventor notebook renderer built with Next.js App Router. Provide a topic, and the backend crafts a parchment illustration with ink annotations via the OpenAI Images API.

## Prerequisites

- Node.js 18+ (Next.js requirement)
- `GEMINI_API_KEY` set in your environment (no `.env` committed). The API key is required for image generation.

## Setup

```bash
pnpm install
pnpm dev
# or npm/yarn/bun if you prefer
```

Then visit `http://localhost:3000`.

## Usage

1. Enter a topic like “Clockwork orchard pollination rig”.
2. Press **Generate** to request a parchment-styled image. The prompt is trimmed to 140 characters to avoid noisy outputs.
3. Regenerate or download the PNG once it renders.

## Commands

- `pnpm dev` — run the dev server
- `pnpm build` — production build
- `pnpm start` — run the production server
- `pnpm lint` — lint the project

## Notes

- The generation endpoint lives at `app/api/generate/route.ts` and uses model `gpt-image-1` with `b64_json` responses.
- Styling leans into parchment textures and ink notes to match the “old inventor’s notebook” brief.

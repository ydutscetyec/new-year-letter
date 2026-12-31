# New Year letter

One page, one letter. A visitor types their name, breaks the seal, and reads a New Year letter addressed to them, with fireworks behind it.

**To change the words, edit the text files in [`letters/`](letters/README.md).**

## Run it on your computer

You need Node.js 22.12 or newer. Run `npm install`, then `npm run dev`.

## Deploy on Render

In Render choose **New**, then **Blueprint**, and pick this repository. `render.yaml` holds every setting, and each push to `main` deploys again.

By hand: **New**, then **Static Site**, build command `npm ci --include=dev && npm run build`, publish directory `dist`, environment variable `NODE_VERSION` = `22.24.0`. With a custom domain, also set `SITE_URL` so link previews show their picture.

## Notes

Names are not saved. There is no server or database. "Copy the link" puts the whole letter inside the link, so anyone with the link can read it.

The drawings are original. The music is Auld Lang Syne, a public-domain melody played by the browser. Fonts are Playfair Display, Nunito and Caveat, under the SIL Open Font License.

# CSEC ASTU website

The website and admin of the Computer Science and Engineering Club at Adama Science and Technology University.

## Run it on your computer
You need Node.js 22 or newer.

```
npm install
npm run dev
```

- Website: http://localhost:5173
- Admin: http://localhost:5173/admin
- Login design: http://localhost:5173/login

No accounts are needed. Drafts, messages and new photos are kept in `.local`, which is not shared.

| Command | What it does |
| --- | --- |
| `npm run dev` | Website and server, for working on it |
| `npm run build` | Makes the finished website in `build/client` |
| `npm run preview` | Opens the finished website |
| `npm run typecheck` | Looks for mistakes in the code |

## Where things are

```
src/app          pages, one folder for each address
src/components   the parts pages are made of
src/lib          loading content, menu, dates, messages, admin logic
src/types        the one content format everything is checked against
src/data         content.json, the saved copy of the website's content
server           publishing, drafts, messages
public/photos    photos
docs             the Google script
```

`src/app/routes.ts` says which address opens which folder.

## How the content stays safe
Pressing **Put on website** checks the content, saves it to the public Google Sheet, then saves the same content to GitHub, which makes Cloudflare rebuild the site.

A visitor's page opens at once from the saved copy. It then looks for something newer:

1. the server on Render, for up to 2.5 seconds
2. the public Google Sheet
3. if neither answers, the saved copy stays

A copy is only used if it is complete, valid and newer. The code is in `src/lib/content.tsx` and `src/lib/snapshot.ts`.

Messages go to Render. If it does not answer, they go to the Google script, which keeps them in the private Sheet. If that fails too, the visitor keeps the text and can open it in an email app.

## The admin is closed online
There is no sign-in yet, so an online server refuses every admin request, and `/admin` opens as a demo that changes nothing. Do not remove that check (`local` in `server/app.ts`) before sign-in is connected.

## Going online
All of this is free and needs no payment card. Use accounts the club owns.

1. **GitHub:** put this project in a repository. Make a fine-grained token for that repository only, with *Contents: read and write*.
2. **Google Sheets:** make two sheets, one public and one private. Share the public one as *Anyone with the link, Viewer*. Never share the private one.
3. **Google Cloud:** make a project, turn on the *Google Sheets API*, make a service account and a JSON key. Share both sheets with the service account's email as *Editor*.
4. **Google script:** follow the notes at the top of `docs/google-script.gs`.
5. **Render:** New > Blueprint, choose the repository, and fill in the values from `.env.example`.
6. **Cloudflare Pages:** connect the repository. Build command `npm run build`, output folder `build/client`. Add the `VITE_` values and `NODE_VERSION` = `24`.
7. **Check it:** stop the Render service and open the site. It must still work, and a test message must arrive in the private sheet.

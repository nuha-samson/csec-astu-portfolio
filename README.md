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
| `npm run build` | Makes the finished website in `frontend/build/client` |
| `npm run preview` | Opens the finished website |
| `npm run typecheck` | Looks for mistakes in the code |

## Where things are

```
frontend/            the website and admin pages (Render static site)
  src/app            pages, one folder for each address
  src/components     the parts pages are made of
  src/lib            loading content, menu, dates, messages, admin logic
  src/data           content.json, the saved copy of the website's content
  public/photos      photos
  scripts            finishing and previewing the build
backend/             publishing, drafts, messages (Render web service)
  src                the server
shared/              used by both: the content format, its checks, the saved copy format
docs                 the Google script
render.yaml          tells Render how to run both halves
```

`frontend/src/app/routes.ts` says which address opens which folder.

## How the content stays safe
Pressing **Put on website** checks the content, saves it to the public Google Sheet, then saves the same content to GitHub, which makes Render rebuild the site.

A visitor's page opens at once from the saved copy. It then looks for something newer:

1. the server on Render, for up to 2.5 seconds
2. the public Google Sheet
3. if neither answers, the saved copy stays

A copy is only used if it is complete, valid and newer. The code is in `frontend/src/lib/content.tsx` and `shared/lib/snapshot.ts`.

Messages go to Render. If it does not answer, they go to the Google script, which keeps them in the private Sheet. If that fails too, the visitor keeps the text and can open it in an email app.

## The admin is closed online
There is no sign-in yet, so an online server refuses every admin request, and the online website is built without `/admin` and `/login`: both show "This page doesn't exist". They open only with `npm run dev`. The switch is `adminRoutes` in `frontend/src/app/routes.ts`. Do not remove that switch or the server's own check (`local` in `backend/src/app.ts`) before sign-in is connected.

## Going online
All of this is free and needs no payment card. Use accounts the club owns.

1. **GitHub:** put this project in a repository. Make a fine-grained token for that repository only, with *Contents: read and write*.
2. **Google Sheets:** make two sheets, one public and one private. Share the public one as *Anyone with the link, Viewer*. Never share the private one.
3. **Google Cloud:** make a project, turn on the *Google Sheets API*, make a service account and a JSON key. Share both sheets with the service account's email as *Editor*.
4. **Google script:** follow the notes at the top of `docs/google-script.gs`.
5. **Render:** New > Blueprint and choose the repository. It creates both the server (`csec-astu-server`) and the website (`csec-astu-site`). Fill in the values from `.env.example`: the `VITE_` ones on the website, the rest on the server.
6. **Connect them:** once both have addresses, check that `VITE_API_URL` is the server's address and `VITE_SITE_URL` and `SITE_ORIGIN` are the website's. After changing a `VITE_` value, deploy the website again.
7. **Check it:** stop the server on Render and open the site. It must still work, and a test message must arrive in the private sheet.

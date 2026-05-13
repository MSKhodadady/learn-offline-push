Welcome!


This app is for learning push notification (using `web-push` package) and fully offline working.

# offline working
This app uses **Service Worker** for providing offline working.
The service worker file is mainly `public/sw.js`, but it must be generated from `public/sw.base.js` to include all next js generated static files and also routes marked to be *pre-cached*.

## note about development
When you run `npm run build`, it automatically does this operation after building next js, using `listStatic.js` file. But for development, you must run it yourself using `npm run build-sw`. After doing that, for the sake of reducing performance overhead in dev, you can manually delete entries from `STATIC_FILES` and `PRECACHE_URLS` in generated `sw.js` file.


# push notif

## generating vapid keys
Run `npm run g-vapid-keys` to generate key pairs. Then copy them to `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` variables in `.env.local` file relatively.


# development bootstrap steps:

step:
1. `npm i`
1. generate vapid keys (as described above)
1. run `cp .env .env.local` and fill `.env.local`
1. run `npm run build-sw`
1. run `npm run dev`

# production bootstrap steps:
1. `npm i`
1. generate vapid keys (as described above)
1. run `cp .env .env.local` and fill `.env.local`
1. run `npm run build`
1. run `npm run start`
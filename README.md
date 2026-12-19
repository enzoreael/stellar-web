# Stellar website

The website for [Stellar](https://github.com/stellar-launcher/stellar), a launcher that brings every PC game you own into one place.

See it live at [stellar-launcher.github.io](https://stellar-launcher.github.io)

![The Stellar website](.github/website.jpg)

It's plain HTML, CSS and JavaScript with no build step.

## Run it

```sh
npm install
npm run dev
```

Or serve the folder with anything else, such as `npx serve`.

## Good to know

- Games in the hero: edit `CAST` in `scripts/site.js`. Each one has three pictures in `assets/heroes`.
- Icons: edit the list in `scripts/icons.mjs`, then run `npm run icons`.
- After changing the CSS or JS, raise its `?v=` number in `index.html`.

## License

The code is under the [GNU GPL v3](LICENSE). Geist is under the [SIL Open Font License](assets/fonts/Geist-OFL.txt), and the Solar icons by 480 Design are under CC BY 4.0.

## Game art

The game images, names and logos on the site belong to their owners, so the GPL doesn't cover them. They're only here to show the games Stellar works with, and Stellar isn't affiliated with any of them.

See something of yours you'd like removed? Open an issue and we'll sort it out.

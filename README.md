# Good Sam My Garage — Portfolio Demonstration

A standalone, fictional product demonstration based on supplied Good Sam My Garage design assets. It does not connect to Good Sam systems, collect personal data, or represent a live customer experience.

## Run locally

```bash
npm install
npm run dev
```

Build the deployable site with `npm run build`. The generated static files are in `dist/` and can be deployed to Vercel with the standard Vite settings: build command `npm run build`, output directory `dist`.

## Demonstrated workflows

- Browse, filter, view, add, edit, and remove fictional vehicles.
- Add vehicles via simulated VIN lookup or manual entry, with validation and loading/error states.
- Review and enroll in simulated protection products.
- Review, add, and remove sample service records.
- Toggle populated and empty sample states, or reset the demonstration, from the discreet Portfolio demo panel.

## Notes

Vehicle data persists in browser local storage for the demonstration. The document includes `noindex, nofollow` metadata. The supplied Figma Make-specific Vite hooks were removed because their `.figma` runtime configuration was not included in the source package; the app now uses a portable Vite configuration.

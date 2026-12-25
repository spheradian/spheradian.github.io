# Spheradian site

The site of the [Spheradian desktop](https://github.com/spheradian/spheradian), published from `docs/` at <https://spheradian.github.io/>. It is plain HTML, CSS and JavaScript, with no build step.

## Change it

- Serve it with `python3 -m http.server --directory docs` and open <http://localhost:8000/>.
- Test it with `node --test tests/site/*.test.mjs`.
- In `docs/progress/data.json`, edit `today` and `releases` by hand when an item is finished. `node scripts/update-progress-data.mjs` renews the saved GitHub data, which the page shows only when the GitHub API does not answer.
- Do not publish release dates.

The browser demo and the design plan are in [spheradian/spheradian](https://github.com/spheradian/spheradian/tree/main/docs).

Licensed under [Apache-2.0](LICENSE).

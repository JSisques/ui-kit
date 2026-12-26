# Development and release

```sh
pnpm install
pnpm check
```

`pnpm check` is what CI runs: types, lint, tests and build. CI repeats it on the lowest version of each Node.js line in `engines`, and on the lowest versions in `peerDependencies`. The job `ci-ok` groups them, so add every new job to its `needs`.

`pnpm install` warns that two ESLint plugins do not declare support for ESLint 10. The shared configuration adapts them.

If CI fails with `Cannot update packageManagerDependencies`, run `pnpm install --lockfile-only --config.pmOnFail=download` and commit the lockfile.

## Add a component

1. Create `src/<component>/` with its test, and export it from `src/index.ts`.
2. Take every color from a variable of `src/theme.css`.
3. Add it to the table of the [README](../../README.md) and to the list of `.github/ISSUE_TEMPLATE/feature_request.yml`.

## Release

It works as in react-kit: release-please keeps a release pull request open, merging it creates the GitHub release, and `publish.yml` ships its tag to npm. Its [guide](https://github.com/JSisques/react-kit/blob/main/docs/operations/release-and-publish.md) has the details.

Before merging it, try in an application the components that the release adds ([ADR-0006](../decisions/0006-the-components-are-tried-before-a-release.md)).

Before the first release, the owner has to do this once:

1. Add the repository secret `RELEASE_PLEASE_TOKEN`. Until then, the workflow `release-please` fails.
2. Configure the npm trusted publisher of `@jsisques/ui-kit` for the repository `JSisques/ui-kit` and the workflow `publish.yml`. If npm only offers it for a package that exists, publish the first version by hand.

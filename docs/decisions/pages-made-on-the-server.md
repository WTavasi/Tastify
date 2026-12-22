# Make pages on the server, without a framework

Tastify is mostly things to read and compare. The server sends finished pages, and small JavaScript modules then add suggestions, live filters and panels. Content appears quickly, search engines and shared links work, and nothing depends on a script loading.

## Considered options

- **A single-page app with React**: suits screens with a lot of changing data, but adds a build step and a large download to pages that rarely change.
- **A template library**: convenient, but a short tagged template function already escapes text and needs no dependency.

## Consequences

Live filters fetch a finished results page and swap its results in, so there is only one version of the results template. The project shows how the browser works directly, which is part of its purpose.

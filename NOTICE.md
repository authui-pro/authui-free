# Third-party notices

## shadcn/ui themes

The themes in `themes/` other than `theme-authui` and `theme-frost` are shadcn/ui's base colors and accents
([shadcn-ui/ui](https://github.com/shadcn-ui/ui), `apps/v4/registry/themes.ts`), used under the
MIT License:

> Copyright (c) 2023 shadcn
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software
> and associated documentation files (the "Software"), to deal in the Software without
> restriction, including without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
> Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or
> substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING
> BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
> DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Not in this repository

The items depend on code that the shadcn CLI installs from elsewhere, under its own license:

- shadcn/ui primitives (`@/components/ui/*`), from the project's own shadcn/ui setup.
- AI Elements (`registryDependencies` with `https://registry.ai-sdk.dev/…`), for the AI blocks.
- npm packages listed per preset in `catalog.json`, and `lucide-react` for icons.

## Trademarks

The Google, GitHub, Apple and Microsoft marks in `provider-icons.tsx` belong to their owners and
are used to label sign-in buttons. The MIT License covers the code, not the marks.

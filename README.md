# AuthUI · free items

Source of every named React preset of the free [AuthUI](https://authui.pro) registry, `@authui`:
99 blocks, 1 page, 161 illustrations and 26 themes, under the
MIT License. Icons are written for [Lucide](https://lucide.dev). Any other setup (`@authui/<item>~…`)
is generated on request by the registry.

The code here is what `shadcn add` installs from `@authui` into a project that uses Lucide (for
another icon library the CLI writes the same icons from that library). It is generated from
AuthUI's templates and updated on every release, so this repository always matches what the
registry serves.

## Install

Use the shadcn CLI, not this repository. Add the registry to your `components.json`:

```json
{
  "registries": {
    "@authui": "https://registry.authui.pro/r/{name}.json"
  }
}
```

Then add an item by name:

```bash
npx shadcn@latest add @authui/sign-in
```

The CLI also installs the shadcn primitives and npm packages an item needs. Docs:
[authui.pro/docs](https://authui.pro/docs).

## What's in here

| Path | What |
| --- | --- |
| `components/authui/…` | Every item in its default preset, as your project has it after `shadcn add` |
| `variants/<item>/<preset>/…` | Files that another preset of the item writes differently |
| `themes/theme-<name>.json` | Theme items (`shadcn add @authui/theme-<name>`) |
| `catalog.json` | Every item and preset: the exact files each installs, dependencies, setups |

`catalog.json` is the only map of which files a preset installs: a preset can leave out files
the default has, so don't overlay `variants/` on the tree.

The code imports shadcn/ui primitives as `@/components/ui/*` and needs `lucide-react` for icons.
AI blocks build on [AI Elements](https://ai-sdk.dev/elements) and need a shadcn/ui project on
Radix.

## License

MIT, see [LICENSE](LICENSE). Every file keeps its notice line. Third-party notices:
[NOTICE.md](NOTICE.md). Pro items are not in this repository.

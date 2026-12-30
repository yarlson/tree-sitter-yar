# tree-sitter-yar

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for the
[Yar](https://github.com/yarlson/yar) language. It gives Neovim highlighting, folding,
and indentation rules, and any other tool that uses Tree-sitter can parse Yar with it.

The grammar covers everything the compiler accepts, and CI checks it against the
compiler's own example programs.

## Neovim

You need Neovim 0.10 or later and a C compiler to build the parser.

With [lazy.nvim](https://github.com/folke/lazy.nvim):

```lua
{
  "yarlson/tree-sitter-yar",
  lazy = false,
  build = "mkdir -p parser && cc -O2 -shared -fPIC -I src -o parser/yar.so src/parser.c src/scanner.c",
  config = function()
    require("yar_treesitter").setup()
  end,
}
```

Without a plugin manager:

```bash
git clone https://github.com/yarlson/tree-sitter-yar.git ~/.local/share/nvim/site/pack/yar/start/tree-sitter-yar
cd ~/.local/share/nvim/site/pack/yar/start/tree-sitter-yar
mkdir -p parser
cc -O2 -shared -fPIC -I src -o parser/yar.so src/parser.c src/scanner.c
```

Then add this to your `init.lua`:

```lua
require("yar_treesitter").setup()
```

Don't skip the `setup()` call: without it, Neovim thinks `.yar` files are YARA rules.

Now open a `.yar` file and you should see colors. Folding is turned on as well, so if
the file opens folded, press `zR` to unfold everything. If there are no colors, run
`:checkhealth vim.treesitter` and check that `yar` is in the list of parsers.

The grammar doesn't do errors, completion, or go to definition. Those come from the
[language server](https://github.com/yarlson/yar/blob/main/docs/cli.md#editors) that's
built into Yar, and the two work well together.

## Other tools

| File | Contents |
| --- | --- |
| `src/parser.c`, `src/scanner.c` | the parser; compile both |
| `queries/yar/highlights.scm` | highlighting |
| `queries/yar/locals.scm` | local names and their uses |
| `queries/yar/tags.scm` | symbols for navigation |
| `queries/yar/folds.scm` | parts that fold |
| `queries/yar/indents.scm` | indentation |

If you want to see the syntax tree of a file, clone this repository and run the
Tree-sitter CLI from it:

```bash
npm ci
npx tree-sitter parse path/to/main.yar
```

## Development

| Command | What it does |
| --- | --- |
| `npm ci` | Install the Tree-sitter CLI. |
| `npm run generate` | Regenerate the parser after you change `grammar.js`. |
| `npm test` | Run the tests in `test/corpus`. |
| `npm run verify` | Run everything CI runs. |

The only files to edit by hand are `grammar.js` and `src/scanner.c`. Everything else in
`src` is generated, but it's still checked in, so commit it along with your change.

`YAR_REVISION` records which compiler commit the grammar matches. The checks read the
example programs from that commit in `../yar`, or in `YAR_REPO` if you set it.

## Related

- [Yar](https://github.com/yarlson/yar), the language
- [yar-jetbrains](https://github.com/yarlson/yar-jetbrains), for JetBrains IDEs

## License

MIT

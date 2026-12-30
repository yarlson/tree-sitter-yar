# tree-sitter-yar

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for the
[Yar](https://github.com/yarlson/yar) language. In Neovim it gives you
highlighting, folding, and indentation rules. Other tools can use it to read Yar
code.

It covers the complete syntax of the compiler, and CI checks it against the
compiler's own example programs.

## Neovim

You need Neovim 0.10 or later and a C compiler.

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

Then add this line to your `init.lua`:

```lua
require("yar_treesitter").setup()
```

Do not leave out `setup()`. Without it, Neovim takes `.yar` files for YARA rules.

Open a `.yar` file to see the colors. Folding is on too. To open all folds, press
`zR`. If there are no colors, run `:checkhealth vim.treesitter` and look for `yar`
in the list of parsers.

For errors, completion, and go to definition, also turn on the
[language server](https://github.com/yarlson/yar/blob/main/docs/cli.md#editors),
which is part of Yar.

## Other tools

| File | Contents |
| --- | --- |
| `src/parser.c`, `src/scanner.c` | the parser; compile both |
| `queries/yar/highlights.scm` | highlighting |
| `queries/yar/locals.scm` | local names and their uses |
| `queries/yar/tags.scm` | symbols for navigation |
| `queries/yar/folds.scm` | parts that fold |
| `queries/yar/indents.scm` | indentation |

With the Tree-sitter CLI, you can print the syntax tree of a file. Run this in a
checkout of this repository:

```bash
npm ci
npx tree-sitter parse path/to/main.yar
```

## Develop

| Command | What it does |
| --- | --- |
| `npm ci` | Install the Tree-sitter CLI. |
| `npm run generate` | Make the parser again after a change to `grammar.js`. |
| `npm test` | Run the tests in `test/corpus`. |
| `npm run verify` | Run every check, as CI does. |

- Edit `grammar.js` and `src/scanner.c`. The other files in `src` are generated.
  Commit them too.
- `YAR_REVISION` names the compiler commit that the grammar follows. The checks
  read its example programs from `../yar`, or from the directory in `YAR_REPO`.

## Related

- [Yar](https://github.com/yarlson/yar), the language
- [yar-jetbrains](https://github.com/yarlson/yar-jetbrains), for JetBrains IDEs

## License

MIT

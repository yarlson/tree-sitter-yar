# tree-sitter-yar

Tree-sitter grammar and Neovim runtime files for the current
[Yar language implementation](https://github.com/yarlson/yar).

The grammar is grounded in the compiler and representative programs:

- [Project context](https://github.com/yarlson/yar/tree/main/docs/context)
- [Language reference](https://github.com/yarlson/yar/blob/main/docs/YAR.md)
- [Compiler lexer](https://github.com/yarlson/yar/blob/main/crates/yar-compiler/src/lexer.rs)
- [Compiler parser](https://github.com/yarlson/yar/blob/main/crates/yar-compiler/src/parser.rs)
- [Representative Yar programs](https://github.com/yarlson/yar/tree/main/testdata)

## Language Coverage

The parser covers the implemented Yar surface:

- packages and imports
- package-level `error Name` and `pub error Name` declarations
- `pub` top-level declarations and struct fields
- structs, interfaces, enums, enum payloads, functions, and methods
- explicit generic structs and functions
- pointers, arrays, slices, maps, channels, function types, `!T`, and `error`
- `:=`, `var`, assignment, and compound assignment
- `move` parameters and receivers, `needs` clauses, `provide` blocks, and `race`
- attributes such as `@derive(json)`, `@status(404, error.NotFound)`, and
  `@get("/path")`
- `test` declarations and `assert`
- string interpolation, hexadecimal literals, and bit operators
- `if`, `else`, all `for` forms, `match`, `case`, `else`, `break`, `continue`,
  `return`, `taskgroup`, and `spawn`
- function literals, keyed struct/enum literals, positional enum construction,
  array/slice/map literals, selectors, calls, type applications, indexing,
  slicing, `?`, and `or |err| { ... }`

## Repository Layout

```text
grammar.js              Tree-sitter grammar source
src/scanner.c           Line-start rules for `(`, `[`, and `*`
src/                    Generated parser artifacts
queries/yar/            Neovim runtime queries
ftdetect/yar.vim        .yar filetype detection
ftplugin/yar.lua        commentstring, treesitter start, and folds
lua/yar_treesitter/     Optional setup helper for Neovim users
test/corpus/            Tree-sitter corpus tests
```

## Development

```bash
npm install
npm run generate
npm test
npm run parse:fixtures
npm run verify
```

`npm run parse:fixtures` parses the Yar compiler's current test fixtures from
the exact compiler revision declared in `YAR_REVISION`. It fails when any
fixture contains an `ERROR` or `MISSING` node and is the main drift check for
language-surface coverage. Set `YAR_REPO` when the sibling compiler checkout is
not available at `../yar`.

`npm run verify` also checks generated parser freshness and compiles every
runtime query against the declared revision's recursive syntax-surface fixture.

## Neovim

This repository can be used as a Neovim plugin because it ships runtimepath
files under `queries/yar`, `ftdetect`, `ftplugin`, and `lua`.

With `lazy.nvim`:

```lua
{
  "yarlson/tree-sitter-yar",
  build = "npm install && npm run generate",
  config = function()
    require("yar_treesitter").setup()
  end,
}
```

The setup helper registers `.yar` as the `yar` filetype and, when the legacy
`nvim-treesitter.parsers` API is available, registers this local checkout as
the parser source. The plugin also works without that helper when the parser is
installed by another manager; Neovim will still find the queries from
`queries/yar` on `runtimepath`.

For manual parser registration with current `nvim-treesitter`:

```lua
vim.api.nvim_create_autocmd("User", {
  pattern = "TSUpdate",
  callback = function()
    require("nvim-treesitter.parsers").yar = {
      install_info = {
        path = "/path/to/tree-sitter-yar",
        files = { "src/parser.c", "src/scanner.c" },
        generate = false,
        queries = "queries/yar",
      },
      filetype = "yar",
    }
  end,
})
```

The `ftplugin` starts `vim.treesitter` for Yar buffers when a parser is
available, sets `commentstring` to `// %s`, and enables Tree-sitter folds.

## Query Files

- `queries/yar/highlights.scm` for syntax highlighting
- `queries/yar/locals.scm` for local definitions and references
- `queries/yar/tags.scm` for symbol navigation
- `queries/yar/folds.scm` for fold regions
- `queries/yar/indents.scm` for indentation engines that consume Tree-sitter
  indent queries

## Compatibility

- YAR language revision: see `YAR_REVISION`
- Tree-sitter CLI: `0.26.x`
- Neovim: `0.10+` for core Tree-sitter APIs; newer `nvim-treesitter` releases
  use a distributed parser/query model, so keeping queries in `queries/yar`
  matters.

## License

MIT

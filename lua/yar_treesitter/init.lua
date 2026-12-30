local M = {}

local function repo_root()
  local source = debug.getinfo(1, "S").source
  if source:sub(1, 1) == "@" then
    source = source:sub(2)
  end
  return vim.fs.dirname(vim.fs.dirname(vim.fs.dirname(source)))
end

local function default_install_info()
  return {
    path = repo_root(),
    files = { "src/parser.c", "src/scanner.c" },
    generate = false,
    queries = "queries/yar",
  }
end

local function register_filetype()
  if vim.filetype and vim.filetype.add then
    vim.filetype.add({
      extension = {
        yar = "yar",
      },
    })
  end
end

local function register_nvim_treesitter_parser(opts)
  local ok, parsers = pcall(require, "nvim-treesitter.parsers")
  if not ok then
    return
  end

  local configs = parsers.get_parser_configs and parsers.get_parser_configs() or parsers
  if configs.yar then
    return
  end

  local install_info = vim.tbl_deep_extend(
    "force",
    default_install_info(),
    opts.install_info or {}
  )

  configs.yar = {
    install_info = install_info,
    filetype = "yar",
  }
end

function M.setup(opts)
  opts = opts or {}
  register_filetype()

  if opts.register_nvim_treesitter ~= false then
    register_nvim_treesitter_parser(opts)
  end
end

return M

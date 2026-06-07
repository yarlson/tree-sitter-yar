vim.bo.commentstring = "// %s"

if not pcall(vim.treesitter.start, 0, "yar") then
  return
end

vim.opt_local.foldexpr = "v:lua.vim.treesitter.foldexpr()"
vim.opt_local.foldmethod = "expr"

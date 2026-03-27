(comment) @comment

(package_clause
  "package" @keyword
  name: (identifier) @namespace)

(struct_declaration
  "struct" @keyword
  name: (type_identifier) @type)

(function_declaration
  "fn" @keyword
  name: (identifier) @function)

(var_declaration
  "var" @keyword)

(if_statement
  "if" @keyword)

(if_statement
  "else" @keyword)

(for_statement
  "for" @keyword)

(break_statement) @keyword
(continue_statement) @keyword
(return_statement) @keyword

(handle_expression
  "or" @keyword)

(parameter_declaration
  name: (identifier) @variable.parameter)

(field_declaration
  name: (identifier) @property)

(field_initializer
  name: (identifier) @property)

(selector_expression
  field: (identifier) @property)

(field_access_target
  field: (identifier) @property)

(error_literal
  "error" @type.builtin
  name: (identifier) @constant)

(error_type) @type.builtin

(call_expression
  function: (identifier) @function.call)

(boolean_literal) @constant.builtin
(integer_literal) @number
(string_literal) @string

((type_identifier) @type.builtin
  (#match? @type.builtin "^(bool|i32|i64|str|void|noreturn)$"))

((type_identifier) @type
  (#not-match? @type "^(bool|i32|i64|str|void|noreturn)$"))

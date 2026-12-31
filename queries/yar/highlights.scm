; Declarations

(package_clause
  "package" @keyword
  name: (identifier) @namespace)

(import_declaration
  "import" @keyword
  path: (string_literal) @string.special.path)

(visibility_modifier) @keyword.modifier

(struct_declaration
  "struct" @keyword
  name: (type_identifier) @type)

(interface_declaration
  "interface" @keyword
  name: (type_identifier) @type)

(enum_declaration
  "enum" @keyword
  name: (type_identifier) @type)

(error_declaration
  "error" @keyword
  name: (identifier) @constant)

(enum_case_declaration
  name: (type_identifier) @type)

(function_declaration
  "fn" @keyword.function
  name: (identifier) @function)

(test_declaration
  "test" @keyword)

(needs_clause
  "needs" @keyword)

(attribute
  "@" @attribute
  name: (identifier) @attribute)

(attribute_arguments
  (identifier) @constant)

(qualified_error
  package: (identifier) @namespace
  name: (identifier) @constant)

"move" @keyword.modifier

(receiver
  name: (identifier) @variable.parameter)

(interface_method_declaration
  name: (identifier) @function.method)

(parameter_declaration
  name: (identifier) @variable.parameter)

(type_parameter_list
  name: (type_identifier) @type.parameter)

(field_declaration
  name: (identifier) @property)

(enum_payload_field_declaration
  name: (identifier) @property)

; Statements and control flow

(if_statement
  "if" @keyword)

(if_statement
  "else" @keyword)

(for_statement
  "for" @keyword)

(match_statement
  "match" @keyword)

(match_arm
  "case" @keyword)

(else_arm
  "else" @keyword)

(return_statement
  "return" @keyword)
(break_statement) @keyword
(continue_statement) @keyword

(provide_statement
  "provide" @keyword)

(assert_statement
  "assert" @keyword)

(race_expression
  "race" @keyword.coroutine)

(handle_expression
  "or" @keyword)

(taskgroup_expression
  "taskgroup" @keyword.coroutine)

(spawn_expression
  "spawn" @keyword.coroutine)

; Types

[
  "map"
  "chan"
] @type.builtin

(function_type
  "fn" @keyword.function)

(function_literal
  "fn" @keyword.function)

(error_type) @type.builtin

((qualified_identifier
  (identifier) @type.builtin)
 (#match? @type.builtin "^(bool|i32|i64|str|void|noreturn|task)$"))

((qualified_identifier
  (identifier) @type)
 (#not-match? @type "^(bool|i32|i64|str|void|noreturn|error|task)$"))

; Calls and member access

((call_expression
  function: (postfix_expression
    (primary_expression
      (identifier) @function.builtin)))
 (#match? @function.builtin "^(print|panic|len|append|has|delete|keys|to_str|sb_new|sb_write|sb_string|chan_send|chan_recv|chan_close)$")
 (#set! priority 105))

(call_expression
  function: (postfix_expression
    (primary_expression
      (identifier) @function.call)))

(call_expression
  function: (postfix_expression
    (selector_expression
      field: (identifier) @function.method.call)))

(selector_expression
  field: (identifier) @property)

((selector_expression
  field: (identifier) @type)
  (#match? @type "^[A-Z]"))

(type_application_expression
  function: (postfix_expression
    (primary_expression
      (identifier) @function.call)))

((type_application_expression
  function: (postfix_expression
    (primary_expression
      (identifier) @function.builtin)))
 (#match? @function.builtin "^chan_new$")
 (#set! priority 105))

(type_application_expression
  function: (postfix_expression
    (selector_expression
      field: (identifier) @function.method.call)))

; Literals

(boolean_literal) @boolean
(nil_literal) @constant.builtin
(integer_literal) @number
(char_literal) @character
(string_literal) @string
(escape_sequence) @string.escape
(interpolation
  "${" @punctuation.special
  "}" @punctuation.special)
(comment) @comment

(error_literal
  "error" @type.builtin
  name: (identifier) @constant)

; Literals and patterns

(struct_literal
  type: (literal_type
    name: (qualified_identifier) @type))

(field_initializer
  name: (identifier) @property)

(map_literal_pair
  key: (_) @property)

(match_arm
  case: (qualified_identifier) @type)

(payload_binding
  name: (identifier) @variable)

; Operators and punctuation

[
  ":="
  "="
  "+="
  "-="
  "*="
  "/="
  "%="
  "&="
  "|="
  "^="
  "<<="
  ">>="
  ">>>="
  "=="
  "!="
  "<"
  "<="
  ">"
  ">="
  "&&"
  "||"
  "+"
  "-"
  "*"
  "/"
  "%"
  "!"
  "&"
  "^"
  "<<"
  ">>"
  ">>>"
  "?"
] @operator

[
  "."
  ","
  ":"
  ";"
] @punctuation.delimiter

[
  "("
  ")"
  "{"
  "}"
  "["
  "]"
  "|"
] @punctuation.bracket

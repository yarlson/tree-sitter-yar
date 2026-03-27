(function_declaration
  body: (block) @local.scope)

(block) @local.scope

(parameter_declaration
  name: (identifier) @local.definition)

(short_var_declaration
  name: (identifier) @local.definition)

(var_declaration
  name: (identifier) @local.definition)

(handle_expression
  error: (identifier) @local.definition
  handler: (block) @local.scope)

(package_clause
  name: (identifier) @ignore)

(function_declaration
  name: (identifier) @ignore)

(struct_declaration
  name: (type_identifier) @ignore)

(field_declaration
  name: (identifier) @ignore)

(field_initializer
  name: (identifier) @ignore)

(call_expression
  function: (identifier) @ignore)

(selector_expression
  field: (identifier) @ignore)

(field_access_target
  field: (identifier) @ignore)

(identifier) @local.reference

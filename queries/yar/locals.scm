(source_file) @local.scope
(block) @local.scope
(function_literal body: (block) @local.scope)
(taskgroup_expression body: (block) @local.scope)
(race_expression body: (block) @local.scope)
(test_declaration) @local.scope

(parameter_declaration
  name: (identifier) @local.definition)

(receiver
  name: (identifier) @local.definition)

(short_var_declaration
  name: (identifier) @local.definition)

(var_declaration
  name: (identifier) @local.definition)

(handle_expression
  error: (identifier) @local.definition
  handler: (block) @local.scope)

(payload_binding
  name: (identifier) @local.definition)

(package_clause
  name: (identifier) @ignore)

(import_declaration
  path: (string_literal) @ignore)

(function_declaration
  name: (identifier) @ignore)

(interface_method_declaration
  name: (identifier) @ignore)

(struct_declaration
  name: (type_identifier) @ignore)

(interface_declaration
  name: (type_identifier) @ignore)

(enum_declaration
  name: (type_identifier) @ignore)

(error_declaration
  name: (identifier) @ignore)

(enum_case_declaration
  name: (type_identifier) @ignore)

(type_parameter_list
  name: (type_identifier) @ignore)

(field_declaration
  name: (identifier) @ignore)

(enum_payload_field_declaration
  name: (identifier) @ignore)

(field_initializer
  name: (identifier) @ignore)

(attribute
  name: (identifier) @ignore)

(attribute_arguments
  (identifier) @ignore)

(qualified_error
  (identifier) @ignore)

(error_literal
  name: (identifier) @ignore)

(selector_expression
  field: (identifier) @ignore)

(call_expression
  function: (postfix_expression
    (primary_expression
      (identifier) @ignore)))

(identifier) @local.reference

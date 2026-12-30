(struct_declaration
  name: (type_identifier) @name) @definition.class

(interface_declaration
  name: (type_identifier) @name) @definition.interface

(enum_declaration
  name: (type_identifier) @name) @definition.enum

(enum_case_declaration
  name: (type_identifier) @name) @definition.constant

(error_declaration
  name: (identifier) @name) @definition.constant

(function_declaration
  name: (identifier) @name) @definition.function

(test_declaration
  name: (string_literal) @name) @definition.function

(interface_method_declaration
  name: (identifier) @name) @definition.method

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  HANDLE: 1,
  EQUALITY: 2,
  COMPARISON: 3,
  ADDITIVE: 4,
  MULTIPLICATIVE: 5,
  UNARY: 6,
  POSTFIX: 7,
};

module.exports = grammar({
  name: "yar",

  word: $ => $.identifier,

  extras: $ => [
    /\s/,
    $.comment,
  ],

  supertypes: $ => [
    $.declaration,
    $.statement,
    $.expression,
    $.type,
  ],

  conflicts: $ => [
    [$.assignment_target, $.primary_expression],
    [$.primary_expression, $.struct_literal],
  ],

  rules: {
    source_file: $ => seq(
      $.package_clause,
      repeat($.declaration),
    ),

    package_clause: $ => seq(
      "package",
      field("name", $.identifier),
    ),

    declaration: $ => choice(
      $.struct_declaration,
      $.function_declaration,
    ),

    struct_declaration: $ => seq(
      "struct",
      field("name", type_identifier($)),
      field("body", $.struct_body),
    ),

    struct_body: $ => seq(
      "{",
      repeat($.field_declaration),
      "}",
    ),

    field_declaration: $ => seq(
      field("name", $.identifier),
      field("type", $.type),
    ),

    function_declaration: $ => seq(
      "fn",
      field("name", $.identifier),
      field("parameters", $.parameter_list),
      field("result", $.result_type),
      field("body", $.block),
    ),

    parameter_list: $ => seq(
      "(",
      optional(comma_sep1($.parameter_declaration)),
      ")",
    ),

    parameter_declaration: $ => seq(
      field("name", $.identifier),
      field("type", $.type),
    ),

    result_type: $ => seq(
      optional("!"),
      field("type", $.type),
    ),

    type: $ => choice(
      $.array_type,
      $.error_type,
      type_identifier($),
    ),

    error_type: _ => "error",

    array_type: $ => seq(
      "[",
      field("length", $.integer_literal),
      "]",
      field("element", $.type),
    ),

    statement: $ => choice(
      $.short_var_declaration,
      $.var_declaration,
      $.assignment_statement,
      $.if_statement,
      $.for_statement,
      $.break_statement,
      $.continue_statement,
      $.return_statement,
      $.block,
      $.expression_statement,
    ),

    block: $ => seq(
      "{",
      repeat($.statement),
      "}",
    ),

    short_var_declaration: $ => seq(
      field("name", $.identifier),
      ":=",
      field("value", $.expression),
    ),

    var_declaration: $ => seq(
      "var",
      field("name", $.identifier),
      field("type", $.type),
      optional(seq(
        "=",
        field("value", $.expression),
      )),
    ),

    assignment_statement: $ => seq(
      field("left", $.assignment_target),
      "=",
      field("right", $.expression),
    ),

    assignment_target: $ => choice(
      $.identifier,
      $.field_access_target,
      $.index_target,
    ),

    field_access_target: $ => prec.left(PREC.POSTFIX, seq(
      field("operand", $.assignment_target),
      ".",
      field("field", $.identifier),
    )),

    index_target: $ => prec.left(PREC.POSTFIX, seq(
      field("operand", $.assignment_target),
      "[",
      field("index", $.expression),
      "]",
    )),

    if_statement: $ => seq(
      "if",
      field("condition", $.expression),
      field("consequence", $.block),
      optional(seq(
        "else",
        field("alternative", choice(
          $.if_statement,
          $.block,
        )),
      )),
    ),

    for_statement: $ => seq(
      "for",
      choice(
        seq(
          field("condition", $.expression),
          field("body", $.block),
        ),
        seq(
          field("initializer", $.for_initializer),
          ";",
          field("condition", $.expression),
          ";",
          field("update", $.for_update),
          field("body", $.block),
        ),
      ),
    ),

    for_initializer: $ => choice(
      $.short_var_declaration,
      $.var_declaration,
      $.assignment_statement,
    ),

    for_update: $ => choice(
      $.assignment_statement,
      $.expression_statement,
    ),

    break_statement: _ => "break",

    continue_statement: _ => "continue",

    return_statement: $ => prec.right(seq(
      "return",
      optional(field("value", $.expression)),
    )),

    expression_statement: $ => field("expression", $.expression),

    expression: $ => $.handle_expression,

    handle_expression: $ => choice(
      prec.right(PREC.HANDLE, seq(
        field("value", $.equality_expression),
        "or",
        "|",
        field("error", $.identifier),
        "|",
        field("handler", $.block),
      )),
      $.equality_expression,
    ),

    equality_expression: $ => choice(
      $.comparison_expression,
      prec.left(PREC.EQUALITY, seq(
        field("left", $.equality_expression),
        field("operator", choice("==", "!=")),
        field("right", $.comparison_expression),
      )),
    ),

    comparison_expression: $ => choice(
      $.additive_expression,
      prec.left(PREC.COMPARISON, seq(
        field("left", $.comparison_expression),
        field("operator", choice("<", "<=", ">", ">=")),
        field("right", $.additive_expression),
      )),
    ),

    additive_expression: $ => choice(
      $.multiplicative_expression,
      prec.left(PREC.ADDITIVE, seq(
        field("left", $.additive_expression),
        field("operator", choice("+", "-")),
        field("right", $.multiplicative_expression),
      )),
    ),

    multiplicative_expression: $ => choice(
      $.unary_expression,
      prec.left(PREC.MULTIPLICATIVE, seq(
        field("left", $.multiplicative_expression),
        field("operator", choice("*", "/", "%")),
        field("right", $.unary_expression),
      )),
    ),

    unary_expression: $ => choice(
      prec.left(PREC.UNARY, seq(
        field("operator", choice("!", "-")),
        field("operand", $.unary_expression),
      )),
      $.postfix_expression,
    ),

    postfix_expression: $ => choice(
      $.primary_expression,
      $.call_expression,
      $.selector_expression,
      $.index_expression,
      $.propagate_expression,
    ),

    call_expression: $ => prec.left(PREC.POSTFIX, seq(
      field("function", $.identifier),
      field("arguments", $.argument_list),
    )),

    argument_list: $ => seq(
      "(",
      optional(comma_sep1($.expression)),
      ")",
    ),

    selector_expression: $ => prec.left(PREC.POSTFIX, seq(
      field("operand", $.postfix_expression),
      ".",
      field("field", $.identifier),
    )),

    index_expression: $ => prec.left(PREC.POSTFIX, seq(
      field("operand", $.postfix_expression),
      "[",
      field("index", $.expression),
      "]",
    )),

    propagate_expression: $ => prec.left(PREC.POSTFIX, seq(
      field("operand", $.postfix_expression),
      "?",
    )),

    primary_expression: $ => choice(
      $.identifier,
      $.integer_literal,
      $.string_literal,
      $.boolean_literal,
      $.error_literal,
      $.grouped_expression,
      $.struct_literal,
      $.array_literal,
    ),

    grouped_expression: $ => seq(
      "(",
      $.expression,
      ")",
    ),

    struct_literal: $ => seq(
      field("type", type_identifier($)),
      field("body", $.struct_literal_body),
    ),

    struct_literal_body: $ => seq(
      "{",
      optional(comma_sep1($.field_initializer)),
      optional(","),
      "}",
    ),

    field_initializer: $ => seq(
      field("name", $.identifier),
      ":",
      field("value", $.expression),
    ),

    array_literal: $ => prec(PREC.POSTFIX, seq(
      field("type", $.array_type),
      field("body", $.array_literal_body),
    )),

    array_literal_body: $ => seq(
      "{",
      optional(comma_sep1($.expression)),
      optional(","),
      "}",
    ),

    error_literal: $ => seq(
      "error",
      ".",
      field("name", $.identifier),
    ),

    boolean_literal: _ => choice(
      "true",
      "false",
    ),

    integer_literal: _ => /[0-9]+/,

    string_literal: _ => token(seq(
      '"',
      repeat(choice(
        /[^"\\\n]+/,
        /\\[nt"\\]/,
      )),
      '"',
    )),

    identifier: _ => /[_\p{L}][_\p{L}\p{N}]*/u,

    comment: _ => token(seq(
      "//",
      /[^\n]*/,
    )),
  },
});

function comma_sep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}

function type_identifier($) {
  return alias($.identifier, $.type_identifier);
}

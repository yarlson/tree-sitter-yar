/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  HANDLE: 1,
  LOGICAL_OR: 2,
  LOGICAL_AND: 3,
  EQUALITY: 4,
  COMPARISON: 5,
  ADDITIVE: 6,
  MULTIPLICATIVE: 7,
  UNARY: 8,
  POSTFIX: 9,
  CALL: 10,
};

module.exports = grammar({
  name: "yar",

  word: $ => $.identifier,

  externals: $ => [
    // Before a `(` or `[`, and before a `*`, on the line where the expression
    // ends. On a new line these start a statement.
    $._same_line,
    $._same_line_star,
    // Before the result type of `race`, which is otherwise a name.
    $._race_result,
  ],

  extras: $ => [
    /\s/,
    $.comment,
  ],

  supertypes: $ => [
    $.declaration,
    $.statement,
    $.expression,
    $.type,
    $.literal,
  ],

  conflicts: $ => [
    [$.named_type],
    [$.primary_expression, $.qualified_identifier],
    [$.parameter_list, $.function_type],
    [$.parameter_declaration, $.qualified_identifier],
  ],

  rules: {
    source_file: $ => seq(
      $.package_clause,
      repeat($.import_declaration),
      repeat($.declaration),
    ),

    package_clause: $ => seq(
      "package",
      field("name", $.identifier),
    ),

    import_declaration: $ => seq(
      "import",
      field("path", $.string_literal),
    ),

    declaration: $ => choice(
      $.struct_declaration,
      $.interface_declaration,
      $.enum_declaration,
      $.error_declaration,
      $.function_declaration,
      $.test_declaration,
    ),

    attribute: $ => seq(
      "@",
      field("name", $.identifier),
      field("arguments", $.attribute_arguments),
    ),

    attribute_arguments: $ => seq(
      "(",
      commaSep1(choice(
        $.identifier,
        $.integer_literal,
        $.string_literal,
        $.error_literal,
        $.qualified_error,
      )),
      ")",
    ),

    qualified_error: $ => seq(
      field("package", $.identifier),
      ".",
      field("name", $.identifier),
    ),

    visibility_modifier: _ => "pub",

    struct_declaration: $ => seq(
      repeat($.attribute),
      optional(field("visibility", $.visibility_modifier)),
      "struct",
      field("name", typeIdent($)),
      optional(field("type_parameters", $.type_parameter_list)),
      field("body", $.struct_body),
    ),

    struct_body: $ => seq(
      "{",
      repeat($.field_declaration),
      "}",
    ),

    field_declaration: $ => seq(
      optional(field("visibility", $.visibility_modifier)),
      field("name", $.identifier),
      field("type", $.type),
    ),

    enum_payload_field_declaration: $ => seq(
      field("name", $.identifier),
      field("type", $.type),
    ),

    interface_declaration: $ => seq(
      repeat($.attribute),
      optional(field("visibility", $.visibility_modifier)),
      "interface",
      field("name", typeIdent($)),
      field("body", $.interface_body),
    ),

    interface_body: $ => seq(
      "{",
      repeat($.interface_method_declaration),
      "}",
    ),

    interface_method_declaration: $ => seq(
      repeat($.attribute),
      field("name", $.identifier),
      field("parameters", $.parameter_list),
      field("result", $.result_type),
    ),

    enum_declaration: $ => seq(
      optional(field("visibility", $.visibility_modifier)),
      "enum",
      field("name", typeIdent($)),
      field("body", $.enum_body),
    ),

    enum_body: $ => seq(
      "{",
      repeat($.enum_case_declaration),
      "}",
    ),

    enum_case_declaration: $ => seq(
      field("name", typeIdent($)),
      optional(field("payload", $.enum_payload)),
    ),

    enum_payload: $ => seq(
      "{",
      repeat($.enum_payload_field_declaration),
      "}",
    ),

    error_declaration: $ => seq(
      optional(field("visibility", $.visibility_modifier)),
      "error",
      field("name", $.identifier),
    ),

    function_declaration: $ => seq(
      optional(field("visibility", $.visibility_modifier)),
      "fn",
      optional(field("receiver", $.receiver)),
      field("name", $.identifier),
      optional(field("type_parameters", $.type_parameter_list)),
      field("parameters", $.parameter_list),
      field("result", $.result_type),
      optional(field("needs", $.needs_clause)),
      field("body", $.block),
    ),

    needs_clause: $ => seq(
      "needs",
      "{",
      optional(commaSep1($.type)),
      optional(","),
      "}",
    ),

    test_declaration: $ => seq(
      "test",
      field("name", $.string_literal),
      optional(field("parameters", $.parameter_list)),
      optional(field("needs", $.needs_clause)),
      field("body", $.block),
    ),

    receiver: $ => seq(
      "(",
      optional(field("move", "move")),
      field("name", $.identifier),
      field("type", $.type),
      ")",
    ),

    type_parameter_list: $ => seq(
      "[",
      commaSep1(field("name", typeIdent($))),
      optional(","),
      "]",
    ),

    parameter_list: $ => seq(
      "(",
      optional(commaSep1($.parameter_declaration)),
      optional(","),
      ")",
    ),

    parameter_declaration: $ => choice(
      seq(
        optional(field("move", "move")),
        field("name", $.identifier),
        field("type", $.type),
      ),
      // `move i32` is a parameter with the name `move`.
      seq(
        field("name", alias("move", $.identifier)),
        field("type", $.type),
      ),
    ),

    result_type: $ => seq(
      optional(field("errorable", "!")),
      field("type", $._plain_type),
    ),

    type: $ => choice(
      $.errorable_type,
      $._plain_type,
    ),

    _plain_type: $ => choice(
      $.pointer_type,
      $.slice_type,
      $.array_type,
      $.map_type,
      $.channel_type,
      $.function_type,
      $.error_type,
      $.named_type,
    ),

    errorable_type: $ => seq(
      "!",
      field("type", $.type),
    ),

    pointer_type: $ => seq(
      "*",
      field("type", $.type),
    ),

    slice_type: $ => seq(
      "[",
      "]",
      field("element", $.type),
    ),

    array_type: $ => seq(
      "[",
      field("length", $.integer_literal),
      "]",
      field("element", $.type),
    ),

    map_type: $ => seq(
      "map",
      "[",
      field("key", $.type),
      "]",
      field("value", $.type),
    ),

    channel_type: $ => seq(
      "chan",
      "[",
      field("element", $.type),
      "]",
    ),

    function_type: $ => seq(
      "fn",
      "(",
      optional(commaSep1($.type)),
      optional(","),
      ")",
      field("result", $.result_type),
    ),

    error_type: _ => "error",

    named_type: $ => prec(PREC.POSTFIX, seq(
      field("name", $.qualified_identifier),
      optional(field("type_arguments", $.type_arguments)),
    )),

    type_arguments: $ => seq(
      "[",
      commaSep1($.type),
      optional(","),
      "]",
    ),

    statement: $ => choice(
      $.short_var_declaration,
      $.var_declaration,
      $.assignment_statement,
      $.if_statement,
      $.for_statement,
      $.match_statement,
      $.break_statement,
      $.continue_statement,
      $.return_statement,
      $.provide_statement,
      $.assert_statement,
      $.block,
      $.expression_statement,
    ),

    block: $ => seq(
      "{",
      repeat($.statement),
      "}",
    ),

    provide_statement: $ => prec(1, seq(
      "provide",
      "{",
      optional(commaSep1($.provided_service)),
      optional(","),
      "}",
      field("body", $.block),
    )),

    provided_service: $ => seq(
      field("type", $.type),
      "=",
      field("value", $.expression),
    ),

    assert_statement: $ => seq(
      "assert",
      field("condition", $.expression),
    ),

    short_var_declaration: $ => seq(
      field("name", choice(
        $.identifier,
        alias(choice("race", "provide", "assert"), $.identifier),
      )),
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
      field("left", $.expression),
      field("operator", choice(
        "=", "+=", "-=", "*=", "/=", "%=",
        "&=", "|=", "^=", "<<=", ">>=", ">>>=",
      )),
      field("right", $.expression),
    ),

    if_statement: $ => seq(
      "if",
      field("condition", $.expression),
      field("consequence", $.block),
      optional(seq(
        "else",
        field("alternative", choice($.if_statement, $.block)),
      )),
    ),

    for_statement: $ => seq(
      "for",
      choice(
        field("body", $.block),
        seq(
          field("condition", $.expression),
          field("body", $.block),
        ),
        seq(
          field("initializer", $.for_clause_statement),
          ";",
          field("condition", $.expression),
          ";",
          field("update", $.for_clause_statement),
          field("body", $.block),
        ),
      ),
    ),

    for_clause_statement: $ => choice(
      $.short_var_declaration,
      $.var_declaration,
      $.assignment_statement,
      $.expression_statement,
    ),

    match_statement: $ => seq(
      "match",
      field("value", $.expression),
      "{",
      repeat($.match_arm),
      optional($.else_arm),
      "}",
    ),

    match_arm: $ => seq(
      "case",
      field("case", $.qualified_identifier),
      optional(field("binding", $.payload_binding)),
      field("body", $.block),
    ),

    payload_binding: $ => seq(
      "(",
      field("name", $.identifier),
      ")",
    ),

    else_arm: $ => seq(
      "else",
      field("body", $.block),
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
        field("value", $.logical_or_expression),
        "or",
        "|",
        field("error", $.identifier),
        "|",
        field("handler", $.block),
      )),
      $.logical_or_expression,
    ),

    logical_or_expression: $ => choice(
      $.logical_and_expression,
      prec.left(PREC.LOGICAL_OR, seq(
        field("left", $.logical_or_expression),
        field("operator", "||"),
        field("right", $.logical_and_expression),
      )),
    ),

    logical_and_expression: $ => choice(
      $.equality_expression,
      prec.left(PREC.LOGICAL_AND, seq(
        field("left", $.logical_and_expression),
        field("operator", "&&"),
        field("right", $.equality_expression),
      )),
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
        field("operator", choice("+", "-", "|", "^")),
        field("right", $.multiplicative_expression),
      )),
    ),

    multiplicative_expression: $ => choice(
      $.unary_expression,
      prec.left(PREC.MULTIPLICATIVE, seq(
        field("left", $.multiplicative_expression),
        choice(
          seq($._same_line_star, field("operator", "*")),
          field("operator", choice("/", "%", "&", "<<", ">>", ">>>")),
        ),
        field("right", $.unary_expression),
      )),
    ),

    unary_expression: $ => choice(
      prec.left(PREC.UNARY, seq(
        field("operator", choice("!", "-", "*", "&")),
        field("operand", $.unary_expression),
      )),
      $.postfix_expression,
    ),

    postfix_expression: $ => choice(
      $.primary_expression,
      $.call_expression,
      $.selector_expression,
      $.type_application_expression,
      $.index_expression,
      $.slice_expression,
      $.propagate_expression,
    ),

    call_expression: $ => prec.left(PREC.CALL, seq(
      field("function", $.postfix_expression),
      $._same_line,
      field("arguments", $.argument_list),
    )),

    argument_list: $ => seq(
      "(",
      optional(commaSep1($.expression)),
      optional(","),
      ")",
    ),

    selector_expression: $ => prec.left(PREC.POSTFIX, seq(
      field("operand", $.postfix_expression),
      ".",
      field("field", $.identifier),
    )),

    type_application_expression: $ => prec.dynamic(1, prec.left(PREC.POSTFIX, seq(
      field("function", $.postfix_expression),
      $._same_line,
      field("type_arguments", $.type_arguments),
    ))),

    index_expression: $ => prec.dynamic(-1, prec.left(PREC.POSTFIX, seq(
      field("operand", $.postfix_expression),
      $._same_line,
      "[",
      field("index", $.expression),
      "]",
    ))),

    slice_expression: $ => prec.left(PREC.POSTFIX, seq(
      field("operand", $.postfix_expression),
      $._same_line,
      "[",
      optional(field("start", $.expression)),
      ":",
      optional(field("end", $.expression)),
      "]",
    )),

    propagate_expression: $ => prec.left(PREC.POSTFIX, seq(
      field("operand", $.postfix_expression),
      "?",
    )),

    primary_expression: $ => choice(
      $.identifier,
      alias(choice("race", "provide"), $.identifier),
      $.literal,
      $.grouped_expression,
      $.struct_literal,
      $.sequence_literal,
      $.map_literal,
      $.function_literal,
      $.taskgroup_expression,
      $.race_expression,
      $.spawn_expression,
    ),

    grouped_expression: $ => seq(
      "(",
      field("value", $.expression),
      ")",
    ),

    struct_literal: $ => seq(
      field("type", $.literal_type),
      "{",
      optional(commaSep1($.field_initializer)),
      optional(","),
      "}",
    ),

    literal_type: $ => seq(
      field("name", $.qualified_identifier),
      optional(seq($._same_line, field("type_arguments", $.type_arguments))),
    ),

    field_initializer: $ => seq(
      field("name", $.identifier),
      ":",
      field("value", $.expression),
    ),

    sequence_literal: $ => seq(
      field("type", choice($.array_type, $.slice_type)),
      "{",
      optional(commaSep1($.expression)),
      optional(","),
      "}",
    ),

    map_literal: $ => seq(
      field("type", $.map_type),
      "{",
      optional(commaSep1($.map_literal_pair)),
      optional(","),
      "}",
    ),

    map_literal_pair: $ => seq(
      field("key", $.expression),
      ":",
      field("value", $.expression),
    ),

    function_literal: $ => seq(
      "fn",
      field("parameters", $.parameter_list),
      field("result", $.result_type),
      field("body", $.block),
    ),

    taskgroup_expression: $ => seq(
      "taskgroup",
      field("result", $.type),
      field("body", $.block),
    ),

    spawn_expression: $ => prec.right(seq(
      "spawn",
      field("call", $.expression),
    )),

    race_expression: $ => seq(
      "race",
      $._race_result,
      field("result", $.type),
      field("body", $.block),
    ),

    literal: $ => choice(
      $.integer_literal,
      $.char_literal,
      $.string_literal,
      $.boolean_literal,
      $.nil_literal,
      $.error_literal,
    ),

    error_literal: $ => seq(
      "error",
      ".",
      field("name", $.identifier),
    ),

    boolean_literal: _ => choice("true", "false"),

    nil_literal: _ => "nil",

    integer_literal: _ => /0x[0-9a-fA-F]+|[0-9]+/,

    char_literal: _ => token(seq(
      "'",
      choice(
        /[^'\\\n]/,
        /\\[ntr0'\\]/,
      ),
      "'",
    )),

    string_literal: $ => seq(
      '"',
      repeat(choice(
        $.string_content,
        $.escape_sequence,
        $.interpolation,
      )),
      token.immediate('"'),
    ),

    string_content: _ => token.immediate(prec(1, /([^"\\\n$]|\$[^"\\\n{$])+|\$/)),

    escape_sequence: _ => token.immediate(/\\[ntr0"\\$]/),

    interpolation: $ => seq(
      token.immediate(prec(2, "${")),
      field("value", $.expression),
      "}",
    ),

    qualified_identifier: $ => seq(
      $.identifier,
      repeat(seq(".", $.identifier)),
    ),

    identifier: _ => /[_\p{L}][_\p{L}\p{N}]*/u,

    comment: _ => token(seq("//", /[^\n]*/)),
  },
});

function commaSep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}

function typeIdent($) {
  return alias($.identifier, $.type_identifier);
}

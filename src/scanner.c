#include "tree_sitter/parser.h"

#include <stdbool.h>

enum TokenType {
  SAME_LINE,
  SAME_LINE_STAR,
  RACE_RESULT,
};

void *tree_sitter_yar_external_scanner_create(void) { return NULL; }

void tree_sitter_yar_external_scanner_destroy(void *payload) { (void)payload; }

unsigned tree_sitter_yar_external_scanner_serialize(void *payload, char *buffer) {
  (void)payload;
  (void)buffer;
  return 0;
}

void tree_sitter_yar_external_scanner_deserialize(void *payload, const char *buffer,
                                                  unsigned length) {
  (void)payload;
  (void)buffer;
  (void)length;
}

static bool is_word(int32_t c) {
  return c == '_' || (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') ||
         (c >= '0' && c <= '9') || c > 127;
}

static bool starts_race_result(TSLexer *lexer) {
  if (lexer->lookahead == '!') {
    lexer->advance(lexer, false);
    return lexer->lookahead != '=';
  }
  if (lexer->lookahead == '[') {
    lexer->advance(lexer, false);
    return lexer->lookahead == ']';
  }
  if (!is_word(lexer->lookahead)) {
    return false;
  }
  char word[3] = {0};
  unsigned length = 0;
  while (is_word(lexer->lookahead)) {
    if (length < sizeof(word)) {
      word[length] = (char)lexer->lookahead;
    }
    length++;
    lexer->advance(lexer, false);
  }
  return !(length == 2 && word[0] == 'o' && word[1] == 'r');
}

bool tree_sitter_yar_external_scanner_scan(void *payload, TSLexer *lexer,
                                           const bool *valid_symbols) {
  (void)payload;
  // Both tokens are empty, so the whitespace stays before the next token.
  lexer->mark_end(lexer);
  while (lexer->lookahead == ' ' || lexer->lookahead == '\t' || lexer->lookahead == '\r') {
    lexer->advance(lexer, false);
  }
  if (valid_symbols[SAME_LINE_STAR] && lexer->lookahead == '*') {
    lexer->advance(lexer, false);
    // `*=` is an assignment operator.
    if (lexer->lookahead == '=') {
      return false;
    }
    lexer->result_symbol = SAME_LINE_STAR;
    return true;
  }
  if (valid_symbols[SAME_LINE] &&
      (lexer->lookahead == '(' || (lexer->lookahead == '[' && !valid_symbols[RACE_RESULT]))) {
    lexer->result_symbol = SAME_LINE;
    return true;
  }
  if (valid_symbols[RACE_RESULT]) {
    bool bracket = lexer->lookahead == '[';
    if (starts_race_result(lexer)) {
      lexer->result_symbol = RACE_RESULT;
      return true;
    }
    if (bracket && valid_symbols[SAME_LINE]) {
      lexer->result_symbol = SAME_LINE;
      return true;
    }
  }
  return false;
}

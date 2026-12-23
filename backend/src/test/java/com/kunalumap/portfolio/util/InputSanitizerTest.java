package com.kunalumap.portfolio.util;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class InputSanitizerTest {

    @Test
    void lineCollapsesWhitespaceAndStripsControls() {
        assertThat(InputSanitizer.line("  Ada \t\n Lovelace\u0007 ")).isEqualTo("Ada Lovelace");
    }

    @Test
    void lineRemovesBidiOverridesAndZeroWidth() {
        assertThat(InputSanitizer.line("evil‮gnp.exe​")).isEqualTo("evilgnp.exe");
    }

    @Test
    void emptyAfterCleaningBecomesNull() {
        assertThat(InputSanitizer.line(" ​​ ")).isNull();
        assertThat(InputSanitizer.multiline("\r\n\u0000")).isNull();
    }

    @Test
    void multilineKeepsParagraphsButCollapsesBlankRuns() {
        assertThat(InputSanitizer.multiline("Hi\r\n\r\n\r\n\r\nThere\rOK"))
                .isEqualTo("Hi\n\nThere\nOK");
    }

    @Test
    void normalisesUnicode() {
        // "e" + combining acute -> precomposed "é"
        assertThat(InputSanitizer.line("René")).isEqualTo("René");
    }
}

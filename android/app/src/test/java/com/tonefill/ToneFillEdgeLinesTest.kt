package com.tonefill

import kotlin.math.abs
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Runs on a computer: cd android && ./gradlew :app:testDebugUnitTest
 * It reads edge-lines-fixture.txt, which __tests__/edge-lines-fixture.test.ts checks against the JavaScript; so a change to
 * either side's rules fails one of the two tests.
 */
class ToneFillEdgeLinesTest {
  private class Case(val words: List<String>) {
    val lines = ArrayList<List<String>>()
    var expected = -1
    val name: String get() = words.joinToString(" ")
  }

  private var pageW = 0.0
  private var pageH = 0.0
  private val shapes = LinkedHashMap<String, ArrayList<ToneFillArea.Stroke>>()
  private val cases = ArrayList<Case>()
  private val grounds = HashMap<String, ToneFillBand.Ground>()

  init {
    var strokes = ArrayList<ToneFillArea.Stroke>()
    for (line in javaClass.classLoader!!.getResourceAsStream("edge-lines-fixture.txt")!!.bufferedReader().readLines()) {
      val words = line.split(" ")
      when (words[0]) {
        "page" -> {
          pageW = words[1].toDouble()
          pageH = words[2].toDouble()
        }
        "shape" -> {
          strokes = ArrayList()
          shapes[words[1]] = strokes
        }
        "stroke" -> {
          val xy = ArrayList<Double>()
          for (p in words.drop(2)) {
            val (x, y) = p.split(",")
            xy.add(x.toDouble())
            xy.add(y.toDouble())
          }
          strokes.add(ToneFillArea.Stroke(xy.toDoubleArray(), words[1].toDouble()))
        }
        "case" -> cases.add(Case(words.drop(1)))
        "expect" -> cases.last().expected = words[1].toInt()
        "s", "b", "c" -> cases.last().lines.add(words)
      }
    }
  }

  /** words: shape light shadow width closeGaps underInk boundary core kind pattern angle density size hand towardLight. */
  private fun linesOf(w: List<String>): List<ToneFillLines.Line> {
    val ground = grounds.getOrPut(w.take(5).joinToString(" ")) {
      ToneFillBand.find(shapes[w[0]]!!, pageW, pageH, w[1], w[2], w[3], w[4])!!
    }
    val band = ground.band(w[5] == "1", w[6] == "hard", w[7] == "1")
    if (w[8] == "background") {
      return ToneFillEdgeLines.backgroundLines(band)
    }
    return ToneFillEdgeLines.edgeLines(band, ToneFillEdgeLines.Options(w[9], w[10].toInt(), w[11].toDouble(), w[12], w[13], w[14]))
  }

  /** Null when the line is the expected one: the same kind and width, and every point within 0.01 page pixel. */
  private fun difference(expected: List<String>, got: ToneFillLines.Line): String? {
    val kind = if (!got.bent) "s" else if (got.closed) "c" else "b"
    val points = (expected.size - 2) / 2
    if (kind != expected[0] || got.xy.size != points * 2) {
      return "a line of kind $kind with ${got.xy.size / 2} points, not ${expected[0]} with $points"
    }
    if (abs(got.width - expected[1].toDouble()) > 0.001) {
      return "width ${got.width}, not ${expected[1]}"
    }
    for (i in got.xy.indices) {
      // The file is rounded to 0.001, so this leaves the two sides under 0.01 apart.
      if (abs(got.xy[i] - expected[i + 2].toDouble()) > 0.0095) {
        return "point ${i / 2} at ${got.xy[i]}, not ${expected[i + 2]}"
      }
    }
    return null
  }

  @Test
  fun sameLinesAsTheJavaScriptOnTheSharedFixture() {
    assertTrue("the fixture holds cases", cases.size >= 250)
    // The grounds are kept from case to case, as the module keeps them from tap to tap.
    for (c in cases) {
      val got = linesOf(c.words)
      assertEquals("${c.name}: number of lines", c.expected, got.size)
      for (i in got.indices) {
        val wrong = difference(c.lines[i], got[i])
        if (wrong != null) {
          throw AssertionError("${c.name}: line $i: $wrong")
        }
      }
    }
  }
}

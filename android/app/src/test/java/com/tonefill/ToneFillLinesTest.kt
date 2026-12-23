package com.tonefill

import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.abs
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Runs on a computer: cd android && ./gradlew :app:testDebugUnitTest
 * The first test reads lines-fixture.txt, which __tests__/lines-fixture.test.ts checks against the JavaScript; so a
 * change to either side's rules fails one of the two tests.
 */
class ToneFillLinesTest {
  private class Shape(val name: String, val inner: String, val strokes: MutableList<ToneFillArea.Stroke> = ArrayList())

  private class Case(val words: List<String>) {
    val lines = ArrayList<List<String>>()
    var expected = -1
    val name: String get() = words.joinToString(" ")
  }

  private class Fixture(val pageW: Double, val pageH: Double, val shapes: Map<String, Shape>, val randoms: List<List<String>>, val cases: List<Case>)

  private fun read(): Fixture {
    val text = javaClass.classLoader!!.getResourceAsStream("lines-fixture.txt")!!.bufferedReader().readLines()
    val shapes = LinkedHashMap<String, Shape>()
    val randoms = ArrayList<List<String>>()
    val cases = ArrayList<Case>()
    var pageW = 0.0
    var pageH = 0.0
    var shape: Shape? = null
    for (line in text) {
      val words = line.split(" ")
      when (words[0]) {
        "page" -> {
          pageW = words[1].toDouble()
          pageH = words[2].toDouble()
        }
        "shape" -> {
          shape = Shape(words[1], words[2])
          shapes[words[1]] = shape
        }
        "stroke" -> {
          val xy = ArrayList<Double>()
          for (p in words.drop(2)) {
            val (x, y) = p.split(",")
            xy.add(x.toDouble())
            xy.add(y.toDouble())
          }
          shape!!.strokes.add(ToneFillArea.Stroke(xy.toDoubleArray(), words[1].toDouble()))
        }
        "random" -> randoms.add(words.drop(1))
        "case" -> cases.add(Case(words.drop(1)))
        "expect" -> cases.last().expected = words[1].toInt()
        "s", "b", "c" -> cases.last().lines.add(words)
      }
    }
    return Fixture(pageW, pageH, shapes, randoms, cases)
  }

  private val fixture = read()
  private val areas = HashMap<String, Pair<ToneFillArea.Answer, ToneFillArea.Answer>>()

  private fun region(name: String, underInk: Boolean): ToneFillArea.Region {
    val shape = fixture.shapes[name]!!
    val both = areas.getOrPut(name) { ToneFillArea.findInside(shape.strokes, fixture.pageW, fixture.pageH, "small", shape.inner) }
    return (if (underInk) both.first else both.second).region!!
  }

  /** words: shape underInk kind pattern angle density size hand towardLight shape direction toward to reach boundary core. */
  private fun optionsOf(w: List<String>): ToneFillLines.Options {
    val profile = if (w[13] == "-") null else ToneFillLines.Profile(w[13].toDouble(), w[14] == "hard", w[15] == "1")
    return ToneFillLines.Options(w[3], w[4].toInt(), w[5].toDouble(), w[6], w[7], w[8], w[9], w[10], w[11], w[12].toDouble(), profile)
  }

  private fun linesOf(w: List<String>, measures: ToneFillLines.Measures): List<ToneFillLines.Line> {
    val region = region(w[0], w[1] == "1")
    return when (w[2]) {
      "whole" -> ToneFillLines.backgroundLines(region, optionsOf(w), ToneFillLines.Background.WHOLE, measures)
      "shade" -> ToneFillLines.backgroundLines(region, optionsOf(w), ToneFillLines.Background.SHADE, measures)
      else -> ToneFillLines.toneLines(region, optionsOf(w), measures)
    }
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
    assertTrue("the fixture holds cases", fixture.cases.size >= 600)
    // The measures are kept from case to case, as the module keeps them from tap to tap.
    val measures = ToneFillLines.Measures()
    for (c in fixture.cases) {
      val got = linesOf(c.words, measures)
      assertEquals("${c.name}: number of lines", c.expected, got.size)
      for (i in got.indices) {
        val wrong = difference(c.lines[i], got[i])
        if (wrong != null) {
          throw AssertionError("${c.name}: line $i: $wrong")
        }
      }
    }
  }

  @Test
  fun handTakesTheSameRandomNumbers() {
    assertTrue(fixture.randoms.isNotEmpty())
    for (r in fixture.randoms) {
      val (name, underInk, seed) = r
      val got = ToneFillLines.handSeed(region(name, underInk == "1"))
      assertEquals(name, seed.toLong(), got.toLong() and 0xffffffffL)
      val random = ToneFillLines.Random(got)
      for (expected in r.drop(3)) {
        assertEquals(name, expected.toDouble(), random.next(), 0.0)
      }
    }
  }

  @Test
  fun theLinesArePackedAsTheScreenReadsThem() {
    val lines = listOf(
      ToneFillLines.Line(doubleArrayOf(1.0, 2.0, 3.0, 4.5), 1.0, bent = false, closed = false),
      ToneFillLines.Line(doubleArrayOf(5.0, 6.0, 7.0, 8.0, 9.0, 10.0), 2.0, bent = true, closed = true),
      ToneFillLines.Line(doubleArrayOf(11.0, 12.0, 13.0, 14.0), 4.0, bent = true, closed = false),
    )
    val packed = ToneFillLines.pack(lines)
    fun buffer(bytes: ByteArray) = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
    val kinds = buffer(packed.kinds)
    assertEquals(listOf(0, -3, 2), List(3) { kinds.getInt(it * 4) })
    val widths = buffer(packed.widths)
    assertEquals(listOf(1.0, 2.0, 4.0), List(3) { widths.getDouble(it * 8) })
    val points = buffer(packed.points)
    assertEquals(14 * 8, packed.points.size)
    assertEquals(4.5, points.getDouble(3 * 8), 0.0)
    assertEquals(14.0, points.getDouble(13 * 8), 0.0)
  }

  @Test
  fun thePicturesLinesCloseARingAndTakeThePensWidth() {
    val ring = ToneFillLines.Line(doubleArrayOf(0.0, 0.0, 10.0, 0.0, 10.0, 10.0), 2.0, bent = true, closed = true)
    val dot = ToneFillLines.Line(doubleArrayOf(4.0, 5.0, 5.0, 5.0), 0.1, bent = false, closed = false)
    val got = ToneFillLines.pictureLines(listOf(ring, dot), ToneFillPicture.TONE, 90.0, 100.0)
    assertEquals(listOf(0.0, 0.0, 10.0, 0.0, 10.0, 10.0, 0.0, 0.0), got[0].xy.toList())
    assertEquals(2.0, got[0].width, 0.0)
    assertEquals(100.0 / 90.0, got[1].width, 0.0)
    assertEquals(ToneFillPicture.TONE, got[1].layer)
  }

  @Test
  fun hypotMatchesTheJavaScriptsScaledSum() {
    assertEquals(0.0, ToneFillLines.jsHypot(0.0, 0.0), 0.0)
    assertEquals(5.0, ToneFillLines.jsHypot(-3.0, 4.0), 0.0)
    assertEquals(ToneFillLines.jsHypot(0.1, 0.7), ToneFillLines.jsHypot(0.7, -0.1), 0.0)
  }
}

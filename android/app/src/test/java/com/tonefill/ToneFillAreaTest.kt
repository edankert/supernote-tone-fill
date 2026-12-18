package com.tonefill

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Runs on a computer: cd android && ./gradlew :app:testDebugUnitTest
 * The first test reads area-fixture.txt, which __tests__/area-fixture.test.ts checks against the JavaScript; so a change
 * to either side's rules fails one of the two tests. The others check the edges of the rules by hand-built outlines.
 */
class ToneFillAreaTest {
  private val pageW = 1134.0
  private val pageH = 1949.0

  private class Case(val name: String, val closeGaps: String, val inner: String, val strokes: MutableList<ToneFillArea.Stroke>) {
    val expected = ArrayList<Pair<Boolean, String>>()
  }

  /** FNV-1a over the cells, then over each part's cells; the same as cellsHash in the JavaScript test. */
  private fun hash(region: ToneFillArea.Region): String {
    var h = 0x811c9dc5.toInt()
    fun feed(cells: ByteArray) {
      for (b in cells) {
        h = (h xor b.toInt()) * 16777619
      }
    }
    feed(region.cells)
    region.parts?.forEach { feed(it.cells) }
    return java.lang.Long.toHexString(h.toLong() and 0xffffffffL).padStart(8, '0')
  }

  private fun describe(a: ToneFillArea.Answer): String {
    val r = a.region ?: return a.status.name.lowercase()
    return listOf("ok", r.cols, r.rows, r.originX, r.originY, r.count, r.areas, r.parts?.size ?: 0, r.left, r.top, r.right, r.bottom, hash(r)).joinToString(" ")
  }

  private fun readCases(): List<Case> {
    val lines = javaClass.classLoader!!.getResourceAsStream("area-fixture.txt")!!.bufferedReader().readLines()
    val cases = ArrayList<Case>()
    for (line in lines) {
      val words = line.split(" ")
      when (words[0]) {
        "case" -> cases.add(Case(words[1], words[2], words[3], ArrayList()))
        "stroke" -> {
          val xy = ArrayList<Double>()
          for (p in words.drop(2)) {
            val (x, y) = p.split(",")
            xy.add(x.toDouble())
            xy.add(y.toDouble())
          }
          cases.last().strokes.add(ToneFillArea.Stroke(xy.toDoubleArray(), words[1].toDouble()))
        }
        "expect" -> cases.last().expected.add(Pair(words[1] == "1", words.drop(2).joinToString(" ")))
      }
    }
    return cases
  }

  @Test
  fun sameAnswerAsTheJavaScriptOnTheSharedFixture() {
    val cases = readCases()
    assertTrue("the fixture holds cases", cases.size >= 25)
    for (c in cases) {
      val both = ToneFillArea.findInside(c.strokes, pageW, pageH, c.closeGaps, c.inner)
      for ((underInk, text) in c.expected) {
        val got = describe(if (underInk) both.first else both.second)
        assertEquals("${c.name} (${c.closeGaps}, ${c.inner}, underInk $underInk)", text, got)
      }
    }
  }

  // ---- Hand-built outlines. Lines at odd x and y with width 2 are exactly one cell thick, because the grid's
  // ---- origin is an even number of pixels and a cell's centre is odd. A box from 11 with n cells inside has sides n cells apart.

  private fun line(vararg xy: Double, width: Double = 2.0) = ToneFillArea.Stroke(xy, width)

  /** A box whose inside is w cells wide and h cells high, its top-left corner at page pixel (x, y). */
  private fun box(x: Double, y: Double, w: Int, h: Int): List<ToneFillArea.Stroke> {
    val x2 = x + 2.0 * (w + 1)
    val y2 = y + 2.0 * (h + 1)
    return listOf(line(x, y, x2, y, x2, y2, x, y2, x, y))
  }

  private fun count(a: ToneFillArea.Answer): Int = a.region?.count ?: 0

  private fun find(strokes: List<ToneFillArea.Stroke>, closeGaps: String = "off", inner: String = "fill", underInk: Boolean = false): ToneFillArea.Answer {
    val both = ToneFillArea.findInside(strokes, pageW, pageH, closeGaps, inner)
    return if (underInk) both.first else both.second
  }

  @Test
  fun anOutlineAtThePagesEdgeKeepsItsCellsOnThePage() {
    // The left wall at x = 1 is the page's first cell column; the same box far from the edge has as many cells.
    val atEdge = find(box(1.0, 101.0, 20, 20))
    val inside = find(box(101.0, 101.0, 20, 20))
    assertEquals(20 * 20, count(atEdge))
    assertEquals(count(inside), count(atEdge))
    // The left wall at x = -1 lies in the cell that is off the page: that cell is not toned, with the tone under the ink.
    val underInk = find(box(-1.0, 101.0, 20, 20), underInk = true)
    val shifted = find(box(101.0, 101.0, 20, 20), underInk = true)
    assertEquals(count(shifted) - 22, count(underInk))
    val r = underInk.region!!
    for (row in 0 until r.rows) {
      for (col in 0 until r.cols) {
        if (r.cells[row * r.cols + col].toInt() == 1) {
          assertTrue(r.originX + col * 2 >= 0 && r.originY + row * 2 >= 0)
        }
      }
    }
  }

  /** The box's left wall has a gap of g empty cells; Close gaps closes it when g is at most twice the cells each line grows. */
  private fun boxWithGap(g: Int): List<ToneFillArea.Stroke> {
    val w = 30
    val x = 101.0
    val y = 101.0
    val x2 = x + 2.0 * (w + 1)
    val y2 = y + 2.0 * (w + 1)
    val a = 10 // cells of wall above the gap
    val gapTop = y + 2.0 * a
    val gapBottom = gapTop + 2.0 * (g + 1)
    return listOf(
      line(x, gapTop, x, y, x2, y, x2, y2, x, y2, x, gapBottom),
    )
  }

  @Test
  fun aGapExactlyTheCloseGapsWidthClosesAndOneCellMoreDoesNot() {
    // Small grows each line 2 cells, so the largest gap it closes is 4 cells; Large grows 5, so 10 cells.
    assertEquals(ToneFillArea.Status.OK, find(boxWithGap(4), "small").status)
    assertEquals(ToneFillArea.Status.OPEN, find(boxWithGap(5), "small").status)
    assertEquals(ToneFillArea.Status.OK, find(boxWithGap(10), "large").status)
    assertEquals(ToneFillArea.Status.OPEN, find(boxWithGap(11), "large").status)
    // With Close gaps Off even a one cell gap leaks.
    assertEquals(ToneFillArea.Status.OPEN, find(boxWithGap(1), "off").status)
    assertEquals(ToneFillArea.Status.OK, find(boxWithGap(0), "off").status)
  }

  @Test
  fun anAreaOfJustUnderAndJustAtTheSmallestAreaKept() {
    // MIN_AREA_CELLS is 4: 3 cells inside is turned to ink, so nothing is enclosed; 4 cells is an area.
    val three = find(box(11.0, 11.0, 3, 1))
    assertEquals(ToneFillArea.Status.OPEN, three.status)
    val four = find(box(11.0, 11.0, 2, 2))
    assertEquals(ToneFillArea.Status.OK, four.status)
    assertEquals(4, count(four))
    assertEquals(1, four.region!!.areas)
    val five = find(box(11.0, 11.0, 5, 1))
    assertEquals(5, count(five))
  }

  @Test
  fun aSmallAreaInsideACloseGapsLineIsStillInkAroundIt() {
    // A box with a 3-cell hole: the hole is ink, so the big area has no inner area of its own.
    val strokes = box(11.0, 11.0, 30, 30) + box(31.0, 31.0, 3, 1)
    val got = find(strokes, inner = "skip")
    assertEquals(1, got.region!!.areas)
  }

  @Test
  fun nothingAndOpenLinesGiveTheirReasons() {
    assertEquals(ToneFillArea.Status.NOTHING, find(emptyList()).status)
    assertEquals(ToneFillArea.Status.NOTHING, find(listOf(ToneFillArea.Stroke(doubleArrayOf(5.0, 5.0), 3.0))).status)
    assertEquals(ToneFillArea.Status.NOTHING, find(listOf(ToneFillArea.Stroke(doubleArrayOf(5.0, 5.0, Double.NaN, 7.0), 3.0))).status)
    assertEquals(ToneFillArea.Status.OPEN, find(listOf(line(100.0, 100.0, 400.0, 120.0, width = 4.0))).status)
  }

  @Test
  fun theTwoInkRulesComeFromOneSearch() {
    val strokes = box(101.0, 101.0, 20, 20) + box(120.0, 120.0, 6, 6)
    val finish = ToneFillArea.findInsideBoth(strokes, pageW, pageH, 2, ToneFillArea.Inner.EACH)
    val under = finish.finish(true)
    val off = finish.finish(false)
    assertNotNull(under.region)
    assertTrue(count(under) > count(off))
    assertFalse(under.region!!.parts.isNullOrEmpty())
  }

  @Test
  fun packBitsStartsAtTheLowestBit() {
    val cells = byteArrayOf(1, 0, 1, 0, 0, 0, 0, 0, 0, 1)
    val bits = ToneFillArea.packBits(cells)
    assertEquals(2, bits.size)
    assertEquals(0x05, bits[0].toInt())
    assertEquals(0x02, bits[1].toInt())
  }
}

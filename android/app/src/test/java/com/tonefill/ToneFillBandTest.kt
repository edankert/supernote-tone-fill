package com.tonefill

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Runs on a computer: cd android && ./gradlew :app:testDebugUnitTest
 * The first test reads band-fixture.txt, which __tests__/band-fixture.test.ts checks against the JavaScript; so a change
 * to either side's rules fails one of the two tests. The others check the packing and the edges by hand-built lines.
 */
class ToneFillBandTest {
  private val pageW = 1134.0
  private val pageH = 1949.0

  private class Case(val name: String, val light: String, val shadow: String, val width: String, val closeGaps: String) {
    val strokes = ArrayList<ToneFillArea.Stroke>()
    val expected = ArrayList<String>()
  }

  private fun readCases(): List<Case> {
    val lines = javaClass.classLoader!!.getResourceAsStream("band-fixture.txt")!!.bufferedReader().readLines()
    val cases = ArrayList<Case>()
    for (line in lines) {
      val words = line.split(" ")
      when (words[0]) {
        "case" -> cases.add(Case(words[1], words[2], words[3], words[4], words[5]))
        "stroke" -> {
          val xy = ArrayList<Double>()
          for (p in words.drop(2)) {
            val (x, y) = p.split(",")
            xy.add(x.toDouble())
            xy.add(y.toDouble())
          }
          cases.last().strokes.add(ToneFillArea.Stroke(xy.toDoubleArray(), words[1].toDouble()))
        }
        "ground", "band" -> cases.last().expected.add(line)
      }
    }
    return cases
  }

  // FNV-1a over bytes, the same as fnv in the JavaScript test.
  private class Fnv {
    var h = 0x811c9dc5.toInt()
    fun byte(b: Int) {
      h = (h xor (b and 255)) * 16777619
    }
    fun bytes(a: ByteArray) {
      for (b in a) byte(b.toInt())
    }
    fun int(v: Int) {
      byte(v)
      byte(v ushr 8)
      byte(v ushr 16)
      byte(v ushr 24)
    }
    fun text(): String = java.lang.Long.toHexString(h.toLong() and 0xffffffffL).padStart(8, '0')
  }

  private fun nano(share: Double): Int = Math.floor(share * 1e9 + 0.5).toLong().toInt()

  private fun count(a: ByteArray): Int = a.count { it.toInt() == 1 }

  private fun groundLine(g: ToneFillBand.Ground): String {
    val near = Fnv()
    for (v in g.near) near.int(v)
    val packed = Fnv()
    packed.bytes(ToneFillBand.packRuns(g.near))
    packed.bytes(ToneFillArea.packBits(g.enclosed))
    packed.bytes(ToneFillArea.packBits(g.ink))
    for (grid in g.borderGrids) packed.bytes(ToneFillArea.packBits(grid))
    for (grid in g.wallGrids) packed.bytes(ToneFillArea.packBits(grid))
    packed.bytes(ToneFillBand.packInts(g.borderOf))
    packed.bytes(ToneFillBand.packInts(g.wallOf))
    return listOf("ground", g.cols, g.rows, g.originX, g.originY, g.areas, near.text(), count(g.enclosed), count(g.ink), packed.text()).joinToString(" ")
  }

  private fun bandLine(g: ToneFillBand.Ground, underInk: Boolean, hard: Boolean, core: Boolean): String {
    val found = g.cellsOf(underInk, hard, core)
    val cells = Fnv()
    cells.bytes(found.cells)
    val shares = Fnv()
    for (i in g.near.indices) {
      if (g.near[i] >= 0) shares.int(nano(g.shareAt(g.centreS[i], hard, core)))
    }
    val under = Fnv()
    for (v in found.underAt) under.int(v)
    for (v in found.underShare) under.int(nano(v))
    val packed = Fnv()
    packed.bytes(ToneFillArea.packBits(found.cells))
    packed.bytes(ToneFillBand.packInts(found.underAt))
    return listOf(
      "band", if (underInk) 1 else 0, if (hard) "hard" else "soft", if (core) 1 else 0, found.count, found.left, found.top, found.right, found.bottom,
      cells.text(), shares.text(), under.text(), packed.text(),
    ).joinToString(" ")
  }

  private fun linesOf(c: Case, g: ToneFillBand.Ground): List<String> {
    val out = ArrayList<String>()
    out.add(groundLine(g))
    for (underInk in listOf(true, false)) {
      for ((hard, core) in listOf(false to false, true to false, false to true, true to true)) {
        out.add(bandLine(g, underInk, hard, core))
      }
    }
    return out
  }

  @Test
  fun sameAnswerAsTheJavaScriptOnTheSharedFixture() {
    val cases = readCases()
    assertTrue("the fixture holds cases", cases.size >= 14)
    for (c in cases) {
      val ground = ToneFillBand.find(c.strokes, pageW, pageH, c.light, c.shadow, c.width, c.closeGaps)
      assertNotNull(c.name, ground)
      val got = linesOf(c, ground!!)
      assertEquals(c.name + " has the lines of the fixture", c.expected.size, got.size)
      for (k in got.indices) {
        assertEquals("${c.name} (${c.light}, ${c.shadow}, ${c.width}, ${c.closeGaps}) line $k", c.expected[k], got[k])
      }
    }
  }

  @Test
  fun thePageLongLineIsTimedAndHasAPageSizedGrid() {
    val c = readCases().first { it.name == "page-long-line" && it.shadow == "form" }
    var ground: ToneFillBand.Ground? = null
    for (run in 1..4) {
      val started = System.nanoTime()
      ground = ToneFillBand.find(c.strokes, pageW, pageH, c.light, c.shadow, c.width, c.closeGaps)!!
      val found = System.nanoTime()
      ground.cellsOf(true, false, false)
      ground.cellsOf(false, false, false)
      val done = System.nanoTime()
      println("BAND-TIME page-long form run $run: find ${(found - started) / 1_000_000} ms, two bands ${(done - found) / 1_000_000} ms")
    }
    ground!!
    assertTrue(ground.cols * ground.rows > 400_000)
  }

  private fun line(vararg xy: Double, width: Double = 3.0) = ToneFillArea.Stroke(xy, width)

  private fun find(strokes: List<ToneFillArea.Stroke>, light: String = "right", shadow: String = "form", width: String = "medium", closeGaps: String = "off") =
    ToneFillBand.find(strokes, pageW, pageH, light, shadow, width, closeGaps)

  @Test
  fun noUsableLineGivesNoGround() {
    assertNull(find(emptyList()))
    assertNull(find(listOf(ToneFillArea.Stroke(doubleArrayOf(5.0, 5.0), 3.0))))
    assertNull(find(listOf(line(5.0, 5.0, 5.0, 5.0))))
    assertNull(find(listOf(ToneFillArea.Stroke(doubleArrayOf(5.0, 5.0, Double.NaN, 7.0), 3.0))))
  }

  @Test
  fun aLineWithFreeEndsGetsNoToneAtItsEnds() {
    // A level line with the light from above: the band lies below it and ends square at its ends.
    val g = find(listOf(line(300.0, 400.0, 600.0, 400.0)), light = "up")!!
    assertEquals(1, g.startFree[0].toInt())
    assertEquals(1, g.endFree[0].toInt())
    val found = g.cellsOf(false, false, false)
    assertTrue(found.count > 0)
    // The cells lie between the ends of the line, give or take a cell.
    assertTrue(found.left >= 300 - 4 && found.right <= 600 + 4)
  }

  @Test
  fun aLineThatMeetsAnotherIsNotFreeThere() {
    val g = find(listOf(line(300.0, 400.0, 600.0, 400.0), line(600.0, 400.0, 600.0, 700.0)))!!
    assertEquals(1, g.startFree[0].toInt())
    assertEquals(0, g.endFree[0].toInt())
    assertEquals(0, g.startFree[1].toInt())
    assertEquals(1, g.endFree[1].toInt())
  }

  @Test
  fun frontLightThrowsNoCastShadow() {
    val g = find(listOf(line(300.0, 400.0, 600.0, 400.0)), light = "front", shadow = "cast")!!
    assertEquals(0, g.cellsOf(true, false, false).count)
  }

  @Test
  fun packingIsLittleEndianAndRunsJoinEqualCells() {
    val runs = ToneFillBand.packRuns(intArrayOf(-1, -1, -1, 4, 4, 7))
    assertEquals(listOf(-1, 3, 4, 2, 7, 1), intsOf(runs))
    assertEquals(listOf(1, 0, 0, 0), runs.take(0).let { ToneFillBand.packInts(intArrayOf(1)).map { b -> b.toInt() } })
    val d = ToneFillBand.packDoubles(doubleArrayOf(1.0))
    assertEquals(8, d.size)
    assertEquals(0x3f, d[7].toInt())
  }

  private fun intsOf(bytes: ByteArray): List<Int> {
    val buffer = java.nio.ByteBuffer.wrap(bytes).order(java.nio.ByteOrder.LITTLE_ENDIAN)
    return List(bytes.size / 4) { buffer.getInt() }
  }

  @Test
  fun theGoneCodeIsTheOneTheJavaScriptKnows() {
    assertEquals("E_TONE_BAND_GONE", ToneFillBand.GONE)
  }
}

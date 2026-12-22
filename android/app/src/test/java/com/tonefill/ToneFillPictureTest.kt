package com.tonefill

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test

/** Runs on a computer: cd android && ./gradlew :app:testDebugUnitTest */
class ToneFillPictureTest {

  private fun line(vararg xy: Double, width: Double = 4.0, layer: Int = ToneFillPicture.TONE) = ToneFillPicture.Line(xy, width, layer)

  @Test
  fun unpackTakesTheArraysLineByLine() {
    val lines = ToneFillPicture.unpack(doubleArrayOf(0.0, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0), intArrayOf(2, 3), doubleArrayOf(4.0, 6.0), intArrayOf(0, 2))
    assertEquals(2, lines.size)
    assertArrayEquals(doubleArrayOf(0.0, 1.0, 2.0, 3.0), lines[0].xy, 0.0)
    assertArrayEquals(doubleArrayOf(4.0, 5.0, 6.0, 7.0, 8.0, 9.0), lines[1].xy, 0.0)
    assertEquals(6.0, lines[1].width, 0.0)
    assertEquals(ToneFillPicture.LINES, lines[1].layer)
  }

  @Test
  fun unpackRefusesArraysThatDoNotFit() {
    val four = doubleArrayOf(0.0, 0.0, 1.0, 1.0)
    for (counts in listOf(intArrayOf(3), intArrayOf(1), intArrayOf(0))) {
      assertThrows(IllegalArgumentException::class.java) { ToneFillPicture.unpack(four, counts, doubleArrayOf(1.0), intArrayOf(1)) }
    }
    assertThrows(IllegalArgumentException::class.java) { ToneFillPicture.unpack(four, intArrayOf(2), doubleArrayOf(), intArrayOf(1)) }
  }

  @Test
  fun aLineOfOnePlaceIsADot() {
    assertTrue(line(5.0, 5.0).isDot)
    assertTrue(line(5.0, 5.0, 5.0, 5.0).isDot)
    assertFalse(line(5.0, 5.0, 6.0, 5.0).isDot)
  }

  @Test
  fun aLineTouchesThePartWithHalfItsWidth() {
    val l = line(98.0, 50.0, 98.0, 60.0)
    assertTrue(l.touches(100.0, 0.0, 600.0, 600.0, 4.0))
    assertFalse(l.touches(101.0, 0.0, 600.0, 600.0, 4.0))
    assertFalse(l.touches(0.0, 100.0, 600.0, 600.0, 4.0))
    assertTrue(l.touches(0.0, 0.0, 97.0, 600.0, 4.0))
  }

  @Test
  fun onlyTheUsersLinesAreKeptThickEnoughToSee() {
    val own = line(0.0, 0.0, 1.0, 1.0, width = 2.0, layer = ToneFillPicture.LINES)
    val tone = line(0.0, 0.0, 1.0, 1.0, width = 2.0)
    assertEquals(4.0, ToneFillPicture.drawnWidth(own, 0.25, 1.0), 0.0)
    assertEquals(2.0, ToneFillPicture.drawnWidth(tone, 0.25, 1.0), 0.0)
    assertEquals(2.0, ToneFillPicture.drawnWidth(own, 1.0, 1.0), 0.0)
    assertEquals(2.0, ToneFillPicture.drawnWidth(own, 0.25, 0.0), 0.0)
  }

  @Test
  fun theLastFewFilesOfEachBoxStayAndAllOthersGo() {
    val last = ToneFillPicture.LastFew(2)
    last.add("overview", "overview-1.png")
    for (n in 1..3) {
      last.add("sample", "sample-$n.png")
    }
    val files = listOf("overview-1.png", "sample-1.png", "sample-2.png", "sample-3.png", "sample-of-an-earlier-run.png")
    assertEquals(listOf("sample-1.png", "sample-of-an-earlier-run.png"), last.stale(files))
  }

  @Test
  fun everyFileGetsItsOwnName() {
    assertEquals("sample-12-3.png", ToneFillPicture.fileName("sample", 12L, 3))
  }
}

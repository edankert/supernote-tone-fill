package com.tonefill

import com.facebook.react.bridge.JavaOnlyArray
import com.facebook.react.bridge.JavaOnlyMap
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test

/** Runs on a computer: cd android && ./gradlew :app:testDebugUnitTest */
class ToneFillElementTest {

  // `of` puts the values in as they are, also the maps among them.
  private val elements = ToneFillElements({ JavaOnlyMap() }, { JavaOnlyArray() }) { values ->
    JavaOnlyMap.of(*values.entries.flatMap { listOf(it.key, it.value) }.toTypedArray())
  }

  private val released = ArrayList<String>()

  /** A new pen stroke as createElement gives it, before anything is set on it. */
  private fun created() = JavaOnlyMap.of(
    "uuid", "u1",
    "numInPage", 0.0,
    "maxX", null,
    "stroke", JavaOnlyMap.of("penWidth", null),
    "recognizeResult", JavaOnlyMap.of("kept", "as it came"),
  )

  private fun box() = JavaOnlyMap.of("predict_name", "others", "up_left_point_x", 10.5, "down_right_point_y", 40.25)

  /** An entry of `strokes` as src/supernote.ts strokeSpec writes it, without the lists. */
  private fun spec() = JavaOnlyMap.of(
    "pageNum", 3.0,
    "layerNum", 2.0,
    "thickness", 250.0,
    "penType", 10.0,
    "penColor", 157.0,
    "userData", "tf1|abc123|shape",
    "recognizeResult", box(),
  )

  @Test
  fun aMadeStrokeCarriesEverythingTheStrokeSays() {
    val element = elements.made(created(), "u1", spec()) { released.add(it) }
    assertEquals("tf1|abc123|shape", element.getString("userData"))
    assertEquals(3.0, element.getDouble("pageNum"), 0.0)
    assertEquals(2.0, element.getDouble("layerNum"), 0.0)
    assertEquals(250.0, element.getDouble("thickness"), 0.0)
    assertEquals(1.0, element.getDouble("numInPage"), 0.0)
    val stroke = element.getMap("stroke")!!
    assertEquals(10.0, stroke.getDouble("penType"), 0.0)
    assertEquals(157.0, stroke.getDouble("penColor"), 0.0)
    val box = element.getMap("recognizeResult")!!
    assertEquals("others", box.getString("predict_name"))
    assertEquals(10.5, box.getDouble("up_left_point_x"), 0.0)
    assertEquals(40.25, box.getDouble("down_right_point_y"), 0.0)
    assertEquals("as it came", box.getString("kept"))
    assertEquals("points", "u1", stroke.getMap("points")!!.getString("uuid"))
    assertEquals("u1", element.getMap("angles")!!.getString("uuid"))
    assertEquals(false, element.hasKey("maxX"))
    assertEquals(false, stroke.hasKey("penWidth"))
    assertEquals(emptyList<String>(), released)
  }

  @Test
  fun anElementThatCannotBeFilledIsReleased() {
    val spec = spec()
    spec.remove("recognizeResult")
    val thrown = assertThrows(IllegalStateException::class.java) { elements.made(created(), "u1", spec) { released.add(it) } }
    assertEquals("a stroke without its box", thrown.message)
    assertEquals(listOf("u1"), released)
  }

  @Test
  fun aReleaseThatFailsDoesNotHideWhyTheElementCouldNotBeFilled() {
    val spec = spec()
    spec.remove("recognizeResult")
    val thrown = assertThrows(IllegalStateException::class.java) { elements.made(created(), "u1", spec) { error("no") } }
    assertEquals("a stroke without its box", thrown.message)
  }
}

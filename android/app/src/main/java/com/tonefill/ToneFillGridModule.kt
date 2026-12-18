package com.tonefill

import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap

/**
 * Tone Fill's own native module: its version, the closed-area search of Shape tone (ToneFillArea) and the band beside
 * the lines of Edge tone (ToneFillBand). The name is Tone Fill's alone because every plugin shares one host process.
 */
class ToneFillGridModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {

  override fun getName(): String = "ToneFillGrid"

  private companion object {
    /** How many bands' full grids the module keeps (each is about 15 MB for a page-long line). */
    const val KEPT = 3
    private val keptGrounds = LinkedHashMap<Int, ToneFillBand.Ground>()
    private var lastId = 0

    @Synchronized
    fun remember(ground: ToneFillBand.Ground): Int {
      lastId++
      keptGrounds[lastId] = ground
      while (keptGrounds.size > KEPT) {
        keptGrounds.remove(keptGrounds.keys.first())
      }
      return lastId
    }

    @Synchronized
    fun kept(id: Int): ToneFillBand.Ground? = keptGrounds[id]
  }


  /** Resolves the module's version number (ToneFillNative.VERSION). */
  @ReactMethod
  fun version(promise: Promise) {
    promise.resolve(ToneFillNative.VERSION)
  }

  /**
   * The closed area of an outline, as src/tone.ts findInside finds it, worked out on a thread of its own.
   * points: x and y of every point, stroke after stroke; counts: how many points each stroke has; widths: each
   * stroke's width in pixels; closeGaps: off, small or large; inner: fill, skip or each.
   * Resolves { ms, under, off }: the answer when the tone reaches under the ink (underInk true) and when it stops at
   * the ink's edge, from one search. Each side is { status: "ok" | "open" | "nothing" } and, for "ok", the region
   * { cols, rows, originX, originY, left, top, right, bottom, count, areas, cells, parts? }. cells is base64 bits: cell
   * i = row * cols + col is bit (i % 8) of byte (i / 8), from the lowest bit (src/tone.ts insideFromNative reads it).
   * Each part has the same fields on its own grid. ms is the time spent in Kotlin.
   */
  @ReactMethod
  fun findInside(points: ReadableArray, counts: ReadableArray, widths: ReadableArray, pageWidth: Double, pageHeight: Double, closeGaps: String, inner: String, promise: Promise) {
    // Off the JS thread: the search takes a moment and the screen must keep answering taps.
    Thread {
      try {
        val started = System.nanoTime()
        val strokes = ArrayList<ToneFillArea.Stroke>()
        var at = 0
        for (s in 0 until counts.size()) {
          val n = counts.getInt(s)
          val xy = DoubleArray(n * 2) { points.getDouble(at + it) }
          at += n * 2
          strokes.add(ToneFillArea.Stroke(xy, widths.getDouble(s)))
        }
        val (under, off) = ToneFillArea.findInside(strokes, pageWidth, pageHeight, closeGaps, inner)
        val answer = Arguments.createMap()
        answer.putMap("under", sideMap(under))
        answer.putMap("off", sideMap(off))
        answer.putDouble("ms", (System.nanoTime() - started) / 1_000_000.0)
        promise.resolve(answer)
      } catch (t: Throwable) {
        promise.reject("E_TONE_AREA", t.message ?: t.toString(), t)
      }
    }.start()
  }

  /**
   * The band beside the lines, as src/tone.ts findEdgeGround finds it up to the cells of one Boundary and Core, worked
   * out on a thread of its own. points, counts and widths as for findInside; light: one of the eight directions or
   * "front"; shadow: form or cast; width: narrow, medium or wide; closeGaps: off, small or large.
   * Resolves { ms, status: "nothing" } when no line is usable, otherwise { ms, status: "ok", id, cols, rows, originX,
   * originY, areas, near, enclosed, ink, startFree, endFree, borderGrids, borderOf, wallGrids, wallOf }
   * (src/tone.ts NativeEdgeGround says what each is). The full grids stay in the module under id, for bandCells; it keeps
   * the last few of them (KEPT) and drops the oldest.
   */
  @ReactMethod
  fun findEdge(points: ReadableArray, counts: ReadableArray, widths: ReadableArray, pageWidth: Double, pageHeight: Double, light: String, shadow: String, width: String, closeGaps: String, promise: Promise) {
    Thread {
      try {
        val started = System.nanoTime()
        val strokes = strokesOf(points, counts, widths)
        val ground = ToneFillBand.find(strokes, pageWidth, pageHeight, light, shadow, width, closeGaps)
        val answer = Arguments.createMap()
        if (ground == null) {
          answer.putString("status", "nothing")
        } else {
          val id = remember(ground)
          answer.putString("status", "ok")
          answer.putInt("id", id)
          answer.putInt("cols", ground.cols)
          answer.putInt("rows", ground.rows)
          answer.putInt("originX", ground.originX)
          answer.putInt("originY", ground.originY)
          answer.putInt("areas", ground.areas)
          answer.putString("near", b64(ToneFillBand.packRuns(ground.near)))
          answer.putString("enclosed", b64(ToneFillArea.packBits(ground.enclosed)))
          answer.putString("ink", b64(ToneFillArea.packBits(ground.ink)))
          answer.putArray("startFree", intsOf(ground.startFree))
          answer.putArray("endFree", intsOf(ground.endFree))
          answer.putArray("borderGrids", bitsOf(ground.borderGrids))
          answer.putArray("borderOf", intsOf(ground.borderOf))
          answer.putArray("wallGrids", bitsOf(ground.wallGrids))
          answer.putArray("wallOf", intsOf(ground.wallOf))
        }
        answer.putDouble("ms", (System.nanoTime() - started) / 1_000_000.0)
        promise.resolve(answer)
      } catch (t: Throwable) {
        promise.reject("E_TONE_BAND", t.message ?: t.toString(), t)
      }
    }.start()
  }

  /**
   * The band for one Boundary and Core from the grids findEdge kept under id: resolves { ms, count, left, top, right,
   * bottom, cells, underAt, underShare } (src/tone.ts NativeEdgeBand). boundary: soft or hard. Rejects with the code
   * E_TONE_BAND_GONE when the module no longer holds id (it keeps only the last few; src/tone.ts isNativeBandGone).
   */
  @ReactMethod
  fun bandCells(id: Int, underInk: Boolean, boundary: String, core: Boolean, promise: Promise) {
    Thread {
      try {
        val started = System.nanoTime()
        val ground = kept(id)
        if (ground == null) {
          promise.reject(ToneFillBand.GONE, "the band $id is no longer kept")
          return@Thread
        }
        val cells = ground.cellsOf(underInk, boundary == "hard", core)
        val answer = Arguments.createMap()
        answer.putInt("count", cells.count)
        answer.putInt("left", cells.left)
        answer.putInt("top", cells.top)
        answer.putInt("right", cells.right)
        answer.putInt("bottom", cells.bottom)
        answer.putString("cells", b64(ToneFillArea.packBits(cells.cells)))
        answer.putString("underAt", b64(ToneFillBand.packInts(cells.underAt)))
        answer.putString("underShare", b64(ToneFillBand.packDoubles(cells.underShare)))
        answer.putDouble("ms", (System.nanoTime() - started) / 1_000_000.0)
        promise.resolve(answer)
      } catch (t: Throwable) {
        promise.reject("E_TONE_BAND", t.message ?: t.toString(), t)
      }
    }.start()
  }

  private fun strokesOf(points: ReadableArray, counts: ReadableArray, widths: ReadableArray): List<ToneFillArea.Stroke> {
    val strokes = ArrayList<ToneFillArea.Stroke>()
    var at = 0
    for (s in 0 until counts.size()) {
      val n = counts.getInt(s)
      val xy = DoubleArray(n * 2) { points.getDouble(at + it) }
      at += n * 2
      strokes.add(ToneFillArea.Stroke(xy, widths.getDouble(s)))
    }
    return strokes
  }

  private fun b64(bytes: ByteArray): String = Base64.encodeToString(bytes, Base64.NO_WRAP)

  private fun intsOf(values: IntArray): WritableArray {
    val list = Arguments.createArray()
    for (v in values) {
      list.pushInt(v)
    }
    return list
  }

  private fun intsOf(values: ByteArray): WritableArray {
    val list = Arguments.createArray()
    for (v in values) {
      list.pushInt(v.toInt())
    }
    return list
  }

  private fun bitsOf(grids: List<ByteArray>): WritableArray {
    val list = Arguments.createArray()
    for (g in grids) {
      list.pushString(b64(ToneFillArea.packBits(g)))
    }
    return list
  }

  private fun sideMap(a: ToneFillArea.Answer): WritableMap {
    val map = Arguments.createMap()
    map.putString("status", a.status.name.lowercase())
    val region = a.region
    if (region != null) {
      putRegion(map, region)
      val parts = region.parts
      if (parts != null) {
        val list = Arguments.createArray()
        for (p in parts) {
          val m = Arguments.createMap()
          putRegion(m, p)
          list.pushMap(m)
        }
        map.putArray("parts", list)
      }
    }
    return map
  }

  private fun putRegion(map: WritableMap, r: ToneFillArea.Region) {
    map.putInt("cols", r.cols)
    map.putInt("rows", r.rows)
    map.putInt("originX", r.originX)
    map.putInt("originY", r.originY)
    map.putInt("left", r.left)
    map.putInt("top", r.top)
    map.putInt("right", r.right)
    map.putInt("bottom", r.bottom)
    map.putInt("count", r.count)
    map.putInt("areas", r.areas)
    map.putString("cells", Base64.encodeToString(ToneFillArea.packBits(r.cells), Base64.NO_WRAP))
  }
}

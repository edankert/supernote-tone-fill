package com.tonefill

import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.WritableMap

/**
 * Tone Fill's own native module: its version, and the closed-area search of Shape tone (ToneFillArea). The name is
 * Tone Fill's alone because every plugin shares one host process.
 */
class ToneFillGridModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {

  override fun getName(): String = "ToneFillGrid"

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

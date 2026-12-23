package com.tonefill

import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin

/**
 * The lines of Edge tone, in plain Kotlin with no Android classes so JUnit can run it on a computer. It copies edgeLines
 * of src/tone.ts and what it calls: addEdgeSolid, addEdgeStrokes, segmentDistance2 and dropShortMarks here, and the
 * patterns shared with Shape tone in ToneFillLines. The band it reads is ToneFillBand.Band. The order of the arithmetic
 * and of the random numbers is kept, so the same band and settings give the same lines. A change to a rule here needs the
 * same change in src/tone.ts, and the shared fixture (edge-lines-fixture.txt) tells which side moved.
 */
object ToneFillEdgeLines {
  /** TONE_CELL. */
  private const val TONE_CELL = 2.0
  /** EDGE_MIN_MARK_PX. */
  private const val MIN_MARK_PX = 4.0
  private const val SOLID_LINE_PX = 4.0
  private const val SOLID_PITCH_PX = 3.0
  private const val SOLID_EDGE_REACH_PX = 4
  private const val STROKE_SLANT_DEGREES = 25.0
  private const val STROKE_STEP_PX = 1.0
  private const val STROKE_MIN_GROWTH = 0.25
  private const val STROKE_WINDOW_MIN = 6.0
  private const val STROKE_WINDOW_MAX = 12.0
  private const val STROKE_PROBE_PX = 3.0
  private const val STROKE_NEIGHBOURS = 3.5
  private const val STROKE_CONVERGE = 0.7
  private const val STROKE_OTHER_LINE_PX = 0.75
  private const val STROKE_CAST_NEAR = 4.0
  private const val BUCKET = 16.0

  /** The choices of EdgeToneOptions. */
  class Options(val pattern: String, val angle: Int, val density: Double, val size: String, val hand: String, val towardLight: String)

  /** edgeLines: what fills the band with the chosen tone. */
  fun edgeLines(band: ToneFillBand.Band, options: Options): ArrayList<ToneFillLines.Line> {
    val out = ArrayList<ToneFillLines.Line>()
    if (options.pattern == "strokes") {
      addStrokes(band, options, out)
      return out
    }
    if (options.pattern == "solid") {
      addSolid(band, out)
      return out
    }
    val asTone = ToneFillLines.Options(options.pattern, options.angle, options.density, options.size, options.hand, options.towardLight, "none", "down", "", 0.0, null)
    val region = band.region()
    val share = ToneFillLines.Share { x, y -> band.share(x, y) }
    if (options.pattern == "along") {
      ToneFillLines.edgeAlong(region, asTone, share, band.hard, band.core, band.toLine, band.widthPx, out)
      return out
    }
    ToneFillLines.edgeStraight(region, asTone, share, band.hard, band.core, MIN_MARK_PX, out)
    if (options.pattern == "dots" || (options.towardLight == "breaksUp" && !band.hard)) {
      // Dots have no length; with Breaks up the short runs were left out as the lines were made, and the dashes stay.
      return out
    }
    ToneFillLines.dropShortMarks(out, 0, MIN_MARK_PX)
    return out
  }

  /** edgeBackgroundLines of src/plan.ts: the Solid lines under the tone, in the background's band. */
  fun backgroundLines(band: ToneFillBand.Band): ArrayList<ToneFillLines.Line> {
    val out = ArrayList<ToneFillLines.Line>()
    addSolid(band, out)
    return out
  }

  private fun straight(ax: Double, ay: Double, bx: Double, by: Double, width: Double): ToneFillLines.Line =
    ToneFillLines.Line(doubleArrayOf(ax, ay, bx, by), width, bent = false, closed = false)

  // ---- Solid: addEdgeSolid ------------------------------------------------------------------------------------------

  private fun addSolid(band: ToneFillBand.Band, out: ArrayList<ToneFillLines.Line>) {
    val region = band.region()
    val top = region.top.toDouble()
    val bottom = region.bottom.toDouble()
    val left = region.left.toDouble()
    val half = SOLID_LINE_PX / 2
    val offsets = ArrayList<Double>()
    var s = top + half
    while (s + half <= bottom) {
      offsets.add(s)
      s += SOLID_PITCH_PX
    }
    val inkEnds = if (offsets.isNotEmpty()) offsets[offsets.size - 1] + half else top
    if (inkEnds < bottom) {
      offsets.add(max(bottom - half, (top + bottom) / 2))
    }
    // Where the share reaches 0 between x `from` (in the band) and the pixel past it, or NaN to keep the end there.
    fun edgeOf(from: Double, step: Double, y: Double): Double {
      if (!band.open(from, y) || !(band.rawShare(from, y) > 0)) {
        return Double.NaN
      }
      var lo = from
      var hi = from + step
      var k = 0
      while (band.rawShare(hi, y) > 0) {
        if (k >= SOLID_EDGE_REACH_PX) {
          return Double.NaN
        }
        lo = hi
        hi += step
        k++
      }
      if (!band.open(hi, y)) {
        return Double.NaN
      }
      for (n in 0 until 8) {
        val mid = (lo + hi) / 2
        if (band.rawShare(mid, y) > 0) {
          lo = mid
        } else {
          hi = mid
        }
      }
      return (lo + hi) / 2
    }
    val samples = ceil((region.right - region.left).toDouble()).toInt()
    for (y in offsets) {
      var first = -1
      var last = -1
      val r = floor((y - region.originY) / TONE_CELL).toInt()
      for (j in 0..samples + 1) {
        // inCells; one step past the end closes the last run.
        val c = floor((left + j - region.originX) / TONE_CELL).toInt()
        val inBand = j <= samples && c >= 0 && r >= 0 && c < region.cols && r < region.rows && region.cells[r * region.cols + c].toInt() == 1
        if (inBand) {
          if (first < 0) {
            first = j
          }
          last = j
          continue
        }
        if (first >= 0) {
          val x0 = left + first
          val x1 = left + last
          val e0 = edgeOf(x0, -1.0, y)
          val e1 = edgeOf(x1, 1.0, y)
          val a = (if (e0.isNaN()) x0 else e0) + half
          val b = (if (e1.isNaN()) x1 else e1) - half
          if (b - a >= MIN_MARK_PX) {
            out.add(straight(a, y, b, y, SOLID_LINE_PX))
          }
        }
        first = -1
        last = -1
      }
    }
  }

  // ---- Strokes: addEdgeStrokes --------------------------------------------------------------------------------------

  private class Point(val x: Double, val y: Double)

  private class Station(val line: Int, val side: Int, val along: Double, val threshold: Double, val shift: Double, val turn: Double, val short: Double)

  private class Placed(val a: Point, val b: Point, val line: Int, val side: Int, val along: Double)

  private fun hypot(x: Double, y: Double): Double = ToneFillLines.jsHypot(x, y)

  /** segmentDistance2: the squared distance from p to the segment from a to b. */
  private fun segmentDistance2(p: Point, a: Point, b: Point): Double {
    val vx = b.x - a.x
    val vy = b.y - a.y
    val l2 = vx * vx + vy * vy
    var t = if (l2 > 0) ((p.x - a.x) * vx + (p.y - a.y) * vy) / l2 else 0.0
    t = if (t < 0) 0.0 else if (t > 1) 1.0 else t
    val dx = p.x - a.x - t * vx
    val dy = p.y - a.y - t * vy
    return dx * dx + dy * dy
  }

  /** A line by its length along it: cumulative lengths, and whether it closes on itself. */
  private class Path(stroke: ToneFillArea.Stroke) {
    val xy = stroke.xy
    val count = xy.size / 2
    val cum = DoubleArray(count).also {
      for (i in 1 until count) {
        it[i] = it[i - 1] + hypot(xy[2 * i] - xy[2 * i - 2], xy[2 * i + 1] - xy[2 * i - 1])
      }
    }
    val length = cum[count - 1]
    val closed = count > 2 && hypot(xy[0] - xy[2 * count - 2], xy[1] - xy[2 * count - 1]) < 1
    val half = stroke.widthPx / 2

    fun pointAt(along: Double): Point {
      var s = along
      if (closed && length > 0) {
        s = ((s % length) + length) % length
      }
      s = min(length, max(0.0, s))
      var lo = 0
      var hi = count - 1
      while (hi - lo > 1) {
        val mid = (lo + hi) / 2
        if (cum[mid] <= s) {
          lo = mid
        } else {
          hi = mid
        }
      }
      val piece = cum[hi] - cum[lo]
      val t = if (piece > 0) (s - cum[lo]) / piece else 0.0
      return Point(xy[2 * lo] + (xy[2 * hi] - xy[2 * lo]) * t, xy[2 * lo + 1] + (xy[2 * hi + 1] - xy[2 * lo + 1]) * t)
    }
  }

  private fun addStrokes(band: ToneFillBand.Band, options: Options, out: ArrayList<ToneFillLines.Line>) {
    val density = if (options.density.isFinite()) options.density else 0.0
    val coverage = min(1.0, max(0.1, density / 100))
    val width = ToneFillLines.lineWidth(options.size)
    val gap = width / coverage
    val halfGap = gap / 2
    val hand = ToneFillLines.handOf(options.hand)
    val seed = ToneFillLines.handSeed(band.region())
    val order = ToneFillLines.Random(seed)
    val jitter = ToneFillLines.Random(seed + 0x9e37)
    val span = min(STROKE_WINDOW_MAX, max(STROKE_WINDOW_MIN, gap))
    val paths = band.lines.map { Path(it) }

    // The stations, and each one's threshold and hand.
    val made = ArrayList<Station>()
    for ((k, path) in paths.withIndex()) {
      if (!(path.length > 0)) {
        continue
      }
      val alongs: DoubleArray
      if (path.closed) {
        val n = max(1, ToneFillLines.jsRound(path.length / gap).toInt())
        alongs = DoubleArray(n) { (path.length * it) / n }
      } else {
        val n = floor(path.length / gap).toInt() + 1
        val first = (path.length - (n - 1) * gap) / 2
        alongs = DoubleArray(n) { first + it * gap }
      }
      for (side in intArrayOf(1, -1)) {
        // The second side's stations sit half a gap further on, so with Both a stroke does not continue one across the line.
        val offset = if (side == 1) 0.0 else if (path.closed || alongs.size == 1) gap / 2 else if (alongs[0] > gap / 2) -gap / 2 else gap / 2
        val eighths = IntArray(8)
        for ((j, at) in alongs.withIndex()) {
          val along = at + offset
          if (!path.closed && (along < 0 || along > path.length)) {
            continue
          }
          if (j % 8 == 0) {
            for (i in 0..7) {
              eighths[i] = i
            }
            for (i in 7 downTo 1) {
              val swap = floor(order.next() * (i + 1)).toInt()
              val held = eighths[i]
              eighths[i] = eighths[swap]
              eighths[swap] = held
            }
          }
          val threshold = (eighths[j % 8] + order.next()) / 8
          val shift = (2 * jitter.next() - 1) * (if (hand != null) hand.shift * gap else 0.0)
          val turn = (2 * jitter.next() - 1) * (if (hand != null) (hand.turnDegrees * Math.PI) / 180 else 0.0)
          val short = jitter.next() * (hand?.shortPx ?: 0.0)
          made.add(Station(k, side, along, threshold, shift, turn, short))
        }
      }
    }
    // Longest first: a lower threshold lets a stroke run further.
    val stations = made.sortedBy { it.threshold }

    // The strokes placed so far, in buckets of the page, each stroke in every bucket within half a gap of it.
    val buckets = HashMap<Int, ArrayList<Placed>>()
    fun keyOf(c: Int, r: Int) = r * 100003 + c
    fun place(stroke: Placed) {
      val reach = max(halfGap, width)
      val c0 = floor((min(stroke.a.x, stroke.b.x) - reach) / BUCKET).toInt()
      val c1 = floor((max(stroke.a.x, stroke.b.x) + reach) / BUCKET).toInt()
      val r0 = floor((min(stroke.a.y, stroke.b.y) - reach) / BUCKET).toInt()
      val r1 = floor((max(stroke.a.y, stroke.b.y) + reach) / BUCKET).toInt()
      for (r in r0..r1) {
        for (c in c0..c1) {
          buckets.getOrPut(keyOf(c, r)) { ArrayList() }.add(stroke)
        }
      }
    }
    // Whether a stroke from this station, at p, comes too near a stroke already placed (see crowded in src/tone.ts).
    fun crowded(st: Station, start: Point, p: Point, nearStart: Boolean): Boolean {
      val list = buckets[keyOf(floor(p.x / BUCKET).toInt(), floor(p.y / BUCKET).toInt())] ?: return false
      for (other in list) {
        val near = other.line == st.line && abs(other.along - st.along) <= STROKE_NEIGHBOURS * gap
        if (near && other.side != st.side) {
          continue
        }
        val d2 = segmentDistance2(p, other.a, other.b)
        if (near) {
          val atStart = segmentDistance2(start, other.a, other.b)
          if (d2 < STROKE_CONVERGE * STROKE_CONVERGE * atStart) {
            return true
          }
          continue
        }
        val limit = if (nearStart) width / 2 else halfGap
        if (d2 < limit * limit) {
          return true
        }
      }
      return false
    }

    val turnOf = (STROKE_SLANT_DEGREES * Math.PI) / 180
    val maxSteps = ceil((2 * band.widthPx) / STROKE_STEP_PX).toInt() + 4
    for (st in stations) {
      val path = paths[st.line]
      val along = if (path.closed) st.along + st.shift else min(path.length, max(0.0, st.along + st.shift))
      val q = path.pointAt(along)
      val before = path.pointAt(if (path.closed) along - span else max(0.0, along - span))
      val after = path.pointAt(if (path.closed) along + span else min(path.length, along + span))
      val tx = after.x - before.x
      val ty = after.y - before.y
      val tl = hypot(tx, ty)
      if (!(tl > 1e-9)) {
        continue
      }
      // Straight away from the line on this side.
      val nx = (st.side * -ty) / tl
      val ny = (st.side * tx) / tl
      val probeX = q.x + nx * (path.half + STROKE_PROBE_PX)
      val probeY = q.y + ny * (path.half + STROKE_PROBE_PX)
      if (!(band.share(probeX, probeY) > 0)) {
        continue
      }
      if (band.castShadow) {
        // Cast: a stroke starts only in its own line's shadow, near the station.
        val by = band.castBy(probeX, probeY)
        if (by == null || by.line != st.line || hypot(by.x - q.x, by.y - q.y) > STROKE_CAST_NEAR * (path.half + STROKE_PROBE_PX)) {
          continue
        }
      }
      // The start: the edge of the ink, or the first spot past it with tone (white tone stops at the ink).
      var from = path.half
      var start = Point(q.x + nx * from, q.y + ny * from)
      while (!(band.share(start.x, start.y) > 0) && from < path.half + TONE_CELL + 1) {
        from += 0.5
        start = Point(q.x + nx * from, q.y + ny * from)
      }
      if (!(band.share(start.x, start.y) > 0) || band.distance(start.x, start.y) < from - STROKE_OTHER_LINE_PX) {
        continue
      }
      // The page's y runs down, so subtracting turns anticlockwise as seen on the page.
      val angle = atan2(ny, nx) - turnOf + st.turn
      val ux = cos(angle)
      val uy = sin(angle)
      if (band.core && band.share(start.x, start.y) < st.threshold) {
        // Core: a stroke whose threshold lies above the half tone at the line starts where the share first reaches it.
        var found: Point? = null
        var was = band.distance(start.x, start.y)
        for (k in 1..maxSteps) {
          val p = Point(start.x + ux * k * STROKE_STEP_PX, start.y + uy * k * STROKE_STEP_PX)
          val share = band.share(p.x, p.y)
          val d = band.distance(p.x, p.y)
          if (!(share > 0) || d < was + STROKE_MIN_GROWTH * STROKE_STEP_PX) {
            break
          }
          if (share >= st.threshold) {
            found = p
            break
          }
          was = d
        }
        start = found ?: continue
      }
      if (crowded(st, start, start, true)) {
        continue
      }
      var end = start
      var last = band.distance(start.x, start.y)
      // Cast: where the ray toward the light crosses the line, so the stroke ends where it leaves the shadow of this part.
      var crossing = if (band.castShadow) band.castBy(start.x, start.y) else null
      val castJump = STROKE_CAST_NEAR * (path.half + STROKE_PROBE_PX)
      for (k in 1..maxSteps) {
        val p = Point(start.x + ux * k * STROKE_STEP_PX, start.y + uy * k * STROKE_STEP_PX)
        val share = band.share(p.x, p.y)
        if (!(share > 0) || share < st.threshold) {
          break
        }
        if (band.castShadow) {
          val by = band.castBy(p.x, p.y)
          val held = crossing
          if (by == null || by.line != st.line || held == null || hypot(by.x - held.x, by.y - held.y) > castJump) {
            break
          }
          crossing = by
        }
        val d = band.distance(p.x, p.y)
        if (d < last + STROKE_MIN_GROWTH * STROKE_STEP_PX || crowded(st, start, p, k * STROKE_STEP_PX < halfGap)) {
          break
        }
        end = p
        last = d
      }
      val full = hypot(end.x - start.x, end.y - start.y)
      val length = full - min(st.short, full / 4)
      if (length < MIN_MARK_PX) {
        continue
      }
      val b = Point(start.x + ux * length, start.y + uy * length)
      out.add(straight(start.x, start.y, b.x, b.y, width))
      place(Placed(start, b, st.line, st.side, st.along))
    }
  }
}

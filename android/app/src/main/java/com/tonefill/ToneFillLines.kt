package com.tonefill

import kotlin.math.abs
import kotlin.math.atan
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tan

/**
 * The lines of Shape tone, and the patterns Edge tone shares with it (ToneFillEdgeLines has the rest), in plain Kotlin with no Android classes so JUnit can run it on a computer. It copies
 * toneLines of src/tone.ts and everything it calls, step by step, and the background's lines of src/plan.ts
 * (backgroundLines, shadeBackgroundLines). Each part names the JavaScript function it copies. The order of the
 * arithmetic and of the random numbers is kept, so the same area and settings give the same lines. A change to a rule
 * here needs the same change in src/tone.ts, and the shared fixture (lines-fixture.txt) tells which side moved.
 */
object ToneFillLines {
  private const val CELL = 2.0

  /** The choices of ToneOptions and its Fade, as src/tone.ts names them. profile: Fade.profile, or null when left out. */
  class Options(
    val pattern: String,
    val angle: Int,
    val density: Double,
    val size: String,
    val hand: String,
    val towardLight: String,
    val shape: String,
    val direction: String,
    val toward: String,
    val to: Double,
    val profile: Profile?,
  )

  /** ShadowProfile. */
  class Profile(val reach: Double, val hard: Boolean, val core: Boolean)

  /** Which background lines are wanted: none, the whole area in Solid, or under the shade only. */
  enum class Background { NONE, WHOLE, SHADE }

  /** ToneLine: xy holds x and y of each point. A straight mark (bent false) has two points, a and b. */
  class Line(val xy: DoubleArray, val width: Double, val bent: Boolean, val closed: Boolean)

  /** The measures of WallMeasures already worked out, per region, so a tap does not measure the walls again. */
  class Measures {
    internal val walls = HashMap<ToneFillArea.Region, WallMeasures>()
  }

  // ---- The constants of src/tone.ts ---------------------------------------------------------------------------------
  private const val CORE_DARK_FROM = 0.68
  private const val CORE_HALF_TO = 0.48
  private const val CORE_HALF_SHARE = 0.5
  private const val CORE_SOFT_END = 1.25
  private const val MIN_RUN_PX = 3
  private const val MIN_LEFT_PX = 1
  private const val FADE_STOP = 0.04
  private val FADE_ORDER = intArrayOf(0, 4, 2, 6, 1, 5, 3, 7)
  private const val MIN_DOT_PX = 1.5
  private const val MAX_DOT_SHARE = 1.1
  private val DOT_SHRINK = doubleArrayOf(1.0, 0.75, 0.5)
  private const val DOT_FIT_SHARE = 0.85
  private val DOT_FIT_X = DoubleArray(8) { cos((it * Math.PI) / 4) }
  private val DOT_FIT_Y = DoubleArray(8) { sin((it * Math.PI) / 4) }
  private val HALF_ROOT_2 = sqrt(0.5)
  private const val STROKE_SHORTEST = 50.0
  private const val STROKE_LONGEST = 120.0
  private const val STROKE_JOIN_MIN = -2.0
  private const val STROKE_JOIN_MAX = 3.0
  private const val STROKE_SIDE_PX = 1.2
  private const val BREAK_ZONE = 0.25
  private const val DOTS_FROM = 0.6
  private const val DOT_LENGTH_PX = 1.0
  private val LAYER_TURNS = intArrayOf(0, 90, 45, 135)
  private val LAYER_FROM = doubleArrayOf(0.05, 0.4, 0.65, 0.85)
  private const val SOLID_LINE_PX = 4.0
  private const val SOLID_PITCH_PX = 3.0
  private const val THIN_TOLERANCE_PX = 0.5
  private const val ASCENT_SHARE = 0.4
  private const val SHADE_EDGE_HALVINGS = 8
  private const val SHADE_REACH_PX = 1.0
  private const val SHADE_GAP_PX = SOLID_LINE_PX
  private const val BREAKING: Byte = 1
  private const val SOLID: Byte = 2

  internal fun lineWidth(size: String): Double = when (size) { "medium" -> 2.0; "coarse" -> 4.0; else -> 1.0 }
  private fun dotPitch(size: String): Double = when (size) { "medium" -> 16.0; "coarse" -> 24.0; else -> 10.0 }
  private fun dashLongest(width: Double): Double = 3 * width + 6

  /** HandAmounts and HAND_AMOUNTS. */
  internal class Hand(
    val shift: Double,
    val turnDegrees: Double,
    val turnShare: Double,
    val shortPx: Double,
    val strokes: Boolean,
    val dotShift: Double,
    val dotSize: Double,
    val layerEnd: Double,
  )
  private val STEADY = Hand(0.25, 2.0, 0.4, 6.0, false, 0.15, 0.2, 0.06)
  private val LOOSE = Hand(0.35, 3.5, 0.6, 12.0, true, 0.25, 0.3, 0.1)

  /** Math.round of JavaScript: halves go up, also for negative numbers. */
  internal fun jsRound(x: Double): Double {
    val f = floor(x)
    return if (x - f >= 0.5) f + 1 else f
  }

  /**
   * Math.hypot of JavaScript for two numbers: scaled by the larger one, then the square root of the sum. Java's own
   * hypot can differ in the last bit, which could turn a tie in thinOpen the other way.
   */
  internal fun jsHypot(x: Double, y: Double): Double {
    val ax = abs(x)
    val ay = abs(y)
    val big = if (ax > ay) ax else ay
    if (big == 0.0) {
      return 0.0
    }
    var sum = 0.0
    var compensation = 0.0
    for (v in 0..1) {
      val n = (if (v == 0) ax else ay) / big
      val summand = n * n - compensation
      val preliminary = sum + summand
      compensation = preliminary - sum - summand
      sum = preliminary
    }
    return sqrt(sum) * big
  }

  // ---- toneLines ----------------------------------------------------------------------------------------------------

  /** toneLines: what fills the region with the chosen tone. */
  fun toneLines(region: ToneFillArea.Region, options: Options, measures: Measures = Measures()): ArrayList<Line> {
    val out = ArrayList<Line>()
    addToneLines(region, options, measures, out)
    return out
  }

  private fun addToneLines(region: ToneFillArea.Region, options: Options, measures: Measures, out: ArrayList<Line>) {
    val parts = region.parts
    if (parts != null) {
      // Inner shapes Each: every area is filled by itself, with its own fade and its own walls.
      for (part in parts) {
        addToneLines(part, options, measures, out)
      }
      return
    }
    if (options.pattern != "along") {
      straightMarks(region, options, measures, out)
      return
    }
    val density = if (options.density.isFinite()) options.density else 0.0
    val coverage = min(1.0, max(0.1, density / 100))
    val field = fadeField(region, options, measures)
    val to = if (field != null) min(1.0, max(0.0, if (options.to.isFinite()) options.to / 100 else 0.0)) else coverage
    addAlongLines(region, coverage, to, lineWidth(options.size), field, measures, out, styleOf(region, options, field))
  }

  /** straightMarks: every pattern but Along. */
  private fun straightMarks(region: ToneFillArea.Region, options: Options, measures: Measures, out: ArrayList<Line>) {
    if (options.pattern == "solid") {
      addSolid(region, out)
      return
    }
    val density = if (options.density.isFinite()) options.density else 0.0
    val coverage = min(1.0, max(0.1, density / 100))
    val field = fadeField(region, options, measures)
    val to = if (field != null) min(1.0, max(0.0, if (options.to.isFinite()) options.to / 100 else 0.0)) else coverage
    drawStraight(region, options, coverage, to, field, styleOf(region, options, field), out)
  }

  /** The patterns of straightMarks once the fade, its end and the Hand are known; Solid is not among them. */
  private fun drawStraight(region: ToneFillArea.Region, options: Options, coverage: Double, to: Double, field: Field?, style: Style?, out: ArrayList<Line>) {
    if (options.pattern == "dots") {
      addDots(region, options.angle, coverage, to, dotPitch(options.size), field, out, style)
      return
    }
    val width = lineWidth(options.size)
    if (options.pattern == "crossed") {
      // Two sets that each cover this share cover the chosen share together, counting the crossings once.
      val each = { share: Double -> 1 - sqrt(1 - share) }
      addLineSet(region, options.angle, each(coverage), each(to), width, field, out, style)
      addLineSet(region, (options.angle + 90) % 180, each(coverage), each(to), width, field, out, style)
    } else if (options.pattern == "layered") {
      addLayers(region, options.angle, coverage, to, width, field, out, style)
    } else {
      addLineSet(region, options.angle, coverage, to, width, field, out, style)
    }
  }

  // ---- Edge tone: what edgeLines takes from straightMarks and traceAlong --------------------------------------------

  /** A share of a page point, without boxing the numbers. */
  internal fun interface Share {
    fun at(x: Double, y: Double): Double
  }

  /** edgeLines' profile and fade field: the band's share is the fade. */
  private fun edgeField(share: Share, hard: Boolean, core: Boolean): Field {
    val profile = Profile(1.0, hard, core)
    return if (!hard && !core) Field(share) else Field(share, hard = hard, flatShares = flatSharesOf(profile))
  }

  /**
   * straightMarks with `edge`: Lines, Crossed, Dots and Layered of Edge tone. The tone fades to paper, and a whole run
   * shorter than minMark is left out where Hand or Breaks up walks it. Returns whether the field is Hard.
   */
  internal fun edgeStraight(region: ToneFillArea.Region, options: Options, share: Share, hard: Boolean, core: Boolean, minMark: Double, out: ArrayList<Line>) {
    val density = if (options.density.isFinite()) options.density else 0.0
    val coverage = min(1.0, max(0.1, density / 100))
    val field = edgeField(share, hard, core)
    val style = styleOf(region, options, field)
    style?.minMark = minMark
    drawStraight(region, options, coverage, 0.0, field, style, out)
  }

  /**
   * edgeLines' Along: the level lines of the distance to the lines (value, on the band's own grid), fading to paper.
   */
  internal fun edgeAlong(region: ToneFillArea.Region, options: Options, share: Share, hard: Boolean, core: Boolean, value: DoubleArray, deepest: Double, out: ArrayList<Line>) {
    val density = if (options.density.isFinite()) options.density else 0.0
    val coverage = min(1.0, max(0.1, density / 100))
    val field = edgeField(share, hard, core)
    val grid = Grid(region.cols, region.rows, region.originX.toDouble(), region.originY.toDouble())
    traceAlong(grid, value, deepest, coverage, 0.0, lineWidth(options.size), field, out, styleOf(region, options, field))
  }

  // ---- Hand: handSeed, seededRandom, styleOf ------------------------------------------------------------------------

  /** handSeed. The number of filled cells is region.count. */
  internal fun handSeed(region: ToneFillArea.Region): Int {
    var h = 0x811c9dc5.toInt()
    for (v in intArrayOf(region.left, region.top, region.right, region.bottom, region.count)) {
      h = (h xor v) * 0x01000193
    }
    return h
  }

  /** seededRandom (mulberry32). */
  internal class Random(seed: Int) {
    private var a = seed

    fun next(): Double {
      a += 0x6d2b79f5
      var t = a
      t = (t xor (t ushr 15)) * (t or 1)
      t = t xor (t + (t xor (t ushr 7)) * (t or 61))
      return ((t xor (t ushr 14)).toLong() and 0xffffffffL) / 4294967296.0
    }
  }

  /** minMark: only Edge tone sets it (straightMarks); 0 leaves every run in. */
  private class Style(val hand: Hand?, val breaks: Boolean, val random: Random, val flat: Test?, var minMark: Double = 0.0)

  /** A yes-or-no about a page point, without boxing the numbers. */
  private fun interface Test {
    fun at(x: Double, y: Double): Boolean
  }

  /** handAmounts of a Hand, or null for Even. */
  internal fun handOf(name: String): Hand? = when (name) { "steady" -> STEADY; "loose" -> LOOSE; else -> null }

  /** styleOf: null when Hand is Even and "Toward the light" changes nothing. */
  private fun styleOf(region: ToneFillArea.Region, options: Options, field: Field?): Style? {
    val hand = handOf(options.hand)
    val breaks = options.towardLight == "breaksUp" && field != null && !field.hard
    if (hand == null && !breaks) {
      return null
    }
    val flats = field?.flatShares
    val flat = if (breaks && flats != null) Test { x, y -> val s = field.share.at(x, y); flats.any { it == s } } else null
    return Style(hand, breaks, Random(handSeed(region)), flat)
  }

  // ---- The profile: isPlainProfile, profileShare, reachOf -----------------------------------------------------------

  /** profileOf: the profile a fade is shaped by, or null for a fade as it always was. */
  private fun profileOf(options: Options): Profile? {
    val p = options.profile ?: return null
    return if (!(p.reach < 1) && !p.hard && !p.core) null else p
  }

  /** reachOf. */
  private fun reachOf(profile: Profile): Double = if (profile.reach.isFinite() && profile.reach > 0) profile.reach else 1.0

  /** profileShare. */
  private fun profileShare(s: Double, profile: Profile): Double {
    val r = reachOf(profile)
    val at = if (s > 0) s else 0.0
    if (!profile.core) {
      if (profile.hard) {
        return if (at < r) 1.0 else 0.0
      }
      val share = 1 - at / r
      return if (share > 0) share else 0.0
    }
    if (profile.hard) {
      return if (at >= r) 0.0 else if (at > CORE_DARK_FROM * r) 1.0 else CORE_HALF_SHARE
    }
    if (at <= CORE_HALF_TO * r) {
      return CORE_HALF_SHARE
    }
    if (at < CORE_DARK_FROM * r) {
      return CORE_HALF_SHARE + ((1 - CORE_HALF_SHARE) * (at - CORE_HALF_TO * r)) / ((CORE_DARK_FROM - CORE_HALF_TO) * r)
    }
    if (at <= r) {
      return 1.0
    }
    val share = (CORE_SOFT_END * r - at) / ((CORE_SOFT_END - 1) * r)
    return if (share > 0) share else 0.0
  }

  // ---- The fades: fadeField, wallField and the measures of the walls ------------------------------------------------

  /** A stretch of a straight or mirrored fade along its axis. prefer is NaN when no end is named. */
  private class Piece(val from: Double, val to: Double, val prefer: Double = Double.NaN)

  /** FadeField. */
  private class Field(
    val share: Share,
    val hasAxis: Boolean = false,
    val axisX: Double = 0.0,
    val axisY: Double = 0.0,
    val pieces: List<Piece> = emptyList(),
    val hard: Boolean = false,
    val flatShares: DoubleArray? = null,
  )

  /** flatSharesOf. */
  private fun flatSharesOf(profile: Profile): DoubleArray =
    if (profile.core) doubleArrayOf(0.0, CORE_HALF_SHARE, 1.0) else doubleArrayOf(0.0, 1.0)

  /** The arrows of FADE_AXIS as x and y; a name that is none of them is null. */
  private fun fadeAxis(direction: String): Pair<Double, Double>? = when (direction) {
    "right" -> Pair(1.0, 0.0)
    "left" -> Pair(-1.0, 0.0)
    "down" -> Pair(0.0, 1.0)
    "up" -> Pair(0.0, -1.0)
    "downRight" -> Pair(HALF_ROOT_2, HALF_ROOT_2)
    "downLeft" -> Pair(-HALF_ROOT_2, HALF_ROOT_2)
    "upRight" -> Pair(HALF_ROOT_2, -HALF_ROOT_2)
    "upLeft" -> Pair(-HALF_ROOT_2, -HALF_ROOT_2)
    else -> null
  }

  /** forEachRowSpan: the outermost filled cells of each row, as page values. */
  private inline fun forEachRowSpan(region: ToneFillArea.Region, visit: (Double, Double, Double, Double) -> Unit) {
    val cols = region.cols
    val cells = region.cells
    for (r in 0 until region.rows) {
      val base = r * cols
      var first = 0
      while (first < cols && cells[base + first].toInt() != 1) {
        first++
      }
      if (first == cols) {
        continue
      }
      var last = cols - 1
      while (cells[base + last].toInt() != 1) {
        last--
      }
      visit(region.originX + first * CELL, region.originX + (last + 1) * CELL, region.originY + r * CELL, region.originY + (r + 1) * CELL)
    }
  }

  /** fadeField: null for an even tone. */
  private fun fadeField(region: ToneFillArea.Region, options: Options, measures: Measures): Field? {
    if (options.shape == "none") {
      return null
    }
    val middle = options.toward == "middle"
    if (options.shape == "round") {
      val cx = (region.left + region.right) / 2.0
      val cy = (region.top + region.bottom) / 2.0
      val halfWidth = max(1e-9, (region.right - region.left) / 2.0)
      val halfHeight = max(1e-9, (region.bottom - region.top) / 2.0)
      val distance = Share { x, y -> jsHypot((x - cx) / halfWidth, (y - cy) / halfHeight) }
      var far = 0.0
      forEachRowSpan(region) { left, right, top, bottom ->
        far = max(far, max(distance.at(left, top), max(distance.at(left, bottom), max(distance.at(right, top), distance.at(right, bottom)))))
      }
      if (!(far > 0)) {
        return null
      }
      val reached = far
      val outward = Share { x, y -> min(1.0, distance.at(x, y) / reached) }
      val profile = profileOf(options)
      if (profile != null) {
        val share = if (middle) Share { x, y -> profileShare(1 - outward.at(x, y), profile) } else Share { x, y -> profileShare(outward.at(x, y), profile) }
        return Field(share, hard = profile.hard, flatShares = flatSharesOf(profile))
      }
      return Field(if (middle) outward else Share { x, y -> 1 - outward.at(x, y) })
    }
    if (options.shape == "outline" || options.shape == "lit") {
      return wallField(region, options, measures)
    }
    val (ax, ay) = fadeAxis(options.direction) ?: Pair(0.0, 1.0)
    var lo = Double.POSITIVE_INFINITY
    var hi = Double.NEGATIVE_INFINITY
    forEachRowSpan(region) { left, right, top, bottom ->
      for (i in 0..3) {
        val v = (if (i < 2) left else right) * ax + (if (i % 2 == 0) top else bottom) * ay
        lo = min(lo, v)
        hi = max(hi, v)
      }
    }
    if (!(hi > lo)) {
      return null
    }
    val from = lo
    val upTo = hi
    val length = upTo - from
    // 1 at the side the fade starts from, 0 at the side the direction names.
    val straight = Share { x, y -> min(1.0, max(0.0, (upTo - (x * ax + y * ay)) / length)) }
    if (options.shape == "straight") {
      val profile = profileOf(options) ?: return Field(straight, true, ax, ay, listOf(Piece(from, upTo)))
      val share = Share { x, y -> profileShare(1 - straight.at(x, y), profile) }
      val split = from + CORE_DARK_FROM * reachOf(profile) * length
      val pieces = if (profile.core && split < upTo) listOf(Piece(from, split, split), Piece(split, upTo, split)) else listOf(Piece(from, upTo))
      return Field(share, true, ax, ay, pieces, profile.hard, flatSharesOf(profile))
    }
    // Mirrored: 0 at both sides and 1 on the middle line, or the other way round.
    val fromMiddle = Share { x, y -> abs(2 * straight.at(x, y) - 1) }
    val half = (from + upTo) / 2
    val share = if (middle) fromMiddle else Share { x, y -> 1 - fromMiddle.at(x, y) }
    return Field(share, true, ax, ay, listOf(Piece(from, half), Piece(half, upTo)))
  }

  /** WallMeasures. */
  internal class WallMeasures(val toWall: DoubleArray, val halfWidth: DoubleArray) {
    val against = HashMap<String, DoubleArray>()
  }

  /** wallMeasuresOf: worked out once per region and kept. */
  private fun wallMeasuresOf(region: ToneFillArea.Region, measures: Measures): WallMeasures =
    measures.walls.getOrPut(region) {
      val wallCell = IntArray(region.cols * region.rows)
      val toWall = distanceToWall(region, wallCell)
      WallMeasures(toWall, localHalfWidth(region, toWall, wallCell))
    }

  /** The workspace of lowestParabolas. */
  private class Scratch(longest: Int) {
    val at = IntArray(longest)
    val value = DoubleArray(longest)
    val from = DoubleArray(longest)
  }

  /** distanceToWall: gives toWall and fills wallCell. */
  private fun distanceToWall(region: ToneFillArea.Region, wallCell: IntArray): DoubleArray {
    val cols = region.cols
    val rows = region.rows
    val cells = region.cells
    val far = Double.POSITIVE_INFINITY
    val longest = max(cols, rows) + 2
    val f = DoubleArray(longest)
    val d = DoubleArray(longest)
    val site = IntArray(longest)
    val scratch = Scratch(longest)
    val down = DoubleArray(cols * rows)
    val downRow = IntArray(cols * rows)
    for (c in 0 until cols) {
      for (r in 0 until rows) {
        f[r] = if (cells[r * cols + c].toInt() == 1) far else 0.0
      }
      lowestParabolas(f, rows, d, site, scratch)
      for (r in 0 until rows) {
        down[r * cols + c] = d[r]
        downRow[r * cols + c] = site[r]
      }
    }
    val toWall = DoubleArray(cols * rows)
    for (r in 0 until rows) {
      val base = r * cols
      for (c in 0 until cols) {
        f[c] = down[base + c]
      }
      lowestParabolas(f, cols, d, site, scratch)
      for (c in 0 until cols) {
        if (cells[base + c].toInt() != 1) {
          continue
        }
        val wallCol = site[c]
        val wallRow = if (wallCol < 0 || wallCol >= cols) r else downRow[base + wallCol]
        toWall[base + c] = sqrt(d[c]) * CELL
        wallCell[base + c] = (wallRow + 1) * (cols + 2) + (wallCol + 1)
      }
    }
    return toWall
  }

  /** lowestParabolas. */
  private fun lowestParabolas(f: DoubleArray, n: Int, out: DoubleArray, site: IntArray, scratch: Scratch) {
    val at = scratch.at
    val value = scratch.value
    val from = scratch.from
    val far = Double.POSITIVE_INFINITY
    var k = -1
    for (p in -1..n) {
      val fp = if (p < 0 || p == n) 0.0 else f[p]
      if (fp == far) {
        continue
      }
      var start = -far
      while (k >= 0) {
        start = (fp + p.toDouble() * p - (value[k] + at[k].toDouble() * at[k])) / (2.0 * (p - at[k]))
        if (start > from[k]) {
          break
        }
        k--
        start = -far
      }
      k++
      at[k] = p
      value[k] = fp
      from[k] = start
    }
    var j = 0
    for (q in 0 until n) {
      while (j < k && from[j + 1] <= q) {
        j++
      }
      out[q] = (q - at[j]).toDouble() * (q - at[j]) + value[j]
      site[q] = at[j]
    }
  }

  /** localHalfWidth. */
  private fun localHalfWidth(region: ToneFillArea.Region, toWall: DoubleArray, wallCell: IntArray): DoubleArray {
    val cols = region.cols
    val rows = region.rows
    val cells = region.cells
    val total = cells.size
    fun bucketOf(i: Int): Int = floor((toWall[i] / CELL) * 4).toInt()
    var top = 0
    for (i in 0 until total) {
      if (cells[i].toInt() == 1) {
        top = max(top, bucketOf(i))
      }
    }
    val starts = IntArray(top + 2)
    for (i in 0 until total) {
      if (cells[i].toInt() == 1) {
        starts[top - bucketOf(i) + 1]++
      }
    }
    for (b in 1 until starts.size) {
      starts[b] += starts[b - 1]
    }
    val order = IntArray(starts[starts.size - 1])
    for (i in 0 until total) {
      if (cells[i].toInt() == 1) {
        order[starts[top - bucketOf(i)]++] = i
      }
    }

    val half = DoubleArray(total)
    val wide = cols + 2
    for (i in order) {
      val c = i % cols
      val r = (i - c) / cols
      val wc = (wallCell[i] % wide) - 1
      val wr = wallCell[i] / wide - 1
      val away = jsHypot((c - wc).toDouble(), (r - wr).toDouble())
      val dc = jsRound((c - wc) / away).toInt()
      val dr = jsRound((r - wr) / away).toInt()
      var next = -1
      for (turn in 0 until 3) {
        val sc = if (turn == 0) dc else if (turn == 1) Integer.signum(dc - dr) else Integer.signum(dc + dr)
        val sr = if (turn == 0) dr else if (turn == 1) Integer.signum(dr + dc) else Integer.signum(dr - dc)
        val nc = c + sc
        val nr = r + sr
        val at = nr * cols + nc
        val inside = nc >= 0 && nr >= 0 && nc < cols && nr < rows && cells[at].toInt() == 1
        if (inside && toWall[at] - toWall[i] >= ASCENT_SHARE * jsHypot(sc.toDouble(), sr.toDouble()) * CELL) {
          next = at
          break
        }
        val alongWall = inside && abs((wallCell[at] % wide) - 1 - wc) <= 2 && abs(wallCell[at] / wide - 1 - wr) <= 2
        if (turn == 0 && !alongWall) {
          break
        }
      }
      half[i] = if (next >= 0) max(half[next], toWall[i]) else toWall[i]
    }
    return half
  }

  /** distanceAlong: one pass over the grid for one direction of travel. */
  private fun distanceAlong(region: ToneFillArea.Region, vx: Double, vy: Double): DoubleArray {
    val cols = region.cols
    val rows = region.rows
    val cells = region.cells
    val sc = jsRound(vx * 2).toInt().let { Integer.signum(it) }
    val sr = jsRound(vy * 2).toInt().let { Integer.signum(it) }
    val step = CELL * jsHypot(sc.toDouble(), sr.toDouble())
    val out = DoubleArray(cols * rows)
    for (k in 0 until rows) {
      val r = if (sr > 0) rows - 1 - k else k
      for (m in 0 until cols) {
        val c = if (sc > 0) cols - 1 - m else m
        val i = r * cols + c
        if (cells[i].toInt() != 1) {
          continue
        }
        val nc = c + sc
        val nr = r + sr
        val ahead = nc >= 0 && nr >= 0 && nc < cols && nr < rows && cells[nr * cols + nc].toInt() == 1
        out[i] = if (ahead) out[nr * cols + nc] + step else step / 2
      }
    }
    return out
  }

  private fun valueAt(values: DoubleArray, cols: Int, rows: Int, c: Int, r: Int): Double =
    if (c < 0 || r < 0 || c >= cols || r >= rows) 0.0 else values[r * cols + c]

  /** wallField: an Outline or Lit fade. */
  private fun wallField(region: ToneFillArea.Region, options: Options, measures: Measures): Field {
    val walls = wallMeasuresOf(region, measures)
    val cols = region.cols
    val rows = region.rows
    val originX = region.originX.toDouble()
    val originY = region.originY.toDouble()
    val halfCell = CELL / 2
    val toWallAt = Share { x, y ->
      val fx = (x - originX) / CELL - 0.5
      val fy = (y - originY) / CELL - 0.5
      val c = floor(fx).toInt()
      val r = floor(fy).toInt()
      val tx = fx - c
      val ty = fy - r
      val t = walls.toWall
      val top = valueAt(t, cols, rows, c, r) * (1 - tx) + valueAt(t, cols, rows, c + 1, r) * tx
      val bottom = valueAt(t, cols, rows, c, r + 1) * (1 - tx) + valueAt(t, cols, rows, c + 1, r + 1) * tx
      max(0.0, top * (1 - ty) + bottom * ty - halfCell)
    }
    val halfWidthAt = Share { x, y ->
      max(halfCell, valueAt(walls.halfWidth, cols, rows, floor((x - originX) / CELL).toInt(), floor((y - originY) / CELL).toInt()) - halfCell)
    }

    val profile = profileOf(options)
    val hard = profile?.hard ?: false
    val flats = profile?.let { flatSharesOf(it) }

    if (options.shape == "outline") {
      val middle = options.toward == "middle"
      val fromWall = Share { x, y -> min(1.0, toWallAt.at(x, y) / halfWidthAt.at(x, y)) }
      val share = if (profile != null) {
        if (middle) Share { x, y -> profileShare(fromWall.at(x, y), profile) } else Share { x, y -> profileShare(1 - fromWall.at(x, y), profile) }
      } else {
        if (middle) Share { x, y -> 1 - fromWall.at(x, y) } else fromWall
      }
      return Field(share, hard = hard, flatShares = flats)
    }

    // Lit: away from the light is against the arrow.
    val direction = if (fadeAxis(options.direction) != null) options.direction else "down"
    val toward = fadeAxis(direction)!!
    val vx = -toward.first
    val vy = -toward.second
    val ahead = walls.against.getOrPut(direction) { distanceAlong(region, vx, vy) }
    val halfWidth = walls.halfWidth
    val share = Share { x, y ->
      val c = floor((x - originX) / CELL).toInt()
      val r = floor((y - originY) / CELL).toInt()
      val i = if (c < 0 || r < 0 || c >= cols || r >= rows) -1 else r * cols + c
      val cx = originX + (c + 0.5) * CELL
      val cy = originY + (r + 0.5) * CELL
      val n = max(0.0, (if (i < 0) 0.0 else ahead[i]) + (cx - x) * vx + (cy - y) * vy)
      val s = min(1.0, n / (2 * max(halfCell, (if (i < 0) 0.0 else halfWidth[i]) - halfCell)))
      if (profile != null) profileShare(s, profile) else 1 - s
    }
    return Field(share, hard = hard, flatShares = flats)
  }

  // ---- Straight lines: inCells, walkLines, addLineSet, addLayers, addSolid ------------------------------------------

  /** inCells. */
  private fun inCells(region: ToneFillArea.Region, x: Double, y: Double): Boolean {
    val c = floor((x - region.originX) / CELL).toInt()
    val r = floor((y - region.originY) / CELL).toInt()
    return c >= 0 && r >= 0 && c < region.cols && r < region.rows && region.cells[r * region.cols + c].toInt() == 1
  }

  /** spanAlong: the smallest and largest (corner . axis) over the bounds, from (ox, oy). */
  private fun spanAlong(region: ToneFillArea.Region, axisX: Double, axisY: Double, ox: Double, oy: Double): Pair<Double, Double> {
    var lo = Double.POSITIVE_INFINITY
    var hi = Double.NEGATIVE_INFINITY
    for (i in 0..3) {
      val x = (if (i < 2) region.left else region.right).toDouble()
      val y = (if (i % 2 == 0) region.top else region.bottom).toDouble()
      val v = (x - ox) * axisX + (y - oy) * axisY
      lo = min(lo, v)
      hi = max(hi, v)
    }
    return Pair(lo, hi)
  }

  /** DIRECTION. */
  private fun directionOf(angle: Int): Pair<Double, Double> = when (angle) {
    45 -> Pair(HALF_ROOT_2, -HALF_ROOT_2)
    90 -> Pair(0.0, -1.0)
    135 -> Pair(-HALF_ROOT_2, -HALF_ROOT_2)
    else -> Pair(1.0, 0.0)
  }

  private fun straight(ax: Double, ay: Double, bx: Double, by: Double, width: Double): Line =
    Line(doubleArrayOf(ax, ay, bx, by), width, bent = false, closed = false)

  /** Whether line k keeps the point. */
  private fun interface Keep {
    fun at(k: Int, x: Double, y: Double): Boolean
  }

  /** walkLines. */
  private fun walkLines(region: ToneFillArea.Region, dx: Double, dy: Double, offsets: DoubleArray, width: Double, keep: Keep?, out: ArrayList<Line>) {
    val nx = -dy
    val ny = dx
    val (lo, hi) = spanAlong(region, dx, dy, 0.0, 0.0)
    val samples = ceil(hi - lo).toInt()
    for (k in offsets.indices) {
      val s = offsets[k]
      val sx = s * nx
      val sy = s * ny
      var first = -1
      var last = -1
      for (j in 0..samples + 1) {
        val t = lo + j
        val x = sx + t * dx
        val y = sy + t * dy
        if (j <= samples && inCells(region, x, y) && (keep == null || keep.at(k, x, y))) {
          if (first < 0) {
            first = j
          }
          last = j
        } else {
          if (first >= 0 && last - first >= MIN_RUN_PX && last - first - width >= MIN_LEFT_PX) {
            val t0 = lo + first + width / 2
            val t1 = lo + last - width / 2
            out.add(straight(sx + t0 * dx, sy + t0 * dy, sx + t1 * dx, sy + t1 * dy, width))
          }
          first = -1
          last = -1
        }
      }
    }
  }

  private class Offset(val s: Double, val threshold: Double)

  /** addLineSet: one set of parallel lines. */
  private fun addLineSet(region: ToneFillArea.Region, angle: Int, coverage: Double, to: Double, width: Double, field: Field?, out: ArrayList<Line>, style: Style?) {
    val (dx, dy) = directionOf(angle)
    val nx = -dy
    val ny = dx
    val (acrossLo, acrossHi) = spanAlong(region, nx, ny, 0.0, 0.0)
    fun inkAt(f: Double): Double = to + (coverage - to) * f
    val darkest = max(coverage, to)

    var lines = ArrayList<Offset>()
    val turn = if (field != null && field.hasAxis) nx * field.axisX + ny * field.axisY else 0.0
    if (field != null && abs(abs(turn) - 1) < 1e-9) {
      val sign = if (turn > 0) 1.0 else -1.0
      fun inkOfLine(s: Double): Double = inkAt(field.share.at(s * nx, s * ny))
      for (piece in field.pieces) {
        val s0 = min(piece.from * sign, piece.to * sign)
        val s1 = max(piece.from * sign, piece.to * sign)
        val ink0 = inkOfLine(s0)
        val ink1 = inkOfLine(s1)
        val prefer = piece.prefer
        val step = if (ink0 > ink1 || (ink0 == ink1 && (prefer.isNaN() || abs(prefer * sign - s0) <= abs(prefer * sign - s1)))) 1.0 else -1.0
        val start = if (step > 0) s0 else s1
        val first = inkOfLine(start)
        if (first < FADE_STOP) {
          continue
        }
        val earlier = lines.size
        var s = start + (step * (width / first)) / 2
        while (s >= s0 && s <= s1) {
          val ink = inkOfLine(s)
          if (ink < FADE_STOP) {
            break
          }
          var crowded = false
          for (k in 0 until earlier) {
            if (abs(lines[k].s - s) < (0.5 * width) / ink) {
              crowded = true
              break
            }
          }
          if (!crowded) {
            lines.add(Offset(s, 0.0))
          }
          s += (step * width) / ink
        }
      }
      // Every threshold here is 0, so sorting the lines sorts the offsets alone.
      lines = ArrayList(lines.sortedBy { it.s })
    } else {
      val base = width / darkest
      var k = 0
      while (acrossLo + base * (k + 0.5) <= acrossHi) {
        lines.add(Offset(acrossLo + base * (k + 0.5), if (field != null) (FADE_ORDER[k % 8] + 0.5) / 8 else 0.0))
        k++
      }
    }
    val offsets = DoubleArray(lines.size) { lines[it].s }
    val thresholds = DoubleArray(lines.size) { lines[it].threshold }

    if (style == null) {
      val keep = if (field == null) null else Keep { k, x, y -> thresholds[k] == 0.0 || inkAt(field.share.at(x, y)) >= thresholds[k] * darkest }
      walkLines(region, dx, dy, offsets, width, keep, out)
      return
    }
    val inkOf = if (field != null) Share { x, y -> inkAt(field.share.at(x, y)) } else null
    val cuts = DoubleArray(thresholds.size) { thresholds[it] * darkest }
    walkStyledLines(region, dx, dy, offsets, cuts, width, width / darkest, BREAK_ZONE * darkest, inkOf, style, out)
  }

  /** addLayers: the Layered pattern. */
  private fun addLayers(region: ToneFillArea.Region, angle: Int, coverage: Double, to: Double, width: Double, field: Field?, out: ArrayList<Line>, style: Style?) {
    val darkest = max(coverage, to)
    val sets = LAYER_FROM.count { it <= darkest + 1e-9 }
    if (sets == 0) {
      return
    }
    val each = 1 - (1 - darkest).pow(1.0 / sets)
    val gap = width / each
    val inkOf = if (field != null) Share { x, y -> to + (coverage - to) * field.share.at(x, y) } else null
    for (k in 0 until sets) {
      val (dx, dy) = directionOf((angle + LAYER_TURNS[k]) % 180)
      val (acrossLo, acrossHi) = spanAlong(region, -dy, dx, 0.0, 0.0)
      var lines = 0
      while (acrossLo + gap * (lines + 0.5) <= acrossHi) {
        lines++
      }
      val offsets = DoubleArray(lines) { acrossLo + gap * (it + 0.5) }
      val from = if (inkOf != null) LAYER_FROM[k] else 0.0
      if (style == null) {
        walkLines(region, dx, dy, offsets, width, if (inkOf != null) Keep { _, x, y -> inkOf.at(x, y) >= from } else null, out)
      } else {
        val hand = style.hand
        val cuts = DoubleArray(lines) {
          if (hand != null && inkOf != null) max(from / 2, from + (2 * style.random.next() - 1) * hand.layerEnd) else from
        }
        walkStyledLines(region, dx, dy, offsets, cuts, width, gap, BREAK_ZONE * darkest, inkOf, style, out)
      }
    }
  }

  /** addSolid's offsets: level lines from the top, and one whose ink ends at the bottom. */
  private fun solidOffsets(region: ToneFillArea.Region): DoubleArray {
    val top = region.top.toDouble()
    val bottom = region.bottom.toDouble()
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
    return offsets.toDoubleArray()
  }

  /** addSolid. */
  private fun addSolid(region: ToneFillArea.Region, out: ArrayList<Line>) {
    walkLines(region, 1.0, 0.0, solidOffsets(region), SOLID_LINE_PX, null, out)
  }

  // ---- Lines with Hand and "Toward the light": walkStyledLines, breakUp, handLine, pushInside, strokesOf ------------

  /** A line: the point at t is (ox + t * dx, oy + t * dy). */
  private class Ray(val ox: Double, val oy: Double, val dx: Double, val dy: Double) {
    fun x(t: Double): Double = ox + t * dx
    fun y(t: Double): Double = oy + t * dy
  }

  /** walkStyledLines. */
  private fun walkStyledLines(
    region: ToneFillArea.Region,
    dx: Double,
    dy: Double,
    offsets: DoubleArray,
    cutInk: DoubleArray,
    width: Double,
    gap: Double,
    zone: Double,
    inkOf: Share?,
    style: Style,
    out: ArrayList<Line>,
  ) {
    val hand = style.hand
    val random = style.random
    val nx = -dy
    val ny = dx
    val (lo, hi) = spanAlong(region, dx, dy, 0.0, 0.0)
    val samples = ceil(hi - lo).toInt()
    val mid = (lo + hi) / 2
    val half = (hi - lo) / 2
    for (k in offsets.indices) {
      var s = offsets[k]
      var dirX = dx
      var dirY = dy
      var ox = s * nx
      var oy = s * ny
      var extra = 0
      if (hand != null) {
        s += (2 * random.next() - 1) * hand.shift * gap
        val most = min((hand.turnDegrees * Math.PI) / 180, atan((hand.turnShare * gap) / max(1.0, half)))
        val turn = (2 * random.next() - 1) * most
        dirX = dx * cos(turn) - dy * sin(turn)
        dirY = dx * sin(turn) + dy * cos(turn)
        ox = s * nx + mid * (dx - dirX)
        oy = s * ny + mid * (dy - dirY)
        extra = ceil(half * abs(tan(turn))).toInt() + 1
      }
      val count = samples + 1 + 2 * extra
      val state = ByteArray(count)
      val depth = DoubleArray(count)
      val cut = cutInk[k]
      val lineZone = min(zone, cut / 2)
      for (i in 0 until count) {
        val t = lo + (i - extra)
        val x = ox + t * dirX
        val y = oy + t * dirY
        if (!inCells(region, x, y)) {
          continue
        }
        if (cut == 0.0 || inkOf == null) {
          state[i] = SOLID
          continue
        }
        val ink = inkOf.at(x, y)
        if (ink >= cut) {
          state[i] = SOLID
        } else if (style.breaks && lineZone > 0 && ink >= cut - lineZone && style.flat?.at(x, y) != true) {
          state[i] = BREAKING
          depth[i] = (cut - ink) / lineZone
        }
      }
      val ray = Ray(ox, oy, dirX, dirY)
      var i = 0
      while (i < count) {
        val kind = state[i]
        var j = i
        while (j + 1 < count && state[j + 1] == kind) {
          j++
        }
        if (kind == SOLID && j - i >= MIN_RUN_PX && j - i - width >= MIN_LEFT_PX) {
          val t0 = lo + (i - extra) + width / 2
          val t1 = lo + (j - extra) - width / 2
          val before = out.size
          if (hand != null) {
            handLine(region, ray, t0, t1, width, hand, random, out)
          } else {
            pushInside(region, ray, t0, t1, width, out)
          }
          if (style.minMark > 0) {
            dropShortMarks(out, before, style.minMark)
          }
        } else if (kind == BREAKING) {
          // Walked from its darker end, which is where the line it breaks off from lies.
          val forward = depth[i] <= depth[j]
          val length = j - i
          val first = i
          val end = j
          breakUp(
            length.toDouble(),
            width,
            { u ->
              val step = min(length, jsRound(u).toInt())
              depth[if (forward) first + step else end - step]
            },
            { u0, u1 ->
              val tFirst = lo + (first - extra)
              val tEnd = lo + (end - extra)
              pushInside(region, ray, if (forward) tFirst + u0 else tEnd - u0, if (forward) tFirst + u1 else tEnd - u1, width, out)
            },
          )
        }
        i = j + 1
      }
    }
  }

  /** dropShortMarks: leaves out the straight marks shorter than minLength from out, from index start on. */
  internal fun dropShortMarks(out: ArrayList<Line>, start: Int, minLength: Double) {
    var kept = start
    for (i in start until out.size) {
      val l = out[i]
      if (l.bent || jsHypot(l.xy[2] - l.xy[0], l.xy[3] - l.xy[1]) >= minLength) {
        out[kept++] = l
      }
    }
    while (out.size > kept) {
      out.removeAt(out.size - 1)
    }
  }

  /** breakUp: the dashes and dots of a line that breaks up, from its darker end. */
  private inline fun breakUp(length: Double, width: Double, depthAt: (Double) -> Double, emit: (Double, Double) -> Unit) {
    var ink = 0.0
    while (true) {
      ink += width * (1 + 3 * min(1.0, depthAt(ink))) + 1
      val q = depthAt(ink)
      val dash = if (q >= DOTS_FROM) DOT_LENGTH_PX else max(DOT_LENGTH_PX, dashLongest(width) * (1 - q / DOTS_FROM))
      if (ink + dash + width > length) {
        if (ink + DOT_LENGTH_PX + width <= length) {
          emit(ink + width / 2, ink + width / 2 + DOT_LENGTH_PX)
        }
        return
      }
      emit(ink + width / 2, ink + width / 2 + dash)
      ink += dash + width
    }
  }

  /** handLine: one whole run of a line with Steady or Loose. */
  private fun handLine(region: ToneFillArea.Region, ray: Ray, t0: Double, t1: Double, width: Double, hand: Hand, random: Random, out: ArrayList<Line>) {
    val length = t1 - t0
    val start = t0 + min(random.next() * hand.shortPx, length / 4)
    val end = t1 - min(random.next() * hand.shortPx, length / 4)
    if (!hand.strokes) {
      pushInside(region, ray, start, end, width, out)
      return
    }
    val sideX = -ray.dy
    val sideY = ray.dx
    val strokes = strokesOf(start, end, width, random)
    var i = 0
    while (i < strokes.size) {
      val a = strokes[i]
      val b = strokes[i + 1]
      i += 2
      val aside = (2 * random.next() - 1) * STROKE_SIDE_PX
      val ax = ray.x(a) + sideX * aside
      val ay = ray.y(a) + sideY * aside
      val bx = ray.x(b) + sideX * aside
      val by = ray.y(b) + sideY * aside
      if (lineInRegion(region, ax, ay, bx, by)) {
        out.add(straight(ax, ay, bx, by, width))
      } else {
        pushInside(region, ray, a, b, width, out)
      }
    }
  }

  /** pushInside: adds the straight mark from t0 to t1, its ends moved into the region. */
  private fun pushInside(region: ToneFillArea.Region, ray: Ray, from: Double, to: Double, width: Double, out: ArrayList<Line>) {
    var t0 = from
    var t1 = to
    val step = (if (t1 >= t0) 1 else -1) * 0.25
    var ax = ray.x(t0)
    var ay = ray.y(t0)
    var bx = ray.x(t1)
    var by = ray.y(t1)
    var k = 0
    while (!inCells(region, ax, ay) && k < 8) {
      t0 += step
      ax = ray.x(t0)
      ay = ray.y(t0)
      k++
    }
    k = 0
    while (!inCells(region, bx, by) && k < 8) {
      t1 -= step
      bx = ray.x(t1)
      by = ray.y(t1)
      k++
    }
    if ((t1 - t0) * step > 0 && inCells(region, ax, ay) && inCells(region, bx, by)) {
      out.add(straight(ax, ay, bx, by, width))
    }
  }

  /** strokesOf: the strokes of a Loose run, as from, to, from, to. */
  private fun strokesOf(start: Double, end: Double, width: Double, random: Random): DoubleArray {
    val strokes = ArrayList<Double>()
    var at = start
    while (true) {
      var to = min(end, at + STROKE_SHORTEST + random.next() * (STROKE_LONGEST - STROKE_SHORTEST))
      if (end - to < STROKE_SHORTEST / 2) {
        to = end
      }
      strokes.add(at)
      strokes.add(to)
      if (to >= end) {
        break
      }
      at = max(at + 1, to + width + STROKE_JOIN_MIN + random.next() * (STROKE_JOIN_MAX - STROKE_JOIN_MIN))
      if (at >= end) {
        break
      }
    }
    return strokes.toDoubleArray()
  }

  /** lineInRegion for a straight mark: every point, half a pixel apart, lies in the region. */
  private fun lineInRegion(region: ToneFillArea.Region, ax: Double, ay: Double, bx: Double, by: Double): Boolean {
    val steps = max(1.0, ceil(jsHypot(bx - ax, by - ay) * 2)).toInt()
    for (k in 0..steps) {
      if (!inCells(region, ax + ((bx - ax) * k) / steps, ay + ((by - ay) * k) / steps)) {
        return false
      }
    }
    return true
  }

  // ---- Dots: addDots, fitDot ----------------------------------------------------------------------------------------

  /** addDots. */
  private fun addDots(region: ToneFillArea.Region, angle: Int, coverage: Double, to: Double, pitch: Double, field: Field?, out: ArrayList<Line>, style: Style?) {
    val hand = style?.hand
    val random = style?.random
    val (dx, dy) = directionOf(angle)
    val nx = -dy
    val ny = dx
    val cx = (region.left + region.right) / 2.0
    val cy = (region.top + region.bottom) / 2.0
    val (acrossLo, acrossHi) = spanAlong(region, nx, ny, cx, cy)
    val (alongLo, alongHi) = spanAlong(region, dx, dy, cx, cy)
    val largest = MAX_DOT_SHARE * pitch
    for (j in ceil(acrossLo / pitch).toInt()..floor(acrossHi / pitch).toInt()) {
      for (i in ceil(alongLo / pitch).toInt()..floor(alongHi / pitch).toInt()) {
        var x = cx + (i * dx + j * nx) * pitch
        var y = cy + (i * dy + j * ny) * pitch
        var grow = 1.0
        if (hand != null && random != null) {
          x += (2 * random.next() - 1) * hand.dotShift * pitch
          y += (2 * random.next() - 1) * hand.dotShift * pitch
          grow = 1 + (2 * random.next() - 1) * hand.dotSize
        }
        if (!inCells(region, x, y)) {
          continue
        }
        val ink = if (field != null) to + (coverage - to) * field.share.at(x, y) else coverage
        val size = if (hand != null) min(largest, grow * pitch * sqrt((4 * ink) / Math.PI)) else min(largest, pitch * sqrt((4 * ink) / Math.PI))
        if (size < MIN_DOT_PX) {
          continue
        }
        val fitted = fitDot(region, x, y, size)
        if (fitted < MIN_DOT_PX) {
          continue
        }
        out.add(straight(x - 0.5, y, x + 0.5, y, fitted))
      }
    }
  }

  /** fitDot. */
  private fun fitDot(region: ToneFillArea.Region, x: Double, y: Double, size: Double): Double {
    for (share in DOT_SHRINK) {
      val tried = size * share
      val r = (DOT_FIT_SHARE * tried) / 2
      var fits = true
      var v = 0
      while (v < 8 && fits) {
        fits = inCells(region, x + DOT_FIT_X[v] * r, y + DOT_FIT_Y[v] * r)
        v++
      }
      if (fits) {
        return tried
      }
    }
    return 0.0
  }

  // ---- Along: addAlongLines, traceAlong, tracingWork, levelPaths ----------------------------------------------------

  /** A traced path: its points' x and y, and whether it closes on itself. */
  private class Traced(val x: DoubleArray, val y: DoubleArray, val closed: Boolean) {
    val size: Int get() = x.size
  }

  private class Grid(val cols: Int, val rows: Int, val originX: Double, val originY: Double)

  /** addAlongLines and traceAlong. */
  private fun addAlongLines(region: ToneFillArea.Region, coverage: Double, to: Double, width: Double, field: Field?, measures: Measures, out: ArrayList<Line>, style: Style?) {
    val cols = region.cols
    val rows = region.rows
    val cells = region.cells
    val toWall = wallMeasuresOf(region, measures).toWall
    val half = CELL / 2
    val wide = cols + 2
    val grid = Grid(wide, rows + 2, region.originX - CELL, region.originY - CELL)
    val value = DoubleArray(wide * (rows + 2)) { -half }
    var deepest = 0.0
    for (r in 0 until rows) {
      for (c in 0 until cols) {
        val i = r * cols + c
        if (cells[i].toInt() == 1) {
          val v = toWall[i] - half
          value[(r + 1) * wide + c + 1] = v
          deepest = max(deepest, v)
        }
      }
    }

    traceAlong(grid, value, deepest, coverage, to, width, field, out, style)
  }

  /** traceAlong: the lines 1, 2, 3 ... gaps deep in a grid of depths, each ending where the fade says so. */
  private fun traceAlong(grid: Grid, value: DoubleArray, deepest: Double, coverage: Double, to: Double, width: Double, field: Field?, out: ArrayList<Line>, style: Style?) {
    val darkest = max(coverage, to)
    if (!(darkest > 0)) {
      return
    }
    val gap = width / darkest
    fun inkAt(f: Double): Double = to + (coverage - to) * f
    val hand = style?.hand
    var lines = 0
    while (gap * (lines + 1) < deepest) {
      lines++
    }
    val work = tracingWork(grid, value, gap, lines, if (hand != null) hand.shift * gap else 0.0)
    for (k in 0 until lines) {
      val level = if (hand != null) gap * (k + 1) + (2 * style.random.next() - 1) * hand.shift * gap else gap * (k + 1)
      val threshold = if (field != null) ((FADE_ORDER[k % 8] + 0.5) / 8) * darkest else 0.0
      val inkOf = if (field != null) Share { x, y -> inkAt(field.share.at(x, y)) } else null
      for (path in levelPaths(grid, value, level, work.squares[k], work)) {
        if (style != null) {
          styledAlongPath(path, threshold, min(BREAK_ZONE * darkest, threshold / 2), width, gap, inkOf, style, out)
          continue
        }
        val kept = if (inkOf != null) BooleanArray(path.size) { inkOf.at(path.x[it], path.y[it]) >= threshold } else null
        for (run in keptRuns(path, kept)) {
          // A piece shorter than the gap would show as a stray dash, so it is left out.
          val piece = pointsOf(path, run)
          if (pathLength(piece.x, piece.y, run.closed) < max(MIN_RUN_PX.toDouble(), gap)) {
            continue
          }
          addThinned(piece.x, piece.y, run.closed, width, out)
        }
      }
    }
  }

  private fun addThinned(x: DoubleArray, y: DoubleArray, closed: Boolean, width: Double, out: ArrayList<Line>) {
    val kept = thinPath(x, y, closed)
    if (kept.size < 2) {
      return
    }
    val xy = DoubleArray(kept.size * 2)
    for (i in kept.indices) {
      xy[2 * i] = x[kept[i]]
      xy[2 * i + 1] = y[kept[i]]
    }
    out.add(Line(xy, width, bent = true, closed = closed && kept.size > 2))
  }

  /** TracingWork. */
  private class Work(val first: IntArray, val second: IntArray, val used: BooleanArray, val squares: List<ToneFillArea.IntList>)

  /** tracingWork: for each line the squares it can cross. */
  private fun tracingWork(grid: Grid, value: DoubleArray, gap: Double, lines: Int, slack: Double): Work {
    val cols = grid.cols
    val rows = grid.rows
    val squares = List(lines) { ToneFillArea.IntList() }
    val spare = 1e-6
    for (r in 0 until rows - 1) {
      for (c in 0 until cols - 1) {
        val i = r * cols + c
        val a = value[i]
        val b = value[i + 1]
        val d = value[i + cols]
        val e = value[i + cols + 1]
        val ab = if (a > b) a else b
        val de = if (d > e) d else e
        val highest = if (ab > de) ab else de
        if (highest < gap - slack) {
          continue
        }
        val abLow = if (a < b) a else b
        val deLow = if (d < e) d else e
        val lowest = if (abLow < deLow) abLow else deLow
        val from = max(0, ceil((lowest - slack) / gap - 1 - spare).toInt())
        val to = min(lines - 1, floor((highest + slack) / gap - 1 + spare).toInt())
        for (k in from..to) {
          squares[k].add(i)
        }
      }
    }
    val edges = 2 * cols * rows
    return Work(IntArray(edges) { -1 }, IntArray(edges) { -1 }, BooleanArray(edges), squares)
  }

  /** levelPaths: the paths where value equals level, by marching squares. */
  private fun levelPaths(grid: Grid, value: DoubleArray, level: Double, squares: ToneFillArea.IntList, work: Work): List<Traced> {
    val cols = grid.cols
    val first = work.first
    val second = work.second
    val used = work.used
    val touched = ToneFillArea.IntList()
    fun join(a: Int, b: Int) {
      if (first[a] < 0) {
        first[a] = b
        touched.add(a)
      } else {
        second[a] = b
      }
      if (first[b] < 0) {
        first[b] = a
        touched.add(b)
      } else {
        second[b] = a
      }
    }
    for (m in 0 until squares.size) {
      val i = squares[m]
      val tl = value[i]
      val tr = value[i + 1]
      val br = value[i + cols + 1]
      val bl = value[i + cols]
      val kind = (if (tl >= level) 8 else 0) + (if (tr >= level) 4 else 0) + (if (br >= level) 2 else 0) + (if (bl >= level) 1 else 0)
      if (kind == 0 || kind == 15) {
        continue
      }
      val top = 2 * i
      val bottom = 2 * (i + cols)
      val left = 2 * i + 1
      val right = 2 * (i + 1) + 1
      when (kind) {
        1, 14 -> join(left, bottom)
        2, 13 -> join(bottom, right)
        3, 12 -> join(left, right)
        4, 11 -> join(top, right)
        6, 9 -> join(top, bottom)
        7, 8 -> join(top, left)
        5 ->
          if ((tl + tr + bl + br) / 4 >= level) {
            join(top, left)
            join(bottom, right)
          } else {
            join(top, right)
            join(left, bottom)
          }
        10 ->
          if ((tl + tr + bl + br) / 4 >= level) {
            join(top, right)
            join(left, bottom)
          } else {
            join(top, left)
            join(bottom, right)
          }
      }
    }
    val paths = ArrayList<Traced>()
    fun walk(start: Int) {
      val xs = ToneFillArea.DoubleList()
      val ys = ToneFillArea.DoubleList()
      var at = start
      var closed: Boolean
      while (true) {
        used[at] = true
        // Where the level crosses the edge, read in a straight line between its two centres.
        val i = at / 2
        val goesDown = at % 2 == 1
        val c = i % cols
        val r = (i - c) / cols
        val j = if (goesDown) i + cols else i + 1
        val t = (level - value[i]) / (value[j] - value[i])
        xs.add(grid.originX + (c + 0.5 + (if (goesDown) 0.0 else t)) * CELL)
        ys.add(grid.originY + (r + 0.5 + (if (goesDown) t else 0.0)) * CELL)
        val a = first[at]
        val b = second[at]
        val next = if (a >= 0 && !used[a]) a else if (b >= 0 && !used[b]) b else -1
        if (next < 0) {
          closed = xs.size > 2 && (a == start || b == start)
          break
        }
        at = next
      }
      paths.add(Traced(xs.toArray(), ys.toArray(), closed))
    }
    // Paths with two ends first, from one end, so they are not cut in the middle; then the closed ones.
    for (n in 0 until touched.size) {
      val e = touched[n]
      if (!used[e] && second[e] < 0) {
        walk(e)
      }
    }
    for (n in 0 until touched.size) {
      val e = touched[n]
      if (!used[e]) {
        walk(e)
      }
    }
    for (n in 0 until touched.size) {
      val e = touched[n]
      first[e] = -1
      second[e] = -1
      used[e] = false
    }
    return paths
  }

  // ---- Bent lines: keptRuns, styledAlongPath, handPath, thinPath and their helpers ----------------------------------

  /** A stretch of a path, as the indices of its points. */
  private class Run(val at: IntArray, val closed: Boolean)

  /** keptRuns: the stretches of a path whose points are kept; the whole path when kept is null. */
  private fun keptRuns(path: Traced, kept: BooleanArray?): List<Run> {
    val n = path.size
    if (kept == null || kept.all { it }) {
      return listOf(Run(IntArray(n) { it }, path.closed))
    }
    val runs = ArrayList<IntArray>()
    var run = ToneFillArea.IntList()
    for (i in 0 until n) {
      if (kept[i]) {
        run.add(i)
      } else if (run.size > 0) {
        runs.add(run.toArray())
        run = ToneFillArea.IntList()
      }
    }
    if (run.size > 0) {
      if (path.closed && kept[0] && runs.isNotEmpty() && runs[0][0] == 0) {
        runs[0] = run.toArray() + runs[0]
      } else {
        runs.add(run.toArray())
      }
    }
    return runs.map { Run(it, false) }
  }

  private fun pointsOf(path: Traced, run: Run): Traced =
    Traced(DoubleArray(run.at.size) { path.x[run.at[it]] }, DoubleArray(run.at.size) { path.y[run.at[it]] }, run.closed)

  /** styledAlongPath: one traced line of Along with Hand or "Toward the light". */
  private fun styledAlongPath(path: Traced, threshold: Double, zone: Double, width: Double, gap: Double, inkOf: Share?, style: Style, out: ArrayList<Line>) {
    val n = path.size
    val kinds = ByteArray(n)
    val depth = DoubleArray(n)
    var anyBreaking = false
    for (i in 0 until n) {
      if (inkOf == null || threshold == 0.0) {
        kinds[i] = SOLID
        continue
      }
      val ink = inkOf.at(path.x[i], path.y[i])
      if (ink >= threshold) {
        kinds[i] = SOLID
      } else if (style.breaks && zone > 0 && ink >= threshold - zone && style.flat?.at(path.x[i], path.y[i]) != true) {
        kinds[i] = BREAKING
        depth[i] = (threshold - ink) / zone
        anyBreaking = true
      }
    }
    for (run in keptRuns(path, BooleanArray(n) { kinds[it] == SOLID })) {
      val piece = pointsOf(path, run)
      if (pathLength(piece.x, piece.y, run.closed) < max(MIN_RUN_PX.toDouble(), gap)) {
        continue
      }
      if (style.hand != null) {
        handPath(piece, width, style.hand, style.random, out)
        continue
      }
      addThinned(piece.x, piece.y, run.closed, width, out)
    }
    if (!style.breaks || !anyBreaking) {
      return
    }
    for (run in keptRuns(path, BooleanArray(n) { kinds[it] == BREAKING })) {
      val piece = pointsOf(path, run)
      val along = lengthsAlong(piece.x, piece.y)
      val total = along[along.size - 1]
      val forward = depth[run.at[0]] <= depth[run.at[run.at.size - 1]]
      breakUp(
        total,
        width,
        { u -> depth[run.at[nearestIndex(along, if (forward) u else total - u)]] },
        { u0, u1 ->
          val a = pointAtLength(piece.x, piece.y, along, if (forward) u0 else total - u0)
          val b = pointAtLength(piece.x, piece.y, along, if (forward) u1 else total - u1)
          out.add(straight(a.first, a.second, b.first, b.second, width))
        },
      )
    }
  }

  /** handPath: one whole run of an Along line with Steady or Loose. */
  private fun handPath(run: Traced, width: Double, hand: Hand, random: Random, out: ArrayList<Line>) {
    if (run.closed && !hand.strokes) {
      addThinned(run.x, run.y, true, width, out)
      return
    }
    // A closed run is walked twice round, so a stroke may run over its first point.
    val twice = { v: DoubleArray -> DoubleArray(v.size * 2 + 1) { v[it % v.size] } }
    val x = if (run.closed) twice(run.x) else run.x
    val y = if (run.closed) twice(run.y) else run.y
    val along = lengthsAlong(x, y)
    val length = pathLength(run.x, run.y, run.closed)
    var start: Double
    val end: Double
    if (run.closed) {
      start = random.next() * length
      end = start + length - width - (STROKE_JOIN_MIN + random.next() * (STROKE_JOIN_MAX - STROKE_JOIN_MIN))
    } else {
      start = min(random.next() * hand.shortPx, length / 4)
      end = length - min(random.next() * hand.shortPx, length / 4)
    }
    val strokes = if (hand.strokes) strokesOf(start, end, width, random) else doubleArrayOf(start, end)
    var i = 0
    while (i < strokes.size) {
      subPath(x, y, along, strokes[i], strokes[i + 1], width, out)
      i += 2
    }
  }

  /** lengthsAlong. */
  private fun lengthsAlong(x: DoubleArray, y: DoubleArray): DoubleArray {
    val along = DoubleArray(x.size)
    for (i in 1 until x.size) {
      along[i] = along[i - 1] + jsHypot(x[i] - x[i - 1], y[i] - y[i - 1])
    }
    return along
  }

  /** indexBefore. */
  private fun indexBefore(along: DoubleArray, u: Double): Int {
    var lo = 0
    var hi = along.size - 1
    while (lo < hi) {
      val m = (lo + hi + 1) / 2
      if (along[m] <= u) {
        lo = m
      } else {
        hi = m - 1
      }
    }
    return lo
  }

  /** nearestIndex. */
  private fun nearestIndex(along: DoubleArray, u: Double): Int {
    val i = indexBefore(along, u)
    return if (i + 1 < along.size && along[i + 1] - u < u - along[i]) i + 1 else i
  }

  /** pointAtLength. */
  private fun pointAtLength(x: DoubleArray, y: DoubleArray, along: DoubleArray, u: Double): Pair<Double, Double> {
    val i = indexBefore(along, max(0.0, u))
    if (i >= x.size - 1) {
      return Pair(x[x.size - 1], y[y.size - 1])
    }
    val span = along[i + 1] - along[i]
    val t = if (span > 0) min(1.0, max(0.0, (u - along[i]) / span)) else 0.0
    return Pair(x[i] + (x[i + 1] - x[i]) * t, y[i] + (y[i + 1] - y[i]) * t)
  }

  /** subPath, thinned and added as a stroke. */
  private fun subPath(x: DoubleArray, y: DoubleArray, along: DoubleArray, from: Double, to: Double, width: Double, out: ArrayList<Line>) {
    val px = ToneFillArea.DoubleList()
    val py = ToneFillArea.DoubleList()
    val a = pointAtLength(x, y, along, from)
    px.add(a.first)
    py.add(a.second)
    var i = indexBefore(along, from) + 1
    while (i < x.size && along[i] < to) {
      px.add(x[i])
      py.add(y[i])
      i++
    }
    val b = pointAtLength(x, y, along, to)
    px.add(b.first)
    py.add(b.second)
    addThinned(px.toArray(), py.toArray(), false, width, out)
  }

  /** pathLength. */
  private fun pathLength(x: DoubleArray, y: DoubleArray, closed: Boolean): Double {
    var length = 0.0
    for (i in 1 until x.size) {
      length += jsHypot(x[i] - x[i - 1], y[i] - y[i - 1])
    }
    if (closed && x.size > 2) {
      length += jsHypot(x[0] - x[x.size - 1], y[0] - y[y.size - 1])
    }
    return length
  }

  /** distanceToPiece: from point p to the piece from a to b, all as indices. */
  private fun distanceToPiece(x: DoubleArray, y: DoubleArray, p: Int, a: Int, b: Int): Double {
    val vx = x[b] - x[a]
    val vy = y[b] - y[a]
    val lengthSq = vx * vx + vy * vy
    val t = if (lengthSq > 0) min(1.0, max(0.0, ((x[p] - x[a]) * vx + (y[p] - y[a]) * vy) / lengthSq)) else 0.0
    return jsHypot(x[p] - x[a] - t * vx, y[p] - y[a] - t * vy)
  }

  /** thinPath: the indices of the points that stay. */
  private fun thinPath(x: DoubleArray, y: DoubleArray, closed: Boolean): IntArray {
    val n = x.size
    if (n <= 2) {
      return IntArray(n) { it }
    }
    if (!closed) {
      return thinOpen(x, y, IntArray(n) { it })
    }
    fun furthestFrom(from: Int): Int {
      var best = 0.0
      var at = 0
      for (i in 0 until n) {
        val d = jsHypot(x[i] - x[from], y[i] - y[from])
        if (d > best) {
          best = d
          at = i
        }
      }
      return at
    }
    val a = furthestFrom(0)
    val b = furthestFrom(a)
    if (a == b) {
      return intArrayOf(0)
    }
    fun ring(from: Int, to: Int): IntArray = IntArray((to - from + n) % n + 1) { (from + it) % n }
    val one = thinOpen(x, y, ring(a, b))
    val other = thinOpen(x, y, ring(b, a))
    return one + other.copyOfRange(1, max(1, other.size - 1))
  }

  /** thinOpen (Douglas and Peucker) on the points named by path: the two ends are kept. */
  private fun thinOpen(x: DoubleArray, y: DoubleArray, path: IntArray): IntArray {
    val n = path.size
    val keep = BooleanArray(n)
    keep[0] = true
    keep[n - 1] = true
    val stack = ToneFillArea.IntList()
    var depth = 0
    fun push(from: Int, to: Int) {
      for (v in intArrayOf(from, to)) {
        if (depth == stack.size) {
          stack.add(v)
        } else {
          stack[depth] = v
        }
        depth++
      }
    }
    push(0, n - 1)
    while (depth > 0) {
      val to = stack[--depth]
      val from = stack[--depth]
      var worst = -1.0
      var at = -1
      for (i in from + 1 until to) {
        val d = distanceToPiece(x, y, path[i], path[from], path[to])
        if (d > worst) {
          worst = d
          at = i
        }
      }
      if (at >= 0 && worst > THIN_TOLERANCE_PX) {
        keep[at] = true
        push(from, at)
        push(at, to)
      }
    }
    val out = ToneFillArea.IntList()
    for (i in 0 until n) {
      if (keep[i]) {
        out.add(path[i])
      }
    }
    return out.toArray()
  }

  // ---- The background's lines: backgroundLines and shadeBackgroundLines of src/plan.ts ------------------------------

  /** The lines under the tone, in the area the background has. */
  fun backgroundLines(region: ToneFillArea.Region, options: Options, which: Background, measures: Measures = Measures()): ArrayList<Line> {
    val out = ArrayList<Line>()
    when (which) {
      Background.NONE -> {}
      Background.WHOLE -> wholeBackground(region, out)
      Background.SHADE -> shadeBackground(region, options, measures, out)
    }
    return out
  }

  /** wholeBackground: a Solid tone over the whole area. */
  private fun wholeBackground(region: ToneFillArea.Region, out: ArrayList<Line>) {
    val parts = region.parts
    if (parts != null) {
      for (part in parts) {
        wholeBackground(part, out)
      }
      return
    }
    addSolid(region, out)
  }

  /** shadeBackgroundLines: the level lines of Solid, where the fade's share is above 0. */
  private fun shadeBackground(region: ToneFillArea.Region, options: Options, measures: Measures, out: ArrayList<Line>) {
    val parts = region.parts
    if (parts != null) {
      for (part in parts) {
        shadeBackground(part, options, measures, out)
      }
      return
    }
    val field = fadeField(region, options, measures)
    if (field == null || options.to > 0) {
      wholeBackground(region, out)
      return
    }
    val share = field.share
    val left = region.left.toDouble()
    val half = SOLID_LINE_PX / 2
    val d = SHADE_REACH_PX
    val shaded = Test { x, y -> share.at(x, y) > 0 || share.at(x - d, y) > 0 || share.at(x + d, y) > 0 || share.at(x, y - d) > 0 || share.at(x, y + d) > 0 }
    fun edgeBetween(lit: Double, dark: Double, y: Double): Double {
      var a = lit
      var b = dark
      repeat(SHADE_EDGE_HALVINGS) {
        val mid = (a + b) / 2
        if (shaded.at(mid, y)) {
          a = mid
        } else {
          b = mid
        }
      }
      return (a + b) / 2
    }
    val samples = ceil((region.right - region.left).toDouble()).toInt()
    for (y in solidOffsets(region)) {
      var first = -1
      var last = -1
      fun close() {
        if (first >= 0) {
          val x0 = left + first
          val x1 = left + last
          val from = if (first > 0 && inCells(region, x0 - 1, y)) edgeBetween(x0, x0 - 1, y) else x0
          val to = if (last < samples && inCells(region, x1 + 1, y)) edgeBetween(x1, x1 + 1, y) else x1
          val a = from + half
          val b = to - half
          if (b - a >= 1) {
            out.add(straight(a, y, b, y, SOLID_LINE_PX))
          }
        }
        first = -1
        last = -1
      }
      for (j in 0..samples) {
        val x = left + j
        if (!inCells(region, x, y)) {
          close()
        } else if (shaded.at(x, y)) {
          if (first < 0) {
            first = j
          }
          last = j
        } else if (first >= 0 && j - last > SHADE_GAP_PX) {
          close()
        }
      }
      close()
    }
  }

  // ---- For the module: the lines packed for the bridge and as the pictures take them --------------------------------

  /**
   * The lines as bytes, little-endian. kinds: an Int32 per line: 0 a straight mark (two points), n a bent line of n
   * points with two ends, -n a closed one. widths: a Float64 per line. points: x and y of every point, as Float64.
   */
  class Packed(val kinds: ByteArray, val widths: ByteArray, val points: ByteArray)

  fun pack(lines: List<Line>): Packed {
    var numbers = 0
    for (l in lines) {
      numbers += l.xy.size
    }
    val kinds = java.nio.ByteBuffer.allocate(lines.size * 4).order(java.nio.ByteOrder.LITTLE_ENDIAN)
    val widths = java.nio.ByteBuffer.allocate(lines.size * 8).order(java.nio.ByteOrder.LITTLE_ENDIAN)
    val points = java.nio.ByteBuffer.allocate(numbers * 8).order(java.nio.ByteOrder.LITTLE_ENDIAN)
    for (l in lines) {
      kinds.putInt(if (!l.bent) 0 else if (l.closed) -(l.xy.size / 2) else l.xy.size / 2)
      widths.putDouble(l.width)
      for (v in l.xy) {
        points.putDouble(v)
      }
    }
    return Packed(kinds.array(), widths.array(), points.array())
  }

  /**
   * The lines as the pictures take them, as pictureMarks of src/plan.ts builds them: a closed line gets its first point
   * again, and the width is what the pen draws (penWidthFor: whole pen units, at least penMin).
   */
  fun pictureLines(lines: List<Line>, layer: Int, unitsPerPx: Double, penMin: Double): List<ToneFillPicture.Line> =
    lines.map { l ->
      val xy = if (l.closed && l.xy.size > 4) l.xy + doubleArrayOf(l.xy[0], l.xy[1]) else l.xy
      ToneFillPicture.Line(xy, max(penMin, jsRound(l.width * unitsPerPx)) / unitsPerPx, layer)
    }
}

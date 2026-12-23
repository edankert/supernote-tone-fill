package com.tonefill

import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/**
 * The band of Edge tone beside the lassoed lines, in plain Kotlin with no Android classes so JUnit can run it on a
 * computer. It copies findEdgeGround in src/tone.ts (and edgeProbes, edgeProfiled and the cellsOf of its caller) step by
 * step, with the Kotlin of TASK-0052 (ToneFillArea) for the enclosed areas and the ink, so the same lines give the same
 * cells. Coordinates are Double where the JavaScript does arithmetic on page pixels, and Int only for whole cells.
 * StrictMath.pow and StrictMath.hypot stand for Math.pow and Math.hypot (fdlibm, as the JavaScript engines use); sqrt is exact.
 * A change to a rule here needs the same change in src/tone.ts, and the shared fixture (band-fixture.txt) tells which side moved.
 */
object ToneFillBand {
  /** The code bandCells rejects with when the id was dropped (src/tone.ts NATIVE_BAND_GONE). */
  const val GONE = "E_TONE_BAND_GONE"

  /** TONE_CELL */
  private const val CELL = 2
  private const val CELL_D = 2.0

  /** FREE_END_PX, EDGE_SLANT, FREE_END_ALONG and CAST_STRIP_PX. */
  private const val FREE_END_PX = 6.0
  private const val EDGE_SLANT = 0.8
  private const val FREE_END_ALONG = 3.0
  private const val CAST_STRIP_PX = 4.0

  /** CORE_DARK_FROM, CORE_HALF_TO, CORE_HALF_SHARE and CORE_SOFT_END (profileShare). */
  private const val CORE_DARK_FROM = 0.68
  private const val CORE_HALF_TO = 0.48
  private const val CORE_HALF_SHARE = 0.5
  private const val CORE_SOFT_END = 1.25

  /** HALF_ROOT_2 (Math.SQRT1_2): a corner light is at exactly 45 degrees. */
  private const val HALF_ROOT_2 = 0.7071067811865476

  /** EDGE_WIDTH_PX: how far the tone reaches where a line faces the light squarely. */
  fun widthPx(name: String): Double = when (name) {
    "narrow" -> 30.0
    "wide" -> 120.0
    else -> 60.0
  }

  /** FADE_AXIS: the direction the light's tone runs toward, or null for Front (and for a name that is no direction). */
  fun axisOf(light: String): DoubleArray? = when (light) {
    "right" -> doubleArrayOf(1.0, 0.0)
    "left" -> doubleArrayOf(-1.0, 0.0)
    "down" -> doubleArrayOf(0.0, 1.0)
    "up" -> doubleArrayOf(0.0, -1.0)
    "downRight" -> doubleArrayOf(HALF_ROOT_2, HALF_ROOT_2)
    "downLeft" -> doubleArrayOf(-HALF_ROOT_2, HALF_ROOT_2)
    "upRight" -> doubleArrayOf(HALF_ROOT_2, -HALF_ROOT_2)
    "upLeft" -> doubleArrayOf(-HALF_ROOT_2, -HALF_ROOT_2)
    else -> null
  }

  /**
   * The cells of one band: cells[i] is 1 for a cell that gets tone; bounds are page pixels (all 0 when count is 0). The
   * cells under the ink next to the band are listed in underAt, each with the share it takes in underShare.
   */
  class Cells(
    val cells: ByteArray,
    val count: Int,
    val left: Int,
    val top: Int,
    val right: Int,
    val bottom: Int,
    val underAt: IntArray,
    val underShare: DoubleArray,
  )

  /** Everything findEdgeGround finds that the marks read, plus what bandCells needs to give the cells of one Boundary and Core. */
  class Ground internal constructor(
    val cols: Int,
    val rows: Int,
    val originX: Int,
    val originY: Int,
    val areas: Int,
    /** The nearest piece at each cell, -1 for none. */
    val near: IntArray,
    val enclosed: ByteArray,
    val ink: ByteArray,
    val startFree: ByteArray,
    val endFree: ByteArray,
    /** One grid per distinct reach, and per line which grid it uses (-1 for none). */
    val borderGrids: List<ByteArray>,
    val borderOf: IntArray,
    val wallGrids: List<ByteArray>,
    val wallOf: IntArray,
    internal val centreS: DoubleArray,
    internal val plainUnder: ByteArray,
    internal val plainOff: ByteArray,
    private val cast: Boolean,
    private val pageW: Double,
    private val pageH: Double,
    /** The lines the band is beside, as usableStrokes keeps them (EdgeBand.lines). */
    internal val lines: List<ToneFillArea.Stroke>,
    /** EdgeBand.widthPx. */
    internal val widthPx: Double,
    private val pieces: Core,
    internal val probes: Probes,
  ) {
    /** edgeToLine: the distance from each cell's centre to its nearest piece, worked out when Along first asks. */
    internal val toLine: DoubleArray by lazy {
      val out = DoubleArray(cols * rows) { Double.POSITIVE_INFINITY }
      for (r in 0 until rows) {
        for (c in 0 until cols) {
          val i = r * cols + c
          if (near[i] >= 0) {
            out[i] = sqrt(pieces.dist2(near[i], pieces.centreX(c), pieces.centreY(r)))
          }
        }
      }
      out
    }

    /** The band for one rule at the ink, Boundary and Core, with what the lines of Edge tone ask of it. */
    fun band(underInk: Boolean, hard: Boolean, core: Boolean): Band =
      Band(this, cellsOf(underInk, hard, core), hard, core && !cast, Profile(cast, hard, core))

    /**
     * The band for one rule at the ink, Boundary and Core: the cells of Soft without Core, and, when the tone reaches under
     * the ink, the ink cells next to them (src/tone.ts cellsOf in findEdgeGround).
     */
    fun cellsOf(underInk: Boolean, hard: Boolean, core: Boolean): Cells {
      val total = cols * rows
      val cells = (if (underInk) plainUnder else plainOff).copyOf()
      val boundary = Profile(cast, hard, core)
      val underAt = ArrayList<Int>()
      val underShare = ArrayList<Double>()
      if (underInk) {
        for (r in 0 until rows) {
          for (c in 0 until cols) {
            val i = r * cols + c
            if (ink[i].toInt() == 0 || cells[i].toInt() == 1 || !onPage(c, r)) {
              continue
            }
            var most = 0.0
            var next = false
            for (rr in max(0, r - 1)..min(rows - 1, r + 1)) {
              for (cc in max(0, c - 1)..min(cols - 1, c + 1)) {
                val j = rr * cols + cc
                if (cells[j].toInt() == 1) {
                  most = max(most, if (near[j] >= 0) boundary.share(centreS[j]) else 0.0)
                  next = true
                }
              }
            }
            if (next) {
              underAt.add(i)
              underShare.add(most)
            }
          }
        }
        for (i in underAt) {
          cells[i] = 1
        }
      }
      var count = 0
      var minC = cols
      var maxC = -1
      var minR = rows
      var maxR = -1
      for (r in 0 until rows) {
        for (c in 0 until cols) {
          if (cells[r * cols + c].toInt() == 1) {
            count++
            minC = min(minC, c)
            maxC = max(maxC, c)
            minR = min(minR, r)
            maxR = max(maxR, r)
          }
        }
      }
      check(total == cells.size)
      return if (count > 0) {
        Cells(cells, count, originX + minC * CELL, originY + minR * CELL, originX + (maxC + 1) * CELL, originY + (maxR + 1) * CELL, underAt.toIntArray(), underShare.toDoubleArray())
      } else {
        Cells(cells, 0, 0, 0, 0, 0, IntArray(0), DoubleArray(0))
      }
    }

    private fun onPage(c: Int, r: Int): Boolean {
      val x = (originX + c * CELL).toDouble()
      val y = (originY + r * CELL).toDouble()
      return x >= 0 && x < pageW && y >= 0 && y < pageH
    }

    /** The share at s for this Boundary and Core, for a test that hashes the shares at the cell centres (src/tone.ts edgeProfiled). */
    fun shareAt(s: Double, hard: Boolean, core: Boolean): Double = Profile(cast, hard, core).share(s)
  }

  /** The line (its index in the band's lines) whose shadow a point lies in, and where the ray toward the light crosses it. */
  class CastBy(val line: Int, val x: Double, val y: Double)

  /**
   * src/tone.ts EdgeBand with its EdgeInside, as edgeGroundFrom builds them. `share`, `distance`, `rawShare` and `castBy`
   * keep the nearest point they found in the ground's probes, so one thread at a time may ask one ground.
   */
  class Band internal constructor(
    private val ground: Ground,
    val cells: Cells,
    val hard: Boolean,
    /** EdgeBand.core: Core does nothing in a Cast band. */
    val core: Boolean,
    private val profile: Profile,
  ) {
    private val under = DoubleArray(ground.cols * ground.rows).also {
      for (k in cells.underAt.indices) {
        it[cells.underAt[k]] = cells.underShare[k]
      }
    }

    val widthPx: Double get() = ground.widthPx
    val lines: List<ToneFillArea.Stroke> get() = ground.lines
    val toLine: DoubleArray get() = ground.toLine
    val castShadow: Boolean get() = ground.probes.cast

    /** The band as the line patterns of ToneFillLines read a region. */
    fun region(): ToneFillArea.Region = ToneFillArea.Region(
      ground.cols, ground.rows, ground.originX, ground.originY, cells.cells,
      cells.left, cells.top, cells.right, cells.bottom, cells.count, ground.areas, null,
    )

    fun share(x: Double, y: Double): Double {
      val probes = ground.probes
      val i = probes.cellAt(x, y)
      if (i < 0 || cells.cells[i].toInt() == 0) {
        return 0.0
      }
      if (under[i] > 0) {
        return under[i]
      }
      if (probes.cast) {
        return profile.share(probes.castS(x, y))
      }
      return if (probes.nearestAt(x, y)) profile.share(probes.ruleS(x, y)) else 0.0
    }

    fun distance(x: Double, y: Double): Double = ground.probes.distance(x, y)
    fun rawShare(x: Double, y: Double): Double = ground.probes.rawShare(x, y)
    fun open(x: Double, y: Double): Boolean = ground.probes.open(x, y)

    /** Only for a Cast band (castShadow); null where no line within the Width shades the point. */
    fun castBy(x: Double, y: Double): CastBy? = ground.probes.castBy(x, y)
  }

  /** src/tone.ts edgeProfiled: the share at s for a Boundary and Core (reach 1). */
  internal class Profile(val cast: Boolean, val hard: Boolean, val core: Boolean) {
    fun share(s: Double): Double {
      if (cast) {
        return if (hard) profileShare(s, true, false) else plainShare(s)
      }
      val plain = !hard && !core
      if (plain) {
        return plainShare(s)
      }
      val squeeze = if (core && !hard) CORE_SOFT_END else 1.0
      return profileShare(s * squeeze, hard, core)
    }
  }

  /** plainShare: 1 − s, and 0 from s = 1 on. */
  private fun plainShare(s: Double): Double {
    val share = 1 - s
    return if (share > 0) share else 0.0
  }

  /** profileShare with r = 1. */
  private fun profileShare(s: Double, hard: Boolean, core: Boolean): Double {
    val r = 1.0
    val at = if (s > 0) s else 0.0
    if (!core) {
      if (hard) {
        return if (at < r) 1.0 else 0.0
      }
      val share = 1 - at / r
      return if (share > 0) share else 0.0
    }
    if (hard) {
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

  /**
   * findEdgeGround: the nearest piece to every cell, the free ends, the enclosed areas, the ink, the grids next to the
   * enclosed areas and the open paper, and s at every cell centre. Null when no usable lines were given.
   */
  fun find(
    strokes: List<ToneFillArea.Stroke>,
    pageW: Double,
    pageH: Double,
    light: String,
    shadowName: String,
    width: String,
    closeGaps: String,
  ): Ground? {
    val used = ToneFillArea.usableStrokes(strokes)

    // The straight pieces of the lines (edgePieces). Pieces of no length are left out.
    val px = ArrayList<Double>()
    val py = ArrayList<Double>()
    val pvx = ArrayList<Double>()
    val pvy = ArrayList<Double>()
    val from = ArrayList<Double>()
    val lineOfList = ArrayList<Int>()
    val lineFirst = IntArray(used.size)
    val lineLast = IntArray(used.size)
    val lineLength = DoubleArray(used.size)
    for ((k, s) in used.withIndex()) {
      lineFirst[k] = px.size
      var along = 0.0
      for (i in 1 until s.xy.size / 2) {
        val ax = s.xy[2 * (i - 1)]
        val ay = s.xy[2 * (i - 1) + 1]
        val bx = s.xy[2 * i]
        val by = s.xy[2 * i + 1]
        if (ax == bx && ay == by) {
          continue
        }
        px.add(ax)
        py.add(ay)
        pvx.add(bx - ax)
        pvy.add(by - ay)
        from.add(along)
        lineOfList.add(k)
        along += StrictMath.hypot(bx - ax, by - ay)
      }
      lineLast[k] = px.size - 1
      lineLength[k] = along
    }
    if (px.isEmpty()) {
      return null
    }
    val pieces = px.size
    val sx = px.toDoubleArray()
    val sy = py.toDoubleArray()
    val svx = pvx.toDoubleArray()
    val svy = pvy.toDoubleArray()
    val sl2 = DoubleArray(pieces) { svx[it] * svx[it] + svy[it] * svy[it] }
    val lineOf = lineOfList.toIntArray()

    // edgeSetup
    val w = widthPx(width)
    val axis = axisOf(light)
    val cast = shadowName == "cast"
    val gap = ToneFillArea.closeGapCells(closeGaps)

    // The grid covers every point plus the widest band, on whole cells of the page.
    var minX = Double.POSITIVE_INFINITY
    var minY = Double.POSITIVE_INFINITY
    var maxX = Double.NEGATIVE_INFINITY
    var maxY = Double.NEGATIVE_INFINITY
    var widest = 0.0
    for (s in used) {
      widest = max(widest, s.widthPx)
      var k = 0
      while (k < s.xy.size) {
        minX = min(minX, s.xy[k])
        minY = min(minY, s.xy[k + 1])
        maxX = max(maxX, s.xy[k])
        maxY = max(maxY, s.xy[k + 1])
        k += 2
      }
    }
    val margin = ceil((w + widest / 2) / CELL_D).toInt() + 2
    val firstCol = floor(minX / CELL_D).toInt() - margin
    val firstRow = floor(minY / CELL_D).toInt() - margin
    val cols = floor(maxX / CELL_D).toInt() + margin - firstCol + 1
    val rows = floor(maxY / CELL_D).toInt() + margin - firstRow + 1
    val originX = firstCol * CELL
    val originY = firstRow * CELL
    val total = cols * rows

    val core = Core(sx, sy, svx, svy, sl2, cols, rows, originX, originY)
    core.nearestPieces()

    // Free ends. Another part of the same line counts only from FREE_END_ALONG times the distance along the line.
    val reach = FREE_END_PX + 2.0 * gap * CELL
    val boxes = Array(used.size) { k ->
      var x0 = Double.POSITIVE_INFINITY
      var y0 = Double.POSITIVE_INFINITY
      var x1 = Double.NEGATIVE_INFINITY
      var y1 = Double.NEGATIVE_INFINITY
      for (s in lineFirst[k]..lineLast[k]) {
        x0 = min(x0, min(sx[s], sx[s] + svx[s]))
        y0 = min(y0, min(sy[s], sy[s] + svy[s]))
        x1 = max(x1, max(sx[s], sx[s] + svx[s]))
        y1 = max(y1, max(sy[s], sy[s] + svy[s]))
      }
      doubleArrayOf(x0 - reach, y0 - reach, x1 + reach, y1 + reach)
    }
    fun isFree(k: Int, ex: Double, ey: Double, atStart: Boolean): Boolean {
      val skip = FREE_END_ALONG * reach
      for (m in used.indices) {
        val box = boxes[m]
        if (ex < box[0] || ex > box[2] || ey < box[1] || ey > box[3]) {
          continue
        }
        for (s in lineFirst[m]..lineLast[m]) {
          if (m == k && (if (atStart) from[s] < skip else from[s] + sqrt(sl2[s]) > lineLength[k] - skip)) {
            continue
          }
          if (core.dist2(s, ex, ey) <= reach * reach) {
            return false
          }
        }
      }
      return true
    }
    val startFree = ByteArray(used.size)
    val endFree = ByteArray(used.size)
    for (k in used.indices) {
      if (lineLast[k] >= lineFirst[k]) {
        val a = lineFirst[k]
        val b = lineLast[k]
        startFree[k] = if (isFree(k, sx[a], sy[a], true)) 1 else 0
        endFree[k] = if (isFree(k, sx[b] + svx[b], sy[b] + svy[b], false)) 1 else 0
      }
    }

    // The enclosed areas, without the ink round them, so a spot on the outer half of an outline is outside.
    val enclosed = ByteArray(total)
    var areas = 0
    val inside = ToneFillArea.findInsideBoth(used, pageW, pageH, gap, ToneFillArea.Inner.FILL).finish(false)
    val region = inside.region
    if (inside.status == ToneFillArea.Status.OK && region != null) {
      areas = region.areas
      val left = (region.originX - originX) / CELL
      val top = (region.originY - originY) / CELL
      for (r in 0 until region.rows) {
        for (c in 0 until region.cols) {
          val cc = c + left
          val rr = r + top
          if (region.cells[r * region.cols + c].toInt() == 1 && cc >= 0 && rr >= 0 && cc < cols && rr < rows) {
            enclosed[rr * cols + cc] = 1
          }
        }
      }
    }
    val ink = ByteArray(total)
    for (s in used) {
      ToneFillArea.drawStroke(ink, cols, rows, originX, originY, s)
    }
    // Per line, the cells near enough to an enclosed area for a point of the line there to border it (Form).
    val borderGrids = ArrayList<ByteArray>()
    val borderOf = IntArray(used.size) { -1 }
    val nearArea = HashMap<Int, Int>()
    // Cast: per line, the cells near enough to the open paper (outside every enclosed area, not under the ink).
    val wallGrids = ArrayList<ByteArray>()
    val wallOf = IntArray(used.size) { -1 }
    val nearOpen = HashMap<Int, Int>()
    for ((k, s) in used.withIndex()) {
      val n = ceil((s.widthPx / 2 + gap * CELL_D + CELL_D) / CELL_D).toInt()
      if (areas != 0 && !cast) {
        val at = nearArea.getOrPut(n) {
          borderGrids.add(ToneFillArea.growSquare(enclosed, cols, rows, n))
          borderGrids.size - 1
        }
        borderOf[k] = at
      }
      if (areas != 0 && cast) {
        val at = nearOpen.getOrPut(n) {
          val open = ByteArray(total)
          for (i in 0 until total) {
            open[i] = if (enclosed[i].toInt() == 0 && ink[i].toInt() == 0) 1 else 0
          }
          wallGrids.add(ToneFillArea.growSquare(open, cols, rows, n))
          wallGrids.size - 1
        }
        wallOf[k] = at
      }
    }

    val probes = Probes(
      core, w, axis, cast, pageW, pageH, lineOf, lineFirst, lineLast, startFree, endFree, enclosed, ink,
      Array(used.size) { if (borderOf[it] >= 0) borderGrids[borderOf[it]] else null },
      Array(used.size) { if (wallOf[it] >= 0) wallGrids[wallOf[it]] else null },
    )

    // s at each cell centre, and the cells of Soft without Core: the band's cells, whatever the Boundary and Core.
    val near = core.near
    val centreS = DoubleArray(total)
    val plainUnder = ByteArray(total)
    val plainOff = ByteArray(total)
    for (r in 0 until rows) {
      for (c in 0 until cols) {
        val i = r * cols + c
        if (near[i] < 0) {
          continue
        }
        val s = probes.centreS(i, core.centreX(c), core.centreY(r))
        centreS[i] = s
        if (plainShare(s) > 0 && probes.onPage(c, r)) {
          plainUnder[i] = 1
          if (ink[i].toInt() == 0) {
            plainOff[i] = 1
          }
        }
      }
    }
    return Ground(
      cols, rows, originX, originY, areas, near, enclosed, ink, startFree, endFree, borderGrids, borderOf, wallGrids, wallOf,
      centreS, plainUnder, plainOff, cast, pageW, pageH, used, w, core, probes,
    )
  }

  /** The nearest piece of line to each cell centre (the first half of findEdgeGround). */
  internal class Core(
    val sx: DoubleArray,
    val sy: DoubleArray,
    val svx: DoubleArray,
    val svy: DoubleArray,
    val sl2: DoubleArray,
    val cols: Int,
    val rows: Int,
    val originX: Int,
    val originY: Int,
  ) {
    val near = IntArray(cols * rows) { -1 }
    private val best = DoubleArray(cols * rows) { Double.POSITIVE_INFINITY }

    fun centreX(c: Int): Double = originX + (c + 0.5) * CELL_D
    fun centreY(r: Int): Double = originY + (r + 0.5) * CELL_D

    /** The squared distance from (x, y) to piece s. */
    fun dist2(s: Int, x: Double, y: Double): Double {
      val ox = x - sx[s]
      val oy = y - sy[s]
      var t = (ox * svx[s] + oy * svy[s]) / sl2[s]
      t = if (t < 0) 0.0 else if (t > 1) 1.0 else t
      val dx = ox - t * svx[s]
      val dy = oy - t * svy[s]
      return dx * dx + dy * dy
    }

    private fun relax(i: Int, j: Int, x: Double, y: Double) {
      val s = near[j]
      if (s >= 0 && s != near[i]) {
        val d2 = dist2(s, x, y)
        if (d2 < best[i]) {
          best[i] = d2
          near[i] = s
        }
      }
    }

    fun nearestPieces() {
      // First the cells each piece crosses and the cells round them.
      for (s in sx.indices) {
        val steps = max(1.0, ceil(sqrt(sl2[s]) / (CELL_D / 2))).toInt()
        var last = -1
        for (k in 0..steps) {
          val c = floor((sx[s] + (svx[s] * k) / steps - originX) / CELL_D).toInt()
          val r = floor((sy[s] + (svy[s] * k) / steps - originY) / CELL_D).toInt()
          val here = r * cols + c
          if (here == last) {
            continue
          }
          last = here
          for (rr in max(0, r - 1)..min(rows - 1, r + 1)) {
            for (cc in max(0, c - 1)..min(cols - 1, c + 1)) {
              val i = rr * cols + cc
              val d2 = dist2(s, centreX(cc), centreY(rr))
              if (d2 < best[i]) {
                best[i] = d2
                near[i] = s
              }
            }
          }
        }
      }
      // Then spread over the grid: each cell tries the pieces of the neighbours already passed.
      for (round in 0 until 2) {
        for (r in 0 until rows) {
          val y = centreY(r)
          for (c in 0 until cols) {
            val i = r * cols + c
            val x = centreX(c)
            if (c > 0) {
              relax(i, i - 1, x, y)
            }
            if (r > 0) {
              if (c > 0) {
                relax(i, i - cols - 1, x, y)
              }
              relax(i, i - cols, x, y)
              if (c < cols - 1) {
                relax(i, i - cols + 1, x, y)
              }
            }
          }
          for (c in cols - 2 downTo 0) {
            relax(r * cols + c, r * cols + c + 1, centreX(c), y)
          }
        }
        for (r in rows - 1 downTo 0) {
          val y = centreY(r)
          for (c in cols - 1 downTo 0) {
            val i = r * cols + c
            val x = centreX(c)
            if (c < cols - 1) {
              relax(i, i + 1, x, y)
            }
            if (r < rows - 1) {
              if (c < cols - 1) {
                relax(i, i + cols + 1, x, y)
              }
              relax(i, i + cols, x, y)
              if (c > 0) {
                relax(i, i + cols - 1, x, y)
              }
            }
          }
          for (c in 1 until cols) {
            relax(r * cols + c, r * cols + c - 1, centreX(c), y)
          }
        }
      }
    }
  }

  /** The closures of edgeProbes that the cell centres need: the Cast ray, the share rule at the nearest point, the wall tests. */
  internal class Probes(
    val core: Core,
    val w: Double,
    val axis: DoubleArray?,
    val cast: Boolean,
    val pageW: Double,
    val pageH: Double,
    val lineOf: IntArray,
    val lineFirst: IntArray,
    val lineLast: IntArray,
    val startFree: ByteArray,
    val endFree: ByteArray,
    val enclosed: ByteArray,
    val ink: ByteArray,
    val borders: Array<ByteArray?>,
    val walls: Array<ByteArray?>,
  ) {
    private val cols = core.cols
    private val rows = core.rows
    private val originX = core.originX
    private val originY = core.originY
    private val sx = core.sx
    private val sy = core.sy
    private val svx = core.svx
    private val svy = core.svy
    private val sl2 = core.sl2

    // Cast: every ray runs along the light, so a ray is known by where it lies across the light.
    private val castNx = if (axis != null) -axis[1] else 0.0
    private val castNy = if (axis != null) axis[0] else 0.0
    private val pieceU = DoubleArray(sx.size)
    private val pieceDu = DoubleArray(sx.size)
    private val pieceT = DoubleArray(sx.size)
    private val pieceDt = DoubleArray(sx.size)
    private var stripFirst = 0
    private val strips = ArrayList<ToneFillArea.IntList>()

    init {
      if (cast && axis != null) {
        var uMin = Double.POSITIVE_INFINITY
        for (s in sx.indices) {
          pieceU[s] = sx[s] * castNx + sy[s] * castNy
          pieceDu[s] = svx[s] * castNx + svy[s] * castNy
          pieceT[s] = sx[s] * axis[0] + sy[s] * axis[1]
          pieceDt[s] = svx[s] * axis[0] + svy[s] * axis[1]
          uMin = min(uMin, min(pieceU[s], pieceU[s] + pieceDu[s]))
        }
        stripFirst = floor(uMin / CAST_STRIP_PX).toInt()
        for (s in sx.indices) {
          // A piece along the light (or nearly: under a millionth of a pixel across it) is not crossed by any ray.
          if (!(abs(pieceDu[s]) > 1e-6)) {
            continue
          }
          val a = floor(min(pieceU[s], pieceU[s] + pieceDu[s]) / CAST_STRIP_PX).toInt() - stripFirst
          val b = floor(max(pieceU[s], pieceU[s] + pieceDu[s]) / CAST_STRIP_PX).toInt() - stripFirst
          for (k in a..b) {
            while (strips.size <= k) {
              strips.add(ToneFillArea.IntList())
            }
            strips[k].add(s)
          }
        }
      }
    }

    private var castPiece = -1
    private var castC = 0.0

    /** The first piece the ray from (x, y) toward the light crosses within W, in castPiece and castC. */
    private fun castHit(x: Double, y: Double) {
      castPiece = -1
      if (axis == null) {
        return
      }
      val u = x * castNx + y * castNy
      val at = floor(u / CAST_STRIP_PX).toInt() - stripFirst
      if (at < 0 || at >= strips.size) {
        return
      }
      val strip = strips[at]
      val t = x * axis[0] + y * axis[1]
      var first = w
      var crossed = -1
      for (n in 0 until strip.size) {
        val s = strip[n]
        val along = (u - pieceU[s]) / pieceDu[s]
        if (along < 0 || along > 1) {
          continue
        }
        var c = pieceT[s] + along * pieceDt[s] - t
        if (c < 0) {
          if (c < -1e-9) {
            continue
          }
          c = 0.0
        }
        if (c < first) {
          first = c
          crossed = s
        }
      }
      castPiece = crossed
      castC = first
    }

    fun cellAt(x: Double, y: Double): Int {
      val c = floor((x - originX) / CELL_D).toInt()
      val r = floor((y - originY) / CELL_D).toInt()
      return if (c >= 0 && r >= 0 && c < cols && r < rows) r * cols + c else -1
    }

    /** Cast: s = c / W for the spot (x, y), or Infinity where it gets no cast tone. */
    fun castS(x: Double, y: Double): Double {
      castHit(x, y)
      val crossed = castPiece
      val first = castC
      if (crossed < 0 || axis == null) {
        return Double.POSITIVE_INFINITY
      }
      val wall = walls[lineOf[crossed]]
      if (wall != null) {
        val at = cellAt(x, y)
        val q = cellAt(x + first * axis[0], y + first * axis[1])
        if (at >= 0 && enclosed[at].toInt() == 1 && q >= 0 && wall[q].toInt() == 1) {
          return Double.POSITIVE_INFINITY
        }
      }
      return first / w
    }

    // The nearest point found last.
    private var hitSeg = -1
    private var hitT = 0.0
    private var hitQx = 0.0
    private var hitQy = 0.0
    private var hitD2 = Double.POSITIVE_INFINITY

    private fun take(s: Int, x: Double, y: Double) {
      val ox = x - sx[s]
      val oy = y - sy[s]
      var t = (ox * svx[s] + oy * svy[s]) / sl2[s]
      t = if (t < 0) 0.0 else if (t > 1) 1.0 else t
      val qx = sx[s] + t * svx[s]
      val qy = sy[s] + t * svy[s]
      val d2 = (x - qx) * (x - qx) + (y - qy) * (y - qy)
      if (d2 < hitD2) {
        hitSeg = s
        hitT = t
        hitQx = qx
        hitQy = qy
        hitD2 = d2
      }
    }

    /** s for the nearest point found last: d / (W × f^0.8), or Infinity where the spot gets no tone. */
    fun ruleS(x: Double, y: Double): Double {
      val s = hitSeg
      val k = lineOf[s]
      if ((hitT <= 0 && s == lineFirst[k] && startFree[k].toInt() == 1) || (hitT >= 1 && s == lineLast[k] && endFree[k].toInt() == 1)) {
        return Double.POSITIVE_INFINITY
      }
      val grown = borders[k]
      if (grown != null) {
        val at = cellAt(x, y)
        val q = cellAt(hitQx, hitQy)
        if ((at < 0 || enclosed[at].toInt() == 0) && q >= 0 && grown[q].toInt() == 1) {
          return Double.POSITIVE_INFINITY
        }
      }
      val d = sqrt(hitD2)
      var f = 1.0
      if (axis != null && d > 1e-9) {
        f = ((x - hitQx) * axis[0] + (y - hitQy) * axis[1]) / d
        if (f <= 0) {
          return Double.POSITIVE_INFINITY
        }
      }
      return d / (w * StrictMath.pow(f, EDGE_SLANT))
    }

    fun onPage(c: Int, r: Int): Boolean {
      val x = (originX + c * CELL).toDouble()
      val y = (originY + r * CELL).toDouble()
      return x >= 0 && x < pageW && y >= 0 && y < pageH
    }

    /** nearestAt: finds the nearest point to (x, y) among the pieces of its cell and the eight round it; false off the grid. */
    fun nearestAt(x: Double, y: Double): Boolean {
      hitSeg = -1
      hitD2 = Double.POSITIVE_INFINITY
      val c = floor((x - originX) / CELL_D).toInt()
      val r = floor((y - originY) / CELL_D).toInt()
      if (c < 0 || r < 0 || c >= cols || r >= rows) {
        return false
      }
      for (rr in max(0, r - 1)..min(rows - 1, r + 1)) {
        for (cc in max(0, c - 1)..min(cols - 1, c + 1)) {
          val s = core.near[rr * cols + cc]
          if (s >= 0 && s != hitSeg) {
            take(s, x, y)
          }
        }
      }
      return hitSeg >= 0
    }

    fun distance(x: Double, y: Double): Double = if (nearestAt(x, y)) sqrt(hitD2) else Double.POSITIVE_INFINITY

    /** EdgeInside.rawShare: the share by the rule of Soft without Core, also outside the band's cells. */
    fun rawShare(x: Double, y: Double): Double =
      if (cast) plainShare(castS(x, y)) else if (nearestAt(x, y)) plainShare(ruleS(x, y)) else 0.0

    /** EdgeInside.open: the point lies on the page in a cell with no ink. */
    fun open(x: Double, y: Double): Boolean {
      val at = cellAt(x, y)
      return at >= 0 && ink[at].toInt() == 0 && onPage(at % cols, at / cols)
    }

    /** EdgeInside.castBy. */
    fun castBy(x: Double, y: Double): CastBy? {
      castHit(x, y)
      val crossed = castPiece
      if (crossed < 0 || axis == null) {
        return null
      }
      return CastBy(lineOf[crossed], x + castC * axis[0], y + castC * axis[1])
    }

    /** s at the centre of cell i. */
    fun centreS(i: Int, x: Double, y: Double): Double {
      if (cast) {
        return if (ink[i].toInt() == 0) castS(x, y) else Double.POSITIVE_INFINITY
      }
      hitD2 = Double.POSITIVE_INFINITY
      take(core.near[i], x, y)
      return ruleS(x, y)
    }
  }

  // ---- Packing the answer for the bridge: the format src/tone.ts NativeEdgeGround and NativeEdgeBand describe. ----

  /** The nearest piece of each cell as runs: little-endian Int32 pairs (the piece or -1, how many cells in a row have it). */
  fun packRuns(values: IntArray): ByteArray {
    val runs = ArrayList<Int>()
    var i = 0
    while (i < values.size) {
      var j = i
      while (j < values.size && values[j] == values[i]) {
        j++
      }
      runs.add(values[i])
      runs.add(j - i)
      i = j
    }
    return packInts(runs.toIntArray())
  }

  /** Int32 values, little-endian. */
  fun packInts(values: IntArray): ByteArray {
    val buffer = java.nio.ByteBuffer.allocate(values.size * 4).order(java.nio.ByteOrder.LITTLE_ENDIAN)
    for (v in values) {
      buffer.putInt(v)
    }
    return buffer.array()
  }

  /** Float64 values, little-endian. */
  fun packDoubles(values: DoubleArray): ByteArray {
    val buffer = java.nio.ByteBuffer.allocate(values.size * 8).order(java.nio.ByteOrder.LITTLE_ENDIAN)
    for (v in values) {
      buffer.putDouble(v)
    }
    return buffer.array()
  }
}

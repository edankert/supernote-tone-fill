package com.tonefill

import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sqrt

/**
 * The closed-area search of Shape tone, in plain Kotlin with no Android classes so JUnit can run it on a computer.
 * It copies findInsideBoth, drawStroke, growSquare and areaPart in src/tone.ts step by step, so the same strokes give the
 * same cells. Coordinates are Double where the JavaScript does arithmetic on page pixels, and Int only for whole cells.
 * A change to a rule here needs the same change in src/tone.ts, and the shared fixture (area-fixture.txt) tells which side moved.
 */
object ToneFillArea {
  /** TONE_CELL: the side of one grid cell in page pixels. */
  const val CELL = 2
  private const val CELL_D = 2.0

  /** MARGIN_CELLS: empty cells around the lines, beyond half the widest stroke. */
  const val MARGIN_CELLS = 8

  /** MIN_AREA_CELLS: an enclosed area smaller than this many cells is not an area of its own. */
  const val MIN_AREA_CELLS = 4
  private const val UNSEEN = -2
  private const val INK = -1
  private const val OUTSIDE = 0

  /** CLOSE_GAP_CELLS: cells each line grows on every side for off, small and large. */
  fun closeGapCells(name: String): Int = when (name) {
    "small" -> 2
    "large" -> 5
    else -> 0
  }

  enum class Inner {
    FILL, SKIP, EACH;

    companion object {
      fun of(name: String): Inner = when (name) {
        "skip" -> SKIP
        "each" -> EACH
        else -> FILL
      }
    }
  }

  /** One lassoed line: x and y of each point one after the other, and its width in pixels. */
  class Stroke(val xy: DoubleArray, val widthPx: Double)

  /**
   * The cells to fill. cells[row * cols + col] is 1 for a cell that gets tone; cell (col, row) covers the page square
   * from (originX + col * 2, originY + row * 2). The bounds are in page pixels. parts (Inner shapes Each only) are
   * the enclosed areas, each on a grid cut to it; cells is then all the parts' cells together.
   */
  class Region(
    val cols: Int,
    val rows: Int,
    val originX: Int,
    val originY: Int,
    val cells: ByteArray,
    val left: Int,
    val top: Int,
    val right: Int,
    val bottom: Int,
    val count: Int,
    val areas: Int,
    val parts: List<Region>?,
  )

  enum class Status { OK, OPEN, NOTHING }

  /** 'nothing': no usable lines. 'open': the lines enclose no area. Otherwise region is set. */
  class Answer(val status: Status, val region: Region?)

  /** The yes-or-no grid as bits: cell i is bit (i % 8) of byte (i / 8), counting from the lowest bit. */
  fun packBits(cells: ByteArray): ByteArray {
    val out = ByteArray((cells.size + 7) / 8)
    for (i in cells.indices) {
      if (cells[i].toInt() == 1) {
        out[i shr 3] = (out[i shr 3].toInt() or (1 shl (i and 7))).toByte()
      }
    }
    return out
  }

  /** findInside: both answers (tone under the ink and tone off it) from one search. */
  fun findInside(strokes: List<Stroke>, pageW: Double, pageH: Double, closeGaps: String, inner: String): Pair<Answer, Answer> {
    val finish = findInsideBoth(strokes, pageW, pageH, closeGapCells(closeGaps), Inner.of(inner))
    return Pair(finish.finish(true), finish.finish(false))
  }

  /** src/tone.ts findInsideBoth, steps 1 to 8; Finisher.finish is step 9 and 10 for one value of underInk. */
  fun findInsideBoth(strokes: List<Stroke>, pageW: Double, pageH: Double, gap: Int, inner: Inner): Finisher {
    // Step 1: a stroke needs two points to be a line. Points that are not numbers are dropped first (usableStrokes).
    val used = usableStrokes(strokes)
    if (used.isEmpty()) {
      return Finisher(Status.NOTHING, null)
    }

    // Step 2: the grid covers every point plus a margin.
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
    val margin = MARGIN_CELLS + ceil(widest / 2 / CELL_D).toInt()
    val firstCol = floor(minX / CELL_D).toInt() - margin
    val firstRow = floor(minY / CELL_D).toInt() - margin
    val cols = floor(maxX / CELL_D).toInt() + margin - firstCol + 1
    val rows = floor(maxY / CELL_D).toInt() + margin - firstRow + 1
    val originX = firstCol * CELL
    val originY = firstRow * CELL
    val total = cols * rows

    // Step 3: each stroke becomes ink at its own width.
    val ink = ByteArray(total)
    for (s in used) {
      drawStroke(ink, cols, rows, originX, originY, s)
    }

    // Step 4: the wide ink is the ink grown on every side, so a small gap closes.
    val wide = growSquare(ink, cols, rows, gap)

    // Steps 5 and 6: label every cell. The outside is found first, from the border; then each enclosed area in turn.
    val lab = IntArray(total)
    for (i in 0 until total) {
      lab[i] = if (wide[i].toInt() == 1) INK else UNSEEN
    }
    val members = IntArray(total)
    val stack = IntArray(total)
    val areaStart = IntList()
    val areaSize = IntList()
    var filled = 0

    fun flood(seeds: IntArray, label: Int) {
      val start = filled
      var top = 0
      for (i in seeds) {
        if (lab[i] == UNSEEN) {
          lab[i] = label
          members[filled++] = i
          stack[top++] = i
        }
      }
      while (top > 0) {
        val at = stack[--top]
        val c = at % cols
        val r = (at - c) / cols
        if (c > 0 && lab[at - 1] == UNSEEN) {
          lab[at - 1] = label
          members[filled++] = at - 1
          stack[top++] = at - 1
        }
        if (c < cols - 1 && lab[at + 1] == UNSEEN) {
          lab[at + 1] = label
          members[filled++] = at + 1
          stack[top++] = at + 1
        }
        if (r > 0 && lab[at - cols] == UNSEEN) {
          lab[at - cols] = label
          members[filled++] = at - cols
          stack[top++] = at - cols
        }
        if (r < rows - 1 && lab[at + cols] == UNSEEN) {
          lab[at + cols] = label
          members[filled++] = at + cols
          stack[top++] = at + cols
        }
      }
      areaStart.add(start)
      areaSize.add(filled - start)
    }

    val border = IntList()
    for (c in 0 until cols) {
      border.add(c)
      border.add((rows - 1) * cols + c)
    }
    for (r in 1 until rows - 1) {
      border.add(r * cols)
      border.add(r * cols + cols - 1)
    }
    flood(border.toArray(), OUTSIDE)
    var areaCount = 0
    for (i in 0 until total) {
      if (lab[i] == UNSEEN) {
        areaCount++
        flood(intArrayOf(i), areaCount)
        // An area of fewer than MIN_AREA_CELLS cells is not an area of its own. It counts as ink from here on.
        if (areaSize[areaCount] < MIN_AREA_CELLS) {
          for (k in areaStart[areaCount] until areaStart[areaCount] + areaSize[areaCount]) {
            lab[members[k]] = INK
          }
          areaSize[areaCount] = 0
        }
      }
    }

    // Step 7: the depth of each area. Spread through the wide ink from the outside; each area the spreading touches
    // is one level deeper than the area the spreading started from. Diagonal steps count.
    val level = IntArray(areaCount + 1) { -1 }
    level[OUTSIDE] = 0
    val inkSeen = ByteArray(total)
    var frontier = IntList()
    frontier.add(OUTSIDE)
    var depth = 0
    while (frontier.size > 0) {
      var head = 0
      var tail = 0
      for (fi in 0 until frontier.size) {
        val a = frontier[fi]
        for (k in areaStart[a] until areaStart[a] + areaSize[a]) {
          val at = members[k]
          val c = at % cols
          val r = (at - c) / cols
          for (dr in -1..1) {
            for (dc in -1..1) {
              val cc = c + dc
              val rr = r + dr
              if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) {
                continue
              }
              val j = rr * cols + cc
              if (lab[j] == INK && inkSeen[j].toInt() == 0) {
                inkSeen[j] = 1
                stack[tail++] = j
              }
            }
          }
        }
      }
      val next = IntList()
      while (head < tail) {
        val at = stack[head++]
        val c = at % cols
        val r = (at - c) / cols
        for (dr in -1..1) {
          for (dc in -1..1) {
            val cc = c + dc
            val rr = r + dr
            if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) {
              continue
            }
            val j = rr * cols + cc
            val l = lab[j]
            if (l == INK) {
              if (inkSeen[j].toInt() == 0) {
                inkSeen[j] = 1
                stack[tail++] = j
              }
            } else if (l > OUTSIDE && level[l] < 0) {
              level[l] = depth + 1
              next.add(l)
            }
          }
        }
      }
      frontier = next
      depth++
    }

    // Step 8: which areas get tone. 'skip' keeps the odd levels; 'fill' and 'each' keep every level.
    val kept = ByteArray(total)
    val keptLabels = IntList()
    for (a in 1..areaCount) {
      if (areaSize[a] == 0 || level[a] < 1 || (inner == Inner.SKIP && level[a] % 2 == 0)) {
        continue
      }
      keptLabels.add(a)
      for (k in areaStart[a] until areaStart[a] + areaSize[a]) {
        kept[members[k]] = 1
      }
    }
    if (keptLabels.size == 0) {
      return Finisher(Status.OPEN, null)
    }
    return Finisher(
      Status.OK,
      Found(cols, rows, originX, originY, pageW, pageH, gap, inner, lab, ink, members, areaStart, areaSize, kept, keptLabels),
    )
  }

  /** What step 8 leaves for step 9, kept for both values of underInk. */
  class Found internal constructor(
    val cols: Int,
    val rows: Int,
    val originX: Int,
    val originY: Int,
    val pageW: Double,
    val pageH: Double,
    val gap: Int,
    val inner: Inner,
    val lab: IntArray,
    val ink: ByteArray,
    val members: IntArray,
    val areaStart: IntList,
    val areaSize: IntList,
    val kept: ByteArray,
    val keptLabels: IntList,
  )

  class Finisher internal constructor(private val fixed: Status, private val found: Found?) {
    /** Steps 9 and 10 of findInsideBoth for one value of underInk. */
    fun finish(underInk: Boolean): Answer {
      if (found == null) {
        return Answer(fixed, null)
      }
      val f = found
      val cols = f.cols
      val rows = f.rows
      val total = cols * rows

      fun onPage(c: Int, r: Int): Boolean {
        val x = (f.originX + c * CELL).toDouble()
        val y = (f.originY + r * CELL).toDouble()
        return x >= 0 && x < f.pageW && y >= 0 && y < f.pageH
      }

      val cells = ByteArray(total)
      var parts: ArrayList<Region>? = null
      if (f.inner == Inner.EACH) {
        parts = ArrayList()
        for (n in 0 until f.keptLabels.size) {
          val a = f.keptLabels[n]
          val part = areaPart(f, ::onPage, a, f.gap + 1, underInk) ?: continue
          parts.add(part)
          val left = (part.originX - f.originX) / CELL
          val top = (part.originY - f.originY) / CELL
          for (r in 0 until part.rows) {
            for (c in 0 until part.cols) {
              if (part.cells[r * part.cols + c].toInt() == 1) {
                cells[(r + top) * cols + c + left] = 1
              }
            }
          }
        }
      } else {
        val near = growSquare(f.kept, cols, rows, f.gap + 1)
        for (r in 0 until rows) {
          for (c in 0 until cols) {
            val i = r * cols + c
            if (f.kept[i].toInt() == 0 && !(near[i].toInt() == 1 && f.lab[i] == INK && (underInk || f.ink[i].toInt() == 0))) {
              continue
            }
            if (onPage(c, r)) {
              cells[i] = 1 // A cell off the page is never toned.
            }
          }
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
      if (count == 0) {
        return Answer(Status.OPEN, null)
      }
      // Step 10.
      val region = Region(
        cols, rows, f.originX, f.originY, cells,
        f.originX + minC * CELL, f.originY + minR * CELL, f.originX + (maxC + 1) * CELL, f.originY + (maxR + 1) * CELL,
        count, parts?.size ?: f.keptLabels.size, parts,
      )
      return Answer(Status.OK, region)
    }
  }

  /** usableStrokes: the strokes with two or more finite points, those points only, and a width of 0 when it is not positive. */
  internal fun usableStrokes(strokes: List<Stroke>): List<Stroke> {
    val used = ArrayList<Stroke>()
    for (s in strokes) {
      val kept = DoubleList()
      var k = 0
      while (k + 1 < s.xy.size) {
        if (s.xy[k].isFinite() && s.xy[k + 1].isFinite()) {
          kept.add(s.xy[k])
          kept.add(s.xy[k + 1])
        }
        k += 2
      }
      if (kept.size >= 4) {
        used.add(Stroke(kept.toArray(), if (s.widthPx.isFinite() && s.widthPx > 0) s.widthPx else 0.0))
      }
    }
    return used
  }

  /** drawStroke: marks the cells a stroke covers, each segment walked half a cell at a time. */
  internal fun drawStroke(ink: ByteArray, cols: Int, rows: Int, originX: Int, originY: Int, s: Stroke) {
    val radius = max(s.widthPx / 2, CELL_D / 2)
    val reach = ceil(radius / CELL_D).toInt() + 1
    val radiusSq = radius * radius
    val pts = s.xy
    val n = pts.size / 2
    for (i in 1 until n) {
      // The segment from (ax, ay) to (ax + vx, ay + vy), in pixels from the grid's origin.
      val ax = pts[2 * (i - 1)] - originX
      val ay = pts[2 * (i - 1) + 1] - originY
      val vx = pts[2 * i] - originX - ax
      val vy = pts[2 * i + 1] - originY - ay
      val lengthSq = vx * vx + vy * vy
      val steps = max(1.0, ceil(sqrt(lengthSq) / (CELL_D / 2))).toInt()
      var lastCell = -1
      for (k in 0..steps) {
        val x = ax + (vx * k) / steps
        val y = ay + (vy * k) / steps
        val c = floor(x / CELL_D).toInt()
        val r = floor(y / CELL_D).toInt()
        if (c < 0 || r < 0 || c >= cols || r >= rows) {
          continue
        }
        val here = r * cols + c
        if (here == lastCell) {
          continue
        }
        lastCell = here
        ink[here] = 1
        for (rr in max(0, r - reach)..min(rows - 1, r + reach)) {
          val py = (rr + 0.5) * CELL_D - ay
          for (cc in max(0, c - reach)..min(cols - 1, c + reach)) {
            val px = (cc + 0.5) * CELL_D - ax
            val along = if (lengthSq > 0) min(1.0, max(0.0, (px * vx + py * vy) / lengthSq)) else 0.0
            val dx = px - along * vx
            val dy = py - along * vy
            if (dx * dx + dy * dy <= radiusSq) {
              ink[rr * cols + cc] = 1
            }
          }
        }
      }
    }
  }

  /** growSquare: the cells within n cells of a set cell, a diagonal step counting as one. */
  fun growSquare(src: ByteArray, cols: Int, rows: Int, n: Int): ByteArray {
    if (n <= 0) {
      return src.copyOf()
    }
    val across = ByteArray(src.size)
    for (r in 0 until rows) {
      val base = r * cols
      var d = n + 1
      for (c in 0 until cols) {
        d = if (src[base + c].toInt() == 1) 0 else d + 1
        if (d <= n) {
          across[base + c] = 1
        }
      }
      d = n + 1
      for (c in cols - 1 downTo 0) {
        d = if (src[base + c].toInt() == 1) 0 else d + 1
        if (d <= n) {
          across[base + c] = 1
        }
      }
    }
    val out = ByteArray(src.size)
    for (c in 0 until cols) {
      var d = n + 1
      for (r in 0 until rows) {
        d = if (across[r * cols + c].toInt() == 1) 0 else d + 1
        if (d <= n) {
          out[r * cols + c] = 1
        }
      }
      d = n + 1
      for (r in rows - 1 downTo 0) {
        d = if (across[r * cols + c].toInt() == 1) 0 else d + 1
        if (d <= n) {
          out[r * cols + c] = 1
        }
      }
    }
    return out
  }

  /** JavaScript's Math.round: halves go up, also for negative numbers. */
  private fun jsRound(x: Double): Int = floor(x + 0.5).toInt()

  /** areaPart: one enclosed area as a region of its own, for Inner shapes Each, or null when it keeps no cell. */
  private fun areaPart(f: Found, onPage: (Int, Int) -> Boolean, label: Int, reach: Int, underInk: Boolean): Region? {
    val cols = f.cols
    val rows = f.rows
    val lab = f.lab
    val ink = f.ink
    val start = f.areaStart[label]
    val size = f.areaSize[label]
    var c0 = cols
    var c1 = -1
    var r0 = rows
    var r1 = -1
    for (k in start until start + size) {
      val at = f.members[k]
      val c = at % cols
      val r = (at - c) / cols
      c0 = min(c0, c)
      c1 = max(c1, c)
      r0 = min(r0, r)
      r1 = max(r1, r)
    }
    val pad = reach + 2
    val left = max(0, c0 - pad)
    val top = max(0, r0 - pad)
    val lc = min(cols - 1, c1 + pad) - left + 1
    val lr = min(rows - 1, r1 + pad) - top + 1
    val own = ByteArray(lc * lr)
    for (k in start until start + size) {
      val at = f.members[k]
      val c = at % cols
      val r = (at - c) / cols
      own[(r - top) * lc + c - left] = 1
    }

    // The tone under the lines round the area.
    val near = growSquare(own, lc, lr, reach)
    val cells = own.copyOf()
    val look = reach + 1
    for (r in 0 until lr) {
      for (c in 0 until lc) {
        val i = r * lc + c
        if (near[i].toInt() != 1 || own[i].toInt() == 1) {
          continue
        }
        val j = (r + top) * cols + c + left
        if (lab[j] != INK || (!underInk && ink[j].toInt() == 1)) {
          continue
        }
        // The nearest cell of the area, within reach.
        var best = Double.POSITIVE_INFINITY
        var bc = 0
        var br = 0
        for (dr in -reach..reach) {
          for (dc in -reach..reach) {
            val cc = c + dc
            val rr = r + dr
            val d = (dc * dc + dr * dr).toDouble()
            if (d < best && cc >= 0 && rr >= 0 && cc < lc && rr < lr && own[rr * lc + cc].toInt() == 1) {
              best = d
              bc = dc
              br = dr
            }
          }
        }
        // Straight on, away from that cell: does the same area come again behind this line?
        val length = sqrt(best)
        val ux = -bc / length
        val uy = -br / length
        var wall = false
        var k = 1
        while (k <= look && !wall) {
          val cc = c + jsRound(ux * k)
          val rr = r + jsRound(uy * k)
          wall = cc >= 0 && rr >= 0 && cc < lc && rr < lr && own[rr * lc + cc].toInt() == 1
          k++
        }
        if (!wall) {
          cells[i] = 1
        }
      }
    }

    // A cell off the page is never toned.
    for (r in 0 until lr) {
      for (c in 0 until lc) {
        if (cells[r * lc + c].toInt() == 1 && !onPage(c + left, r + top)) {
          cells[r * lc + c] = 0
        }
      }
    }

    // Cells that touch only at a corner: the lower one is left out, until no such pair is left.
    var changed = true
    while (changed) {
      changed = false
      for (r in 0 until lr - 1) {
        for (c in 0 until lc - 1) {
          val i = r * lc + c
          val a = cells[i].toInt()
          val b = cells[i + 1].toInt()
          val d = cells[i + lc].toInt()
          val e = cells[i + lc + 1].toInt()
          if (a == 1 && e == 1 && b == 0 && d == 0) {
            cells[i + lc + 1] = 0
            changed = true
          } else if (b == 1 && d == 1 && a == 0 && e == 0) {
            cells[i + lc] = 0
            changed = true
          }
        }
      }
    }

    var count = 0
    var minC = lc
    var maxC = -1
    var minR = lr
    var maxR = -1
    for (r in 0 until lr) {
      for (c in 0 until lc) {
        if (cells[r * lc + c].toInt() == 1) {
          count++
          minC = min(minC, c)
          maxC = max(maxC, c)
          minR = min(minR, r)
          maxR = max(maxR, r)
        }
      }
    }
    if (count == 0) {
      return null
    }
    val partX = f.originX + left * CELL
    val partY = f.originY + top * CELL
    return Region(
      lc, lr, partX, partY, cells,
      partX + minC * CELL, partY + minR * CELL, partX + (maxC + 1) * CELL, partY + (maxR + 1) * CELL,
      count, 1, null,
    )
  }

  /** A growing list of Int without boxing. */
  class IntList {
    private var a = IntArray(16)
    var size = 0
      private set

    fun add(v: Int) {
      if (size == a.size) {
        a = a.copyOf(size * 2)
      }
      a[size++] = v
    }

    operator fun get(i: Int): Int = a[i]
    operator fun set(i: Int, v: Int) {
      a[i] = v
    }

    fun toArray(): IntArray = a.copyOf(size)
  }

  internal class DoubleList {
    private var a = DoubleArray(16)
    var size = 0
      private set

    fun add(v: Double) {
      if (size == a.size) {
        a = a.copyOf(size * 2)
      }
      a[size++] = v
    }

    fun toArray(): DoubleArray = a.copyOf(size)
  }
}

package com.tonefill

/**
 * The plain part of the pictures of the Sample row (TASK-0078): the marks as they come over the bridge, which of them
 * touch a part of the page, and which picture files stay. No Android classes, so JUnit can run it. The drawing itself is
 * in ToneFillGridModule.
 */
object ToneFillPicture {
  /** The layers, in the order they are drawn: the background's marks, the tone's marks, the user's own lines. */
  const val BACKGROUND = 0
  const val TONE = 1
  const val LINES = 2

  /** How many picture files of each box stay; older ones are deleted. */
  const val KEPT_FILES = 4

  /** One line through its points (x, y, x, y, ... in page pixels), this wide, in one of the layers. */
  class Line(val xy: DoubleArray, val width: Double, val layer: Int) {
    private val left: Double
    private val top: Double
    private val right: Double
    private val bottom: Double

    init {
      var l = xy[0]
      var t = xy[1]
      var r = xy[0]
      var b = xy[1]
      var i = 2
      while (i + 1 < xy.size) {
        l = minOf(l, xy[i])
        r = maxOf(r, xy[i])
        t = minOf(t, xy[i + 1])
        b = maxOf(b, xy[i + 1])
        i += 2
      }
      left = l
      top = t
      right = r
      bottom = b
    }

    /** True when every point is the same: it is drawn as a round dot, as the pen leaves one. */
    val isDot: Boolean get() = left == right && top == bottom

    /** True when the line, this wide, can show in the rectangle of the page. */
    fun touches(x: Double, y: Double, width: Double, height: Double, drawnWidth: Double): Boolean {
      val half = drawnWidth / 2
      return right + half >= x && left - half <= x + width && bottom + half >= y && top - half <= y + height
    }
  }

  /**
   * The lines from the flat arrays of the bridge: points holds x and y of every point, line after line; counts how many
   * points each line has; widths each line's width; layers each line's layer. Throws when they do not fit together.
   */
  fun unpack(points: DoubleArray, counts: IntArray, widths: DoubleArray, layers: IntArray): List<Line> {
    require(widths.size == counts.size && layers.size == counts.size) { "the marks' arrays differ in length" }
    var at = 0
    val lines = ArrayList<Line>(counts.size)
    for (i in counts.indices) {
      val n = counts[i] * 2
      require(n >= 2 && at + n <= points.size) { "the marks' points do not match their counts" }
      lines.add(Line(points.copyOfRange(at, at + n), widths[i], layers[i]))
      at += n
    }
    require(at == points.size) { "the marks' points do not match their counts" }
    return lines
  }

  /**
   * A line's width in page pixels when the page is drawn at this scale. The user's lines are never thinner than
   * minLinePx picture pixels; 0 leaves them as they are.
   */
  fun drawnWidth(line: Line, scale: Double, minLinePx: Double): Double =
    if (line.layer == LINES) maxOf(line.width, minLinePx / scale) else line.width

  /** The name of a new picture file: the box, the time and a number, so no name comes twice. */
  fun fileName(box: String, timeMs: Long, number: Int): String = "$box-$timeMs-$number.png"

  /** The names of the last few pictures of each box. */
  class LastFew(private val keep: Int = KEPT_FILES) {
    private val byBox = HashMap<String, ArrayDeque<String>>()

    fun add(box: String, name: String) {
      val names = byBox.getOrPut(box) { ArrayDeque() }
      names.addLast(name)
      while (names.size > keep) {
        names.removeFirst()
      }
    }

    /** The files of the folder that are to be deleted: all not among the last few, also an earlier run's. */
    fun stale(files: List<String>): List<String> {
      val kept = byBox.values.flatten().toHashSet()
      return files.filter { it !in kept }
    }
  }
}

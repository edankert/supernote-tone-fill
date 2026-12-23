package com.tonefill

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.net.Uri
import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap
import java.io.File
import java.util.Locale
import java.util.concurrent.Executors

/**
 * Tone Fill's own native module: its version, the closed-area search of Shape tone (ToneFillArea) and its lines
 * (ToneFillLines), the band beside the lines of Edge tone (ToneFillBand) and the pictures of the Sample row
 * (ToneFillPicture). The calls into the Supernote's library are in ToneFillHostLibrary (TASK-0080). The name is
 * Tone Fill's alone because every plugin shares one host process.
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

    /** How many closed areas the module keeps for toneLines: the screen keeps as many (KEPT_WORK.area in src/plan.ts). */
    const val KEPT_AREAS = 4
    private val keptAreas = LinkedHashMap<Int, KeptArea>()
    private var lastAreaId = 0

    @Synchronized
    private fun rememberArea(area: KeptArea): Int {
      lastAreaId++
      keptAreas[lastAreaId] = area
      while (keptAreas.size > KEPT_AREAS) {
        keptAreas.remove(keptAreas.keys.first())
      }
      return lastAreaId
    }

    @Synchronized
    private fun keptArea(id: Int): KeptArea? = keptAreas[id]

    /** The code toneLines rejects with when the area of that number is no longer kept (src/tone.ts isNativeAreaGone). */
    const val AREA_GONE = "E_TONE_AREA_GONE"

    /** The marks kept for the pictures, by number: keepMarks puts them in, and so does toneLines. */
    private val keptMarks = LinkedHashMap<Int, List<ToneFillPicture.Line>>()
    private var lastMarksId = 0

    @Synchronized
    fun rememberMarks(lines: List<ToneFillPicture.Line>): Int {
      lastMarksId++
      keptMarks[lastMarksId] = lines
      while (keptMarks.size > KEPT) {
        keptMarks.remove(keptMarks.keys.first())
      }
      return lastMarksId
    }

    @Synchronized
    fun marks(id: Int): List<ToneFillPicture.Line>? = keptMarks[id]

    /** The code drawPart rejects with when the marks of that number are no longer kept (src/plan.ts PICTURE_MARKS_GONE). */
    const val MARKS_GONE = "E_TONE_MARKS_GONE"

    /** The folder of the pictures, inside the app's cache folder. */
    const val PICTURES = "tone-fill-pictures"

    /**
     * One thread for the pictures, so two are never drawn at once: each takes about 1.4 MB while it is drawn. Only this
     * thread reads or changes the file names and the number.
     */
    private val painter = Executors.newSingleThreadExecutor()
    private val lastFiles = ToneFillPicture.LastFew()
    private var pictureNumber = 0
  }


  private val host by lazy { ToneFillHostLibrary(reactApplicationContext) }

  /** Rejects instead of throwing when the library's class is not there to be loaded. */
  private fun hosted(promise: Promise, call: (ToneFillHostLibrary) -> Unit) {
    try {
      call(host)
    } catch (t: Throwable) {
      promise.reject("E_TONE_HOST", t.message ?: t.toString(), t)
    }
  }

  /** A group of pen strokes made through the Supernote's library and kept (ToneFillHostLibrary.makeStrokes). */
  @ReactMethod
  fun makeStrokes(request: ReadableMap, promise: Promise) = hosted(promise) { it.makeStrokes(request, promise) }

  /** The kept strokes written to the sticker file (ToneFillHostLibrary.writeSticker). */
  @ReactMethod
  fun writeSticker(request: ReadableMap, promise: Promise) = hosted(promise) { it.writeSticker(request, promise) }

  /** Releases the kept strokes of a fill (ToneFillHostLibrary.releaseStrokes). */
  @ReactMethod
  fun releaseStrokes(fill: String, promise: Promise) = hosted(promise) { it.releaseStrokes(fill, promise) }

  /** Resolves the module's version number (ToneFillNative.VERSION). */
  @ReactMethod
  fun version(promise: Promise) {
    promise.resolve(ToneFillNative.VERSION)
  }

  /**
   * The closed area of an outline, as src/tone.ts findInside finds it, worked out on a thread of its own.
   * points: x and y of every point, stroke after stroke; counts: how many points each stroke has; widths: each
   * stroke's width in pixels; closeGaps: off, small or large; inner: fill, skip or each.
   * Resolves { ms, id, under, off }: id is the number toneLines takes the area by; under is the answer when the tone
   * reaches under the ink (underInk true) and off when it stops at the ink's edge, from one search. Each side is { status: "ok" | "open" | "nothing" } and, for "ok", the region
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
        answer.putInt("id", rememberArea(KeptArea(under, off)))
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
   * The lines of Shape tone in the area findInside kept under areaId, as src/tone.ts toneLines makes them, and the
   * background's lines of src/plan.ts, worked out on a thread of its own (ToneFillLines).
   * request: underInk (which of the area's two answers the tone's lines fill), background (none, whole or shade),
   * backgroundUnderInk, pattern, angle, density, size, hand, towardLight, shape, direction, toward, to, profile
   * ({ reach, boundary, core }, left out for a fade without one), penUnitsPerPx, penMin and own (the user's lines, as
   * keepMarks takes them).
   * Resolves { ms, marksId, tone, background }: tone and background are { kinds, widths, points } in base64
   * (ToneFillLines.Packed). marksId is the number drawPart takes the background's lines, the tone's lines and the user's
   * lines by, so the screen does not send them back. Rejects with E_TONE_AREA_GONE when areaId is no longer kept.
   */
  @ReactMethod
  fun toneLines(areaId: Int, request: ReadableMap, promise: Promise) {
    Thread {
      try {
        val started = System.nanoTime()
        val area = keptArea(areaId)
        if (area == null) {
          promise.reject(AREA_GONE, "the area $areaId is no longer kept")
          return@Thread
        }
        val options = optionsOf(request)
        val which = ToneFillLines.Background.valueOf(request.getString("background")!!.uppercase(Locale.ROOT))
        val tone: List<ToneFillLines.Line>
        val background: List<ToneFillLines.Line>
        // The measures of the walls are kept with the area, so two calls take turns.
        synchronized(area) {
          tone = ToneFillLines.toneLines(area.region(request.getBoolean("underInk")), options, area.measures)
          background = if (which == ToneFillLines.Background.NONE) {
            emptyList()
          } else {
            ToneFillLines.backgroundLines(area.region(request.getBoolean("backgroundUnderInk")), options, which, area.measures)
          }
        }
        promise.resolve(linesAnswer(request, tone, background, started))
      } catch (t: Throwable) {
        promise.reject("E_TONE_LINES", t.message ?: t.toString(), t)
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

  /**
   * The lines of Edge tone in the band of the grids findEdge kept under bandId, as src/tone.ts edgeLines makes them, and
   * the background's Solid lines, worked out on a thread of its own (ToneFillEdgeLines).
   * request: underInk, boundary (soft or hard) and core (the band the tone's lines fill, as for bandCells), pattern,
   * angle, density, size, hand, towardLight, background (whether the Solid lines under the tone are drawn),
   * backgroundUnderInk (their band's underInk), penUnitsPerPx, penMin and own (as for toneLines).
   * Resolves as toneLines does. Rejects with E_TONE_BAND_GONE when bandId is no longer kept.
   */
  @ReactMethod
  fun edgeLines(bandId: Int, request: ReadableMap, promise: Promise) {
    Thread {
      try {
        val started = System.nanoTime()
        val ground = kept(bandId)
        if (ground == null) {
          promise.reject(ToneFillBand.GONE, "the band $bandId is no longer kept")
          return@Thread
        }
        val hard = request.getString("boundary") == "hard"
        val core = request.getBoolean("core")
        val options = ToneFillEdgeLines.Options(
          pattern = request.getString("pattern")!!,
          angle = request.getInt("angle"),
          density = request.getDouble("density"),
          size = request.getString("size")!!,
          hand = request.getString("hand")!!,
          towardLight = request.getString("towardLight")!!,
        )
        val underInk = request.getBoolean("underInk")
        val backgroundUnderInk = request.getBoolean("backgroundUnderInk")
        val withBackground = request.getBoolean("background")
        val tone: List<ToneFillLines.Line>
        val background: List<ToneFillLines.Line>
        // The ground keeps the nearest point found last, so two calls take turns.
        synchronized(ground) {
          val band = ground.band(underInk, hard, core)
          tone = ToneFillEdgeLines.edgeLines(band, options)
          background = if (withBackground) {
            val under = if (backgroundUnderInk == underInk) band else ground.band(backgroundUnderInk, hard, core)
            ToneFillEdgeLines.backgroundLines(under)
          } else {
            emptyList()
          }
        }
        promise.resolve(linesAnswer(request, tone, background, started))
      } catch (t: Throwable) {
        promise.reject("E_TONE_LINES", t.message ?: t.toString(), t)
      }
    }.start()
  }

  /** What toneLines and edgeLines resolve: the lines packed, and kept with the user's own under marksId for the pictures. */
  private fun linesAnswer(request: ReadableMap, tone: List<ToneFillLines.Line>, background: List<ToneFillLines.Line>, started: Long): WritableMap {
    val unitsPerPx = request.getDouble("penUnitsPerPx")
    val penMin = request.getDouble("penMin")
    val own = request.getMap("own")!!
    val points = own.getArray("points")!!
    val counts = own.getArray("counts")!!
    val widths = own.getArray("widths")!!
    val layers = own.getArray("layers")!!
    val marksId = rememberMarks(
      ToneFillLines.pictureLines(background, ToneFillPicture.BACKGROUND, unitsPerPx, penMin) +
        ToneFillLines.pictureLines(tone, ToneFillPicture.TONE, unitsPerPx, penMin) +
        ToneFillPicture.unpack(
          DoubleArray(points.size()) { points.getDouble(it) },
          IntArray(counts.size()) { counts.getInt(it) },
          DoubleArray(widths.size()) { widths.getDouble(it) },
          IntArray(layers.size()) { layers.getInt(it) },
        ),
    )
    val answer = Arguments.createMap()
    answer.putInt("marksId", marksId)
    answer.putMap("tone", packedMap(tone))
    answer.putMap("background", packedMap(background))
    answer.putDouble("ms", (System.nanoTime() - started) / 1_000_000.0)
    return answer
  }

  /**
   * The marks of one fill for the pictures of the Sample row: the background's, the tone's and the user's lines, each a
   * line through points with a width (ToneFillPicture.unpack says how the arrays fit). Resolves the number drawPart takes
   * them by. The module keeps the last few (KEPT).
   */
  @ReactMethod
  fun keepMarks(points: ReadableArray, counts: ReadableArray, widths: ReadableArray, layers: ReadableArray, promise: Promise) {
    painter.execute {
      try {
        val lines = ToneFillPicture.unpack(
          DoubleArray(points.size()) { points.getDouble(it) },
          IntArray(counts.size()) { counts.getInt(it) },
          DoubleArray(widths.size()) { widths.getDouble(it) },
          IntArray(layers.size()) { layers.getInt(it) },
        )
        promise.resolve(rememberMarks(lines))
      } catch (t: Throwable) {
        promise.reject("E_TONE_PICTURE", t.message ?: t.toString(), t)
      }
    }
  }

  /**
   * A picture of a part of the page, drawn from the marks kept under id. part: box (a word for the file's name), x and y
   * (the page point at the picture's top left corner), scale (picture pixels per page pixel), width and height (the
   * picture's size), ground, shade, background (empty: none) and ink (colours as #rrggbb), and minLinePx. Resolves
   * { uri, ms }: a PNG file in the cache folder and the milliseconds it took.
   */
  @ReactMethod
  fun drawPart(id: Int, part: ReadableMap, promise: Promise) {
    painter.execute {
      try {
        val started = System.nanoTime()
        val lines = marks(id)
        if (lines == null) {
          promise.reject(MARKS_GONE, "the marks $id are no longer kept")
          return@execute
        }
        val file = save(part.getString("box")!!, paint(lines, part))
        val answer = Arguments.createMap()
        answer.putString("uri", Uri.fromFile(file).toString())
        answer.putDouble("ms", (System.nanoTime() - started) / 1_000_000.0)
        promise.resolve(answer)
      } catch (t: Throwable) {
        promise.reject("E_TONE_PICTURE", t.message ?: t.toString(), t)
      }
    }
  }

  private fun paint(lines: List<ToneFillPicture.Line>, part: ReadableMap): Bitmap {
    val x = part.getDouble("x")
    val y = part.getDouble("y")
    val scale = part.getDouble("scale")
    val width = part.getInt("width")
    val height = part.getInt("height")
    val minLinePx = part.getDouble("minLinePx")
    val background = part.getString("background")!!
    val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    canvas.drawColor(Color.parseColor(part.getString("ground")))
    // From here on the canvas takes page pixels.
    canvas.scale(scale.toFloat(), scale.toFloat())
    canvas.translate((-x).toFloat(), (-y).toFloat())
    val brush = Paint(Paint.ANTI_ALIAS_FLAG)
    brush.strokeCap = Paint.Cap.ROUND
    brush.strokeJoin = Paint.Join.ROUND
    val path = Path()
    val colours = listOf(
      ToneFillPicture.BACKGROUND to background,
      ToneFillPicture.TONE to part.getString("shade")!!,
      ToneFillPicture.LINES to part.getString("ink")!!,
    )
    for ((layer, colour) in colours) {
      if (colour.isEmpty()) {
        continue
      }
      brush.color = Color.parseColor(colour)
      for (line in lines) {
        if (line.layer != layer) {
          continue
        }
        val wide = ToneFillPicture.drawnWidth(line, scale, minLinePx)
        if (!line.touches(x, y, width / scale, height / scale, wide)) {
          continue
        }
        val xy = line.xy
        if (line.isDot) {
          brush.style = Paint.Style.FILL
          canvas.drawCircle(xy[0].toFloat(), xy[1].toFloat(), (wide / 2).toFloat(), brush)
          continue
        }
        brush.style = Paint.Style.STROKE
        brush.strokeWidth = wide.toFloat()
        path.rewind()
        path.moveTo(xy[0].toFloat(), xy[1].toFloat())
        var i = 2
        while (i < xy.size) {
          path.lineTo(xy[i].toFloat(), xy[i + 1].toFloat())
          i += 2
        }
        canvas.drawPath(path, brush)
      }
    }
    return bitmap
  }

  /** Writes the picture under a new name (Image keeps pictures by address), and deletes the older files. */
  private fun save(box: String, bitmap: Bitmap): File {
    val folder = File(reactApplicationContext.cacheDir, PICTURES)
    try {
      if (!folder.isDirectory && !folder.mkdirs()) {
        throw IllegalStateException("could not make the folder for the pictures")
      }
      pictureNumber++
      val name = ToneFillPicture.fileName(box, System.currentTimeMillis(), pictureNumber)
      val file = File(folder, name)
      file.outputStream().use { out ->
        if (!bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)) {
          throw IllegalStateException("could not write the picture")
        }
      }
      lastFiles.add(box, name)
      for (old in lastFiles.stale(folder.list()?.toList() ?: emptyList())) {
        File(folder, old).delete()
      }
      return file
    } finally {
      bitmap.recycle()
    }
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

  /** An area findInside found: both answers, and the walls' measures the lines have asked for. */
  private class KeptArea(val under: ToneFillArea.Answer, val off: ToneFillArea.Answer) {
    val measures = ToneFillLines.Measures()

    fun region(underInk: Boolean): ToneFillArea.Region =
      (if (underInk) under else off).region ?: throw IllegalStateException("there is no area to fill")
  }

  private fun optionsOf(request: ReadableMap): ToneFillLines.Options {
    val profile = if (request.hasKey("profile") && !request.isNull("profile")) request.getMap("profile") else null
    return ToneFillLines.Options(
      pattern = request.getString("pattern")!!,
      angle = request.getInt("angle"),
      density = request.getDouble("density"),
      size = request.getString("size")!!,
      hand = request.getString("hand")!!,
      towardLight = request.getString("towardLight")!!,
      shape = request.getString("shape")!!,
      direction = request.getString("direction")!!,
      toward = request.getString("toward")!!,
      to = request.getDouble("to"),
      profile = profile?.let { ToneFillLines.Profile(it.getDouble("reach"), it.getString("boundary") == "hard", it.getBoolean("core")) },
    )
  }

  private fun packedMap(lines: List<ToneFillLines.Line>): WritableMap {
    val packed = ToneFillLines.pack(lines)
    val map = Arguments.createMap()
    map.putString("kinds", b64(packed.kinds))
    map.putString("widths", b64(packed.widths))
    map.putString("points", b64(packed.points))
    return map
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

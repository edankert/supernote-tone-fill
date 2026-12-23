package com.tonefill

import android.os.Handler
import android.os.Looper
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableMap
import com.ratta.supernote.pluginlib.NativePluginAPISpec

/**
 * The only Kotlin file that calls the Supernote's library (sn-plugin-lib), through the module JavaScript calls too,
 * NativePluginAPI. It makes the pen strokes of a fill, keeps them, and writes them to the sticker file.
 *
 * Every call to the library is made on React's native modules thread, where the calls from JavaScript arrive: the
 * Supernote keeps a tag under the plugin's identity, and a call from a thread of our own might count as the host's. An
 * answer may come on another thread, so the work goes back to that thread before the next call. JavaScript asks for the
 * strokes in groups, so other calls get their turn between two groups.
 *
 * Every Throwable is caught: the host's library may be another version than the one built against, and a method it
 * misses is an Error.
 */
class ToneFillHostLibrary(private val context: ReactApplicationContext) {
  private companion object {
    const val MODULE = "NativePluginAPI"
    const val FAILED = "E_TONE_HOST"
    /** A new pen stroke: element type 0. */
    const val ELEMENT_STROKE = 0.0
    /** The library's operation that replaces places in a list (REPLACE_POINT_AT_INDEX), as setRange does. */
    const val REPLACE = 5.0
    /** The three lists written to a new stroke, with the library's number of each. */
    val WRITTEN = listOf("points" to 2.0, "pressures" to 3.0, "flagDraw" to 5.0)
    /**
     * The lists the library's JavaScript puts on a new element (createElement) and on its stroke: name, the library's
     * number (ElementPointDataType) and kind of value. convertElement2Sticker is sent them with the element.
     */
    val ELEMENT_LISTS = listOf(Triple("angles", 0, "point"), Triple("contoursSrc", 1, "pointArray"))
    val STROKE_LISTS = listOf(
      Triple("points", 2, "point"),
      Triple("pressures", 3, "number"),
      Triple("eraseLineTrailNums", 4, "number"),
      Triple("flagDraw", 5, "boolean"),
      Triple("markPenDirection", 6, "point"),
      Triple("recognPoints", 7, "recognData"),
    )
    /** The fields the library's JavaScript takes off an element or its stroke when they are null (verifyParams). */
    val ELEMENT_FIELDS = listOf("uuid", "pageNum", "layerNum", "thickness", "numInPage", "maxX", "maxY", "recognizeResult")
    val STROKE_FIELDS = listOf("penColor", "penType", "penWidth")
    /** How long one call for a new element or one of its lists may take. */
    const val CALL_LIMIT_MS = 3000L
    /** How long writing the sticker may take, and how much longer for each element: about ten times what was measured. */
    const val STICKER_LIMIT_MS = 30_000L
    const val STICKER_LIMIT_EACH_MS = 30L
  }

  /** One stroke Kotlin keeps: its uuid, to release it by, and the element as it goes to the sticker. */
  private class Stroke(val uuid: String, val element: WritableMap)

  /** Times the limits. It never calls the library. */
  private val clock = Handler(Looper.getMainLooper())

  /** The strokes of the fill that is being made. Used on the library's thread only. */
  private val kept = KeptElements<Stroke> { library().recycleElement(it.uuid) }

  private fun library(): NativePluginAPISpec {
    val module: Any? = context.getNativeModule(MODULE)
    checkNotNull(module) { "the React context has no module $MODULE" }
    return module as? NativePluginAPISpec ?: throw IllegalStateException("the module $MODULE is a ${module.javaClass.name}")
  }

  /** One request from JavaScript: it is resolved or rejected once, and cleans up when it is rejected. */
  private inner class Run(private val promise: Promise) {
    private val started = System.nanoTime()
    var libraryNanos = 0L
    private var over = false
    var cleanUp: () -> Unit = {}

    fun onThread(block: () -> Unit) {
      context.runOnNativeModulesQueueThread {
        try {
          if (!over) {
            block()
          }
        } catch (t: Throwable) {
          fail(t.message ?: t.toString())
        }
      }
    }

    fun fail(why: String) {
      if (over) {
        return
      }
      over = true
      try {
        cleanUp()
      } catch (t: Throwable) {
        // The first reason is the one to report.
      }
      promise.reject(FAILED, why)
    }

    /** Resolves with the time of the library's calls and the rest of the time spent here, added to the answer. */
    fun done(answer: WritableMap) {
      over = true
      answer.putDouble("libraryMs", libraryNanos / 1_000_000.0)
      answer.putDouble("kotlinMs", (System.nanoTime() - started - libraryNanos) / 1_000_000.0)
      promise.resolve(answer)
    }

    /**
     * One call of the library, for a CallChain. The request fails when the call throws, rejects or does not answer in
     * limitMs; `late` gets an answer that comes after that.
     */
    fun step(what: String, limitMs: Long, late: (Any?) -> Unit, call: (Promise) -> Unit, then: (Any?) -> Unit): Step {
      var asked = 0L
      var took = 0L
      lateinit var answer: OneAnswer<Reply>
      val limit = Runnable {
        if (answer.giveUp()) {
          onThread { fail("no answer to $what in $limitMs ms") }
        }
      }
      return Step(
        call = { done ->
          answer = OneAnswer<Reply>(
            first = { reply ->
              took = System.nanoTime() - asked
              clock.removeCallbacks(limit)
              done(reply)
            },
            late = { reply ->
              context.runOnNativeModulesQueueThread {
                try {
                  late(reply.value)
                } catch (t: Throwable) {
                  // Nothing waits for this any more.
                }
              }
            },
          )
          asked = System.nanoTime()
          try {
            call(LibraryPromise(answer))
          } catch (t: Throwable) {
            answer.answer(Reply(null, "it threw $t"))
          }
        },
        then = { reply ->
          libraryNanos += took
          check(reply.rejected == null) { "$what was rejected: ${reply.rejected}" }
          then(reply.value)
        },
        waiting = { clock.postDelayed(limit, limitMs) },
      )
    }
  }

  private fun start(promise: Promise, block: (Run, NativePluginAPISpec) -> Unit) {
    val run = Run(promise)
    run.onThread { block(run, library()) }
  }

  /** The library's answer {success, result, error}. */
  private fun response(value: Any?, what: String): ReadableMap =
    value as? ReadableMap ?: throw IllegalStateException("$what answered $value")

  /** The library's answer, when it says success. */
  private fun succeeded(value: Any?, what: String): ReadableMap {
    val response = response(value, what)
    check(response.hasKey("success") && response.getBoolean("success")) {
      val error = if (response.hasKey("error")) response.getMap("error") else null
      "$what refused: ${error?.toHashMap() ?: "no reason given"}"
    }
    return response
  }

  /**
   * Makes one group of pen strokes, one stroke after the other, and keeps them for writeSticker. request is {fill, from,
   * strokes}: `from` is how many strokes of that fill are kept already, and an entry of `strokes` holds what JavaScript
   * would set on the element (src/supernote.ts strokeSpec), whose lists go to the library as they came, unrounded.
   * Resolves {count, libraryMs, kotlinMs}, where count is how many are kept now. When one fails, every stroke of the
   * fill is released.
   */
  fun makeStrokes(request: ReadableMap, promise: Promise) = start(promise) { run, library ->
    val fill = checkNotNull(request.getString("fill")) { "no fill named" }
    val strokes = checkNotNull(request.getArray("strokes")) { "no strokes to make" }
    val from = request.getInt("from")
    kept.open(fill, from)
    run.cleanUp = { kept.clear(fill) }
    var at = 0
    /** 0 asks for the element; 1 to 3 write its lists. */
    var part = 0
    var uuid = ""
    CallChain(run::onThread) {
      if (at == strokes.size()) {
        val answer = Arguments.createMap()
        answer.putInt("count", from + at)
        run.done(answer)
        null
      } else {
        val spec = checkNotNull(strokes.getMap(at)) { "stroke ${from + at} is missing" }
        if (part == 0) {
          run.step(
            "createElement",
            CALL_LIMIT_MS,
            late = { value -> (value as? ReadableMap)?.getMap("result")?.getString("uuid")?.let { library.recycleElement(it) } },
            call = { library.createElement(ELEMENT_STROKE, it) },
          ) { value ->
            val created = checkNotNull(succeeded(value, "createElement").getMap("result")) { "createElement gave no element" }
            uuid = checkNotNull(created.getString("uuid")) { "createElement gave an element without uuid" }
            kept.add(fill, Stroke(uuid, filled(created, uuid, spec)))
            part = 1
          }
        } else {
          val (name, number) = WRITTEN[part - 1]
          val values: ReadableArray = checkNotNull(spec.getArray(name)) { "a stroke without $name" }
          // A new list is empty, so it takes the places 0 to -1.
          val places = Arguments.createArray()
          places.pushDouble(0.0)
          places.pushDouble(-1.0)
          run.step(
            "setRange of $name",
            CALL_LIMIT_MS,
            late = {},
            call = { library.opElementPointData(uuid, number, REPLACE, places, Arguments.createArray(), values, it) },
          ) { value ->
            check(value == true) { "setRange of $name failed" }
            if (part == WRITTEN.size) {
              part = 0
              at++
            } else {
              part++
            }
          }
        }
      }
    }.run()
  }

  /**
   * Writes the strokes kept for a fill to the sticker file, and after them the elements JavaScript hands over (copies of
   * nearby tone). request is {fill, count, machineType, stickerPath, extra}. Resolves the library's answer {success,
   * result, error} with libraryMs and kotlinMs. The strokes are still kept afterwards, for a second write.
   */
  fun writeSticker(request: ReadableMap, promise: Promise) = start(promise) { run, library ->
    val fill = checkNotNull(request.getString("fill")) { "no fill named" }
    run.cleanUp = { kept.clear(fill) }
    val elements = Arguments.createArray()
    // A map of the bridge is used up when it is put into another one, so each is copied.
    kept.all(fill, request.getInt("count")).forEach { elements.pushMap(copy(it.element)) }
    val extra = checkNotNull(request.getArray("extra")) { "no list of extra elements" }
    for (i in 0 until extra.size()) {
      elements.pushMap(asSent(checkNotNull(extra.getMap(i)) { "extra element $i is missing" }))
    }
    val count = elements.size()
    val params = Arguments.createMap()
    params.putDouble("machineType", request.getDouble("machineType"))
    params.putArray("elements", elements)
    params.putString("stickerPath", request.getString("stickerPath"))
    var write: Step? = run.step(
      "convertElement2Sticker",
      STICKER_LIMIT_MS + STICKER_LIMIT_EACH_MS * count,
      late = {},
      call = { library.convertElement2Sticker(params, it) },
    ) { value -> run.done(copy(response(value, "convertElement2Sticker"))) }
    CallChain(run::onThread) { write.also { write = null } }.run()
  }

  /** Releases the strokes kept for a fill; JavaScript has written its last sticker, or has given up. */
  fun releaseStrokes(fill: String, promise: Promise) = start(promise) { run, _ ->
    kept.clear(fill)
    run.done(Arguments.createMap())
  }

  private fun copy(map: ReadableMap): WritableMap = Arguments.createMap().also { it.merge(map) }

  /** A copy without the fields of `names` that are null. */
  private fun withoutNulls(map: ReadableMap, names: List<String>): WritableMap {
    val nulls = names.filter { map.hasKey(it) && map.isNull(it) }
    return if (nulls.isEmpty()) copy(map) else Arguments.makeNativeMap(map.toHashMap().filterKeys { it !in nulls })
  }

  /** An element as the library's JavaScript sends it to the native side. */
  private fun asSent(element: ReadableMap): WritableMap {
    val sent = withoutNulls(element, ELEMENT_FIELDS)
    element.takeIf { it.hasKey("stroke") }?.getMap("stroke")?.let { sent.putMap("stroke", withoutNulls(it, STROKE_FIELDS)) }
    return sent
  }

  /** Puts on the map each list that it does not have, as createElement of the library's JavaScript does. */
  private fun addLists(map: WritableMap, uuid: String, lists: List<Triple<String, Int, String>>) {
    for ((name, type, kind) in lists) {
      if (!map.hasKey(name) || map.isNull(name)) {
        val list = Arguments.createMap()
        list.putString("uuid", uuid)
        list.putInt("type", type)
        list.putInt("_size", -1)
        list.putMap("cache", Arguments.createMap())
        list.putArray("cacheRanges", Arguments.createArray())
        list.putString("dataType", kind)
        map.putMap(name, list)
      }
    }
  }

  /** The new element with the fields of the stroke set and the library's lists on it. */
  private fun filled(created: ReadableMap, uuid: String, spec: ReadableMap): WritableMap {
    val element = withoutNulls(created, ELEMENT_FIELDS)
    if (created.hasKey("numInPage") && (created.isNull("numInPage") || created.getDouble("numInPage") < 1)) {
      element.putDouble("numInPage", 1.0)
    }
    for (name in listOf("pageNum", "layerNum", "thickness")) {
      element.putDouble(name, spec.getDouble(name))
    }
    element.putString("userData", spec.getString("userData"))
    val stroke = created.getMap("stroke")?.let { withoutNulls(it, STROKE_FIELDS) } ?: Arguments.createMap()
    stroke.putDouble("penType", spec.getDouble("penType"))
    stroke.putDouble("penColor", spec.getDouble("penColor"))
    addLists(stroke, uuid, STROKE_LISTS)
    element.putMap("stroke", stroke)
    val box = Arguments.createMap()
    created.getMap("recognizeResult")?.let { box.merge(it) }
    box.merge(checkNotNull(spec.getMap("recognizeResult")) { "a stroke without its box" })
    element.putMap("recognizeResult", box)
    addLists(element, uuid, ELEMENT_LISTS)
    return element
  }
}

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
import java.util.concurrent.atomic.AtomicReference

/**
 * The only Kotlin file that calls the Supernote's library (sn-plugin-lib), through the module JavaScript calls too,
 * NativePluginAPI. TRIAL (TASK-0080 step 2): it shows on the tablet whether that works at all.
 *
 * Every call to the library is made on React's native modules thread, where the calls from JavaScript arrive: the
 * Supernote keeps a tag under the plugin's identity, and a call from a thread of our own might count as the host's. An
 * answer may come on another thread, so the work goes back to that thread before the next call. Every step is a task of
 * its own on the thread, so other calls get their turn in between.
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
    /** The three lists of a stroke, with the library's number of each. */
    val LISTS = listOf("points" to 2.0, "pressures" to 3.0, "flagDraw" to 5.0)
    /** How long one call for a new element or one of its lists may take, and one read of the page or sticker. */
    const val CALL_LIMIT_MS = 3000L
    const val LONG_LIMIT_MS = 30000L
    /** How many elements are released in one task on the thread. */
    const val RELEASED_AT_ONCE = 200
  }

  /** Times the limits. It never calls the library. */
  private val clock = Handler(Looper.getMainLooper())

  private fun library(): NativePluginAPISpec {
    val module: Any? = context.getNativeModule(MODULE)
    checkNotNull(module) { "the React context has no module $MODULE" }
    return module as? NativePluginAPISpec ?: throw IllegalStateException("the module $MODULE is a ${module.javaClass.name}")
  }

  /** One request from JavaScript: it is resolved or rejected once, and cleans up when it is rejected. */
  private inner class Run(private val promise: Promise) {
    private val started = System.nanoTime()
    private var libraryNanos = 0L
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

    private fun fail(why: String) {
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
     * Makes one call of the library and goes on with what it resolved, in a task of its own on the library's thread.
     * The request fails when the call throws, rejects or does not answer in limitMs; `late` gets an answer that comes
     * after that. Call it on the library's thread only.
     */
    fun ask(what: String, limitMs: Long, late: (Any?) -> Unit, call: (Promise) -> Unit, then: (Any?) -> Unit) {
      val asked = System.nanoTime()
      val threw = AtomicReference<Throwable?>(null)
      lateinit var limit: Runnable
      val answer = OneAnswer<Reply>(
        first = { reply ->
          val took = System.nanoTime() - asked
          clock.removeCallbacks(limit)
          onThread {
            libraryNanos += took
            val thrown = threw.get()
            check(thrown == null) { "$what threw $thrown" }
            check(reply.rejected == null) { "$what was rejected: ${reply.rejected}" }
            then(reply.value)
          }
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
      limit = Runnable {
        if (answer.giveUp()) {
          onThread { fail("no answer to $what in $limitMs ms") }
        }
      }
      clock.postDelayed(limit, limitMs)
      try {
        call(LibraryPromise(answer))
      } catch (t: Throwable) {
        threw.set(t)
        answer.answer(Reply(null, t.toString()))
      }
    }
  }

  private fun start(promise: Promise, block: (Run, NativePluginAPISpec) -> Unit) {
    val run = Run(promise)
    run.onThread { block(run, library()) }
  }

  /** The library's answer {success, result, error}, when it says success. */
  private fun succeeded(value: Any?, what: String): ReadableMap {
    val response = value as? ReadableMap ?: throw IllegalStateException("$what answered $value")
    check(response.hasKey("success") && response.getBoolean("success")) {
      val error = if (response.hasKey("error")) response.getMap("error") else null
      "$what refused: ${error?.toHashMap() ?: "no reason given"}"
    }
    return response
  }

  private fun release(library: NativePluginAPISpec, uuids: List<String>) = uuids.forEach { library.recycleElement(it) }

  /**
   * Makes one pen stroke for each entry of request.strokes, one after the other. An entry holds what JavaScript would set
   * on the element (src/supernote.ts strokeSpec), and its lists go to the library as they came, unrounded. Resolves
   * {elements, libraryMs, kotlinMs}: the elements as createElement gave them, with those fields set, in the same order.
   * When one fails, every element made is released.
   */
  fun makeStrokes(request: ReadableMap, promise: Promise) = start(promise) { run, library ->
    val strokes = checkNotNull(request.getArray("strokes")) { "no strokes to make" }
    val made = Arguments.createArray()
    val uuids = ArrayList<String>()
    run.cleanUp = { release(library, uuids) }
    fun next(i: Int) {
      if (i == strokes.size()) {
        val answer = Arguments.createMap()
        answer.putArray("elements", made)
        run.done(answer)
        return
      }
      val spec = checkNotNull(strokes.getMap(i)) { "stroke $i is missing" }
      makeStroke(run, library, spec, uuids) { element ->
        made.pushMap(element)
        next(i + 1)
      }
    }
    next(0)
  }

  private fun makeStroke(run: Run, library: NativePluginAPISpec, spec: ReadableMap, uuids: MutableList<String>, then: (WritableMap) -> Unit) {
    run.ask(
      "createElement",
      CALL_LIMIT_MS,
      late = { value -> (value as? ReadableMap)?.getMap("result")?.getString("uuid")?.let { library.recycleElement(it) } },
      call = { library.createElement(ELEMENT_STROKE, it) },
    ) { value ->
      val created = checkNotNull(succeeded(value, "createElement").getMap("result")) { "createElement gave no element" }
      val uuid = checkNotNull(created.getString("uuid")) { "createElement gave an element without uuid" }
      uuids.add(uuid)
      val element = filled(created, spec)
      writeList(run, library, uuid, spec, 0) { then(element) }
    }
  }

  /** A copy of the new element with the fields of the stroke set. A map of the bridge can be used up, so each is copied. */
  private fun filled(created: ReadableMap, spec: ReadableMap): WritableMap {
    val element = Arguments.createMap()
    element.merge(created)
    for (name in listOf("pageNum", "layerNum", "thickness")) {
      element.putDouble(name, spec.getDouble(name))
    }
    element.putString("userData", spec.getString("userData"))
    val stroke = Arguments.createMap()
    created.getMap("stroke")?.let { stroke.merge(it) }
    stroke.putDouble("penType", spec.getDouble("penType"))
    stroke.putDouble("penColor", spec.getDouble("penColor"))
    element.putMap("stroke", stroke)
    val box = Arguments.createMap()
    created.getMap("recognizeResult")?.let { box.merge(it) }
    box.merge(checkNotNull(spec.getMap("recognizeResult")) { "a stroke without its box" })
    element.putMap("recognizeResult", box)
    return element
  }

  /** Writes the lists of a new stroke, from number `at` on. A new list is empty, so it takes the places 0 to -1. */
  private fun writeList(run: Run, library: NativePluginAPISpec, uuid: String, spec: ReadableMap, at: Int, then: () -> Unit) {
    if (at == LISTS.size) {
      then()
      return
    }
    val (name, number) = LISTS[at]
    val values: ReadableArray = checkNotNull(spec.getArray(name)) { "a stroke without $name" }
    val places = Arguments.createArray()
    places.pushDouble(0.0)
    places.pushDouble(-1.0)
    run.ask(
      "setRange of $name",
      CALL_LIMIT_MS,
      late = {},
      call = { library.opElementPointData(uuid, number, REPLACE, places, Arguments.createArray(), values, it) },
    ) { value ->
      check(value == true) { "setRange of $name failed" }
      writeList(run, library, uuid, spec, at + 1, then)
    }
  }

  /** The uuids of the elements a read answered with. */
  private fun uuidsOf(elements: ReadableArray?): List<String> =
    if (elements == null) emptyList() else (0 until elements.size()).mapNotNull { elements.getMap(it)?.getString("uuid") }

  /** Times one read of elements and releases what it gave. Resolves {count, libraryMs, kotlinMs}. */
  private fun timeRead(what: String, promise: Promise, read: (NativePluginAPISpec, Promise) -> Unit) = start(promise) { run, library ->
    run.ask(
      what,
      LONG_LIMIT_MS,
      late = { value -> release(library, uuidsOf((value as? ReadableMap)?.getArray("result"))) },
      call = { read(library, it) },
    ) { value ->
      val uuids = uuidsOf(succeeded(value, what).getArray("result"))
      fun releaseFrom(at: Int) {
        if (at >= uuids.size) {
          val answer = Arguments.createMap()
          answer.putInt("count", uuids.size)
          run.done(answer)
          return
        }
        release(library, uuids.subList(at, minOf(at + RELEASED_AT_ONCE, uuids.size)))
        run.onThread { releaseFrom(at + RELEASED_AT_ONCE) }
      }
      releaseFrom(0)
    }
  }

  fun timeElements(page: Double, notePath: String, promise: Promise) =
    timeRead("getElements", promise) { library, answer -> library.getElements(page, notePath, answer) }

  /** The selection stays: this only reads it. */
  fun timeLassoElements(promise: Promise) = timeRead("getLassoElements", promise) { library, answer -> library.getLassoElements(answer) }

  /**
   * Times convertElement2Sticker with the parameters JavaScript would send. JavaScript names a file of its own for this,
   * never the fill's sticker, and nothing is put on the page. Resolves {libraryMs, kotlinMs}.
   */
  fun timeSticker(params: ReadableMap, promise: Promise) = start(promise) { run, library ->
    run.ask("convertElement2Sticker", LONG_LIMIT_MS, late = {}, call = { library.convertElement2Sticker(params, it) }) { value ->
      val response = succeeded(value, "convertElement2Sticker")
      check(response.hasKey("result") && response.getBoolean("result")) { "convertElement2Sticker answered false" }
      run.done(Arguments.createMap())
    }
  }
}

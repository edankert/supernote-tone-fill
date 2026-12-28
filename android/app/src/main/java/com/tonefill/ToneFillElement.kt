package com.tonefill

import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap

/**
 * The maps ToneFillHostLibrary sends to the Supernote's library for an element. How a map or an array of the bridge is
 * made is handed in: the plugin hands in React Native's native ones, which a computer cannot load, and JUnit its
 * Java-only ones.
 */
class ToneFillElements(
  private val newMap: () -> WritableMap,
  private val newArray: () -> WritableArray,
  private val mapOf: (Map<String, Any?>) -> WritableMap,
) {
  private companion object {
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
  }

  fun copy(map: ReadableMap): WritableMap = newMap().also { it.merge(map) }

  /** A copy without the fields of `names` that are null. */
  private fun withoutNulls(map: ReadableMap, names: List<String>): WritableMap {
    val nulls = names.filter { map.hasKey(it) && map.isNull(it) }
    return if (nulls.isEmpty()) copy(map) else mapOf(map.toHashMap().filterKeys { it !in nulls })
  }

  /** An element as the library's JavaScript sends it to the native side. */
  fun asSent(element: ReadableMap): WritableMap {
    val sent = withoutNulls(element, ELEMENT_FIELDS)
    element.takeIf { it.hasKey("stroke") }?.getMap("stroke")?.let { sent.putMap("stroke", withoutNulls(it, STROKE_FIELDS)) }
    return sent
  }

  /** Puts on the map each list that it does not have, as createElement of the library's JavaScript does. */
  private fun addLists(map: WritableMap, uuid: String, lists: List<Triple<String, Int, String>>) {
    for ((name, type, kind) in lists) {
      if (!map.hasKey(name) || map.isNull(name)) {
        val list = newMap()
        list.putString("uuid", uuid)
        list.putInt("type", type)
        list.putInt("_size", -1)
        list.putMap("cache", newMap())
        list.putArray("cacheRanges", newArray())
        list.putString("dataType", kind)
        map.putMap(name, list)
      }
    }
  }

  /**
   * The new element as it is kept for the sticker (filled). When that throws, the element is released by its uuid before
   * the error goes on: it is not kept yet, so releasing the fill would not reach it.
   */
  fun made(created: ReadableMap, uuid: String, spec: ReadableMap, release: (String) -> Unit): WritableMap =
    try {
      filled(created, uuid, spec)
    } catch (t: Throwable) {
      // The first reason is the one to report.
      runCatching { release(uuid) }
      throw t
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
    val stroke = created.getMap("stroke")?.let { withoutNulls(it, STROKE_FIELDS) } ?: newMap()
    stroke.putDouble("penType", spec.getDouble("penType"))
    stroke.putDouble("penColor", spec.getDouble("penColor"))
    addLists(stroke, uuid, STROKE_LISTS)
    element.putMap("stroke", stroke)
    val box = newMap()
    created.getMap("recognizeResult")?.let { box.merge(it) }
    box.merge(checkNotNull(spec.getMap("recognizeResult")) { "a stroke without its box" })
    element.putMap("recognizeResult", box)
    addLists(element, uuid, ELEMENT_LISTS)
    return element
  }
}

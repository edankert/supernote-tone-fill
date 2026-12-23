package com.tonefill

/**
 * Plain Kotlin that needs no Android classes, so JUnit can run it on a computer. The tone work of the next tasks
 * (the closed-area search in ToneFillArea, its lines in ToneFillLines, the band beside the lines in ToneFillBand, its lines in ToneFillEdgeLines) goes in this file's neighbours the same way.
 */
object ToneFillNative {
  /** Raised whenever the module's answers change shape, so the screen can tell an old module from a new one. */
  const val VERSION = 9

  /** The text the module reports with its version, for the log and the tablet checks. */
  fun describe(version: Int = VERSION): String = "ToneFillGrid v$version"
}

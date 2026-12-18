package com.tonefill

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

/**
 * Tone Fill's own native module. For now it only answers with its version; the closed-area search and the band
 * beside the lines are added to it by later tasks. The name is Tone Fill's alone because every plugin shares one host process.
 */
class ToneFillGridModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {

  override fun getName(): String = "ToneFillGrid"

  /** Resolves the module's version number (ToneFillNative.VERSION). */
  @ReactMethod
  fun version(promise: Promise) {
    promise.resolve(ToneFillNative.VERSION)
  }
}

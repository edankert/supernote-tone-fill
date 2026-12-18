package com.tonefill

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Runs on a computer: cd android && ./gradlew :app:testDebugUnitTest */
class ToneFillNativeTest {

  @Test
  fun versionIsPositive() {
    assertTrue(ToneFillNative.VERSION >= 1)
  }

  @Test
  fun describeNamesTheModuleAndItsVersion() {
    assertEquals("ToneFillGrid v1", ToneFillNative.describe(1))
    assertEquals("ToneFillGrid v${ToneFillNative.VERSION}", ToneFillNative.describe())
  }
}

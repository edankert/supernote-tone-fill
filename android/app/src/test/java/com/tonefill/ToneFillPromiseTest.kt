package com.tonefill

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ToneFillPromiseTest {
  private val first = ArrayList<Reply>()
  private val late = ArrayList<Reply>()
  private val answer = OneAnswer<Reply>(first = { first.add(it) }, late = { late.add(it) })

  @Test
  fun takesTheFirstAnswerOnly() {
    val promise = LibraryPromise(answer)
    promise.resolve(true)
    promise.resolve(false)
    promise.reject("E", "no")
    assertEquals(listOf(Reply(true, null)), first)
    assertTrue(late.isEmpty())
    assertFalse(answer.giveUp())
  }

  @Test
  fun aRejectionIsAnAnswerWithItsReason() {
    LibraryPromise(answer).reject("E_CODE", "the page is gone")
    assertEquals(listOf(Reply(null, "the page is gone")), first)
  }

  @Test
  fun aRejectionWithoutAMessageGivesWhatItHas() {
    LibraryPromise(answer).reject("E_CODE", null as Throwable?)
    assertEquals(listOf(Reply(null, "E_CODE")), first)
  }

  @Test
  fun anAnswerAfterGivingUpIsLate() {
    assertTrue(answer.giveUp())
    assertFalse(answer.giveUp())
    LibraryPromise(answer).resolve("element")
    LibraryPromise(answer).resolve("again")
    assertTrue(first.isEmpty())
    assertEquals(listOf(Reply("element", null)), late)
  }
}

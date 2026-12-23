package com.tonefill

import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test

/** Runs on a computer: cd android && ./gradlew :app:testDebugUnitTest */
class ToneFillChainTest {

  /** A chain of `count` steps whose answers come as `answer` gives them; what was posted and done is noted. */
  private class Chain(count: Int, answer: (Int, (Reply) -> Unit) -> Unit) {
    val posted = ArrayList<() -> Unit>()
    val done = ArrayList<Any?>()
    var waited = 0
    var finished = false
    private var at = 0
    val chain = CallChain({ posted.add(it) }) {
      if (at == count) {
        finished = true
        null
      } else {
        val i = at++
        Step(call = { answer(i, it) }, then = { done.add(it.value) }, waiting = { waited++ })
      }
    }
  }

  @Test
  fun answersGivenAtOnceAreTakenInOneLoopWithoutAPost() {
    val c = Chain(100_000) { i, give -> give(Reply(i, null)) }
    c.chain.run()
    assertEquals(100_000, c.done.size)
    assertEquals(true, c.finished)
    assertEquals(0, c.posted.size)
    assertEquals(0, c.waited)
  }

  @Test
  fun anAnswerThatComesLaterIsPostedAndTheChainGoesOnFromThere() {
    var held: ((Reply) -> Unit)? = null
    val c = Chain(3) { i, give -> if (i == 1) held = give else give(Reply(i, null)) }
    c.chain.run()
    assertEquals(listOf<Any?>(0), c.done)
    assertEquals(1, c.waited)
    held!!(Reply(1, null))
    assertEquals(listOf<Any?>(0), c.done)
    c.posted.removeAt(0)()
    assertEquals(listOf<Any?>(0, 1, 2), c.done)
    assertEquals(true, c.finished)
  }

  @Test
  fun anAnswerOnAnotherThreadIsPostedEvenWhileTheCallRuns() {
    val c = Chain(1) { i, give ->
      val other = Thread { give(Reply(i, null)) }
      other.start()
      other.join()
    }
    c.chain.run()
    assertEquals(emptyList<Any?>(), c.done)
    assertEquals(1, c.posted.size)
    c.posted.removeAt(0)()
    assertEquals(listOf<Any?>(0), c.done)
  }

  private val released = ArrayList<String>()
  private val kept = KeptElements<String> { released.add(it) }

  private fun fill(name: String, count: Int) {
    kept.open(name, 0)
    repeat(count) { kept.add(name, "$name$it") }
  }

  @Test
  fun keepsAFillInTheOrderOfItsGroups() {
    fill("a", 2)
    kept.open("a", 2)
    kept.add("a", "a2")
    assertEquals(listOf("a0", "a1", "a2"), kept.all("a", 3))
    assertEquals(emptyList<String>(), released)
  }

  @Test
  fun aNewFillReleasesTheOneBeforeAndRefusesItsGroups() {
    fill("a", 2)
    fill("b", 1)
    assertEquals(listOf("a0", "a1"), released)
    assertThrows(IllegalStateException::class.java) { kept.open("a", 2) }
    assertThrows(IllegalStateException::class.java) { kept.all("a", 1) }
    assertThrows(IllegalStateException::class.java) { kept.add("a", "a2") }
    assertEquals(listOf("a0", "a1", "a2"), released)
    assertEquals(listOf("b0"), kept.all("b", 1))
  }

  @Test
  fun aGroupThatDoesNotFollowOnIsRefused() {
    fill("a", 2)
    assertThrows(IllegalStateException::class.java) { kept.open("a", 1) }
    assertThrows(IllegalStateException::class.java) { kept.all("a", 3) }
  }

  @Test
  fun clearReleasesOnceAndOnlyTheNamedFill() {
    fill("a", 2)
    kept.clear("other")
    assertEquals(emptyList<String>(), released)
    kept.clear("a")
    kept.clear("a")
    assertEquals(listOf("a0", "a1"), released)
    assertThrows(IllegalStateException::class.java) { kept.open("a", 2) }
  }

  @Test
  fun oneThatCannotBeReleasedDoesNotKeepTheOthers() {
    val gone = ArrayList<Int>()
    val some = KeptElements<Int> {
      check(it != 0) { "no" }
      gone.add(it)
    }
    some.open("a", 0)
    some.add("a", 0)
    some.add("a", 1)
    some.clear("a")
    assertEquals(listOf(1), gone)
  }
}

package com.tonefill

/*
 * What ToneFillHostLibrary does that needs no Android class, so JUnit can run it on a computer.
 */

/**
 * One call to wait for. `call` makes it and hands its answer to the function it is given, on any thread; `waiting` runs
 * when `call` came back without an answer.
 */
class Step(val call: ((Reply) -> Unit) -> Unit, val then: (Reply) -> Unit, val waiting: () -> Unit = {})

/**
 * Makes the steps `next` gives, one after the other, until it gives null. An answer that is there when the call comes back
 * is used in the same loop, so hundreds of calls do not become calls inside calls. Any other answer, later or on another
 * thread, is handed to `post`, which runs it on the thread `run` was called on.
 */
class CallChain(private val post: (() -> Unit) -> Unit, private val next: () -> Step?) {
  fun run() {
    while (true) {
      val step = next() ?: return
      val caller = Thread.currentThread()
      var calling = true
      var atOnce: Reply? = null
      step.call { reply ->
        if (Thread.currentThread() === caller && calling) {
          atOnce = reply
        } else {
          post {
            step.then(reply)
            run()
          }
        }
      }
      calling = false
      val reply = atOnce
      if (reply == null) {
        step.waiting()
        return
      }
      step.then(reply)
    }
  }
}

/**
 * What is kept for the one fill that is being made. Starting another fill releases it, and so does `clear`. A group of a
 * fill that is not the current one is refused.
 */
class KeptElements<T>(private val release: (T) -> Unit) {
  private var fill: String? = null
  private val kept = ArrayList<T>()

  /** Called for each group, before it is made. `from` is how many the fill has so far: 0 starts a fill. */
  fun open(fill: String, from: Int) {
    if (from == 0) {
      clear()
      this.fill = fill
    } else {
      all(fill, from)
    }
  }

  /** Keeps one more. What comes for another fill is released at once. */
  fun add(fill: String, item: T) {
    if (fill != this.fill) {
      release(item)
      throw IllegalStateException("the fill $fill is no longer the current one")
    }
    kept.add(item)
  }

  /** The fill's elements in the order they were added; there have to be `count` of them. */
  fun all(fill: String, count: Int): List<T> {
    check(fill == this.fill) { "the fill $fill is not the current one" }
    check(kept.size == count) { "the fill $fill has ${kept.size} elements, not $count" }
    return kept
  }

  /** Releases what is kept, when it is this fill's. */
  fun clear(fill: String) {
    if (fill == this.fill) {
      clear()
    }
  }

  private fun clear() {
    // One that cannot be released does not keep the others.
    kept.forEach { runCatching { release(it) } }
    kept.clear()
    fill = null
  }
}

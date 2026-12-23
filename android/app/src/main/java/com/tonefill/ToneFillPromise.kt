package com.tonefill

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.WritableMap

/**
 * Takes one answer and no second one, or gives up waiting for it. An answer that comes after giving up goes to `late`,
 * so what it brought can be released. A second answer after a first is dropped: what the first brought is in use.
 * The library may answer on any thread.
 */
class OneAnswer<T>(private val first: (T) -> Unit, private val late: (T) -> Unit = {}) {
  private enum class State { WAITING, ANSWERED, GIVEN_UP }

  private var state = State.WAITING

  fun answer(value: T) {
    val before = synchronized(this) {
      val was = state
      state = State.ANSWERED
      was
    }
    when (before) {
      State.WAITING -> first(value)
      State.GIVEN_UP -> late(value)
      State.ANSWERED -> {}
    }
  }

  /** Stops waiting. True when no answer had come, so the caller is the one to go on without it. */
  @Synchronized
  fun giveUp(): Boolean {
    if (state != State.WAITING) {
      return false
    }
    state = State.GIVEN_UP
    return true
  }
}

/** What a call of the library came to: the value it resolved, or why it rejected. */
data class Reply(val value: Any?, val rejected: String?)

/** The plugin's own Promise, handed to the library's methods in place of the one JavaScript would give. */
class LibraryPromise(private val answer: OneAnswer<Reply>) : Promise {
  private fun refused(why: String?) = answer.answer(Reply(null, why ?: "no reason given"))

  override fun resolve(value: Any?) = answer.answer(Reply(value, null))

  override fun reject(code: String, message: String?) = refused(message ?: code)

  override fun reject(code: String, throwable: Throwable?) = refused(throwable?.message ?: code)

  override fun reject(code: String, message: String?, throwable: Throwable?) = refused(message ?: throwable?.message ?: code)

  override fun reject(throwable: Throwable) = refused(throwable.message ?: throwable.toString())

  override fun reject(throwable: Throwable, userInfo: WritableMap) = refused(throwable.message ?: throwable.toString())

  override fun reject(code: String, userInfo: WritableMap) = refused(code)

  override fun reject(code: String, throwable: Throwable?, userInfo: WritableMap) = refused(throwable?.message ?: code)

  override fun reject(code: String, message: String?, userInfo: WritableMap) = refused(message ?: code)

  override fun reject(code: String?, message: String?, throwable: Throwable?, userInfo: WritableMap?) =
    refused(message ?: throwable?.message ?: code)

  @Deprecated("The library's methods may still call it.")
  override fun reject(message: String) = refused(message)
}

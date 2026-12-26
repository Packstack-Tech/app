import { useEffect, useState } from 'react'

/** `value`, once it has stopped changing for `delay` ms. */
export const useDebounced = <T>(value: T, delay = 400) => {
  const [settled, setSettled] = useState(value)

  useEffect(() => {
    const timeout = setTimeout(() => setSettled(value), delay)
    return () => clearTimeout(timeout)
  }, [value, delay])

  return settled
}

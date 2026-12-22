// The shared player. main.js loads this file, so it is ready before the first tap.

// A few milliseconds of silence, inside the code so it needs no network.
const SILENCE =
  'data:audio/wav;base64,UklGRkwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSgAAACAgICAgICA'
  + 'gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'

// Safari refuses a sound that no tap started, for example when a review opens. But once a tap
// has started an element, this element can play at any time. So the whole app uses this one.
export const player = new Audio()

// Set while the silent start is not finished.
let unlocking = null
// True during a tap: a sound started now must not wait, or it loses the permission of the tap.
let tapping = false



// The first tap anywhere starts the player in silence.
function unlock() {
  tapping = true
  setTimeout(() => { tapping = false })
  player.src = SILENCE
  const attempt = player.play().then(stopUnlocking, () => {
    // A real sound replaced the silence, or the browser refused: the next tap tries again.
  }).finally(() => { if (unlocking === attempt) unlocking = null })
  unlocking = attempt
}



export const stopUnlocking = () => document.removeEventListener('click', unlock, true)
export const isUnlockPending = () => Boolean(unlocking) && !tapping
export const waitForUnlock = () => unlocking

document.addEventListener('click', unlock, true)

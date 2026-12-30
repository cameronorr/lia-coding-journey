/**
 * The site owner's feedback button. It's shared with their other sites and lives in the ring-theory repository.
 * It loads only in a browser the owner has turned it on in, so nobody else ever sees or downloads it.
 */
export function ownerFeedback() {
  try {
    if (!localStorage.getItem('feedback-key') && !location.hash.startsWith('#feedback=')) return
  } catch {
    return
  }
  Object.assign(window, { feedbackVersion: __VERSION__ })
  const script = document.createElement('script')
  script.src = 'https://ring-theory.orrca14.workers.dev/feedback.js'
  document.head.append(script)
}

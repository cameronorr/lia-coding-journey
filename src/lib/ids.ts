import type { Lesson, Step } from '../content/types'

/** Where a step's progress is saved. Built from words, so adding or moving steps doesn't mix up anyone's work. */
export const stepId = (lesson: Lesson, step: Step) =>
  `${lesson.id}/${step.kind}-${step.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`

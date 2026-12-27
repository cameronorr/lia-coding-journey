import { chapter1 } from './chapter1'
import { chapter2 } from './chapter2'
import { chapter3 } from './chapter3'
import { chapter4 } from './chapter4'
import { chapter5 } from './chapter5'
import { chapter6 } from './chapter6'
import type { Chapter, Lesson } from './types'

export const chapters: Chapter[] = [chapter1, chapter2, chapter3, chapter4, chapter5, chapter6]

export const lessons: Lesson[] = chapters.flatMap((chapter) => chapter.lessons)

export const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]))

export const chapterOf = (lessonId: string): Chapter =>
  chapters.find((chapter) => chapter.lessons.some((lesson) => lesson.id === lessonId))!

export const lessonAfter = (lessonId: string): Lesson | undefined =>
  lessons[lessons.findIndex((lesson) => lesson.id === lessonId) + 1]

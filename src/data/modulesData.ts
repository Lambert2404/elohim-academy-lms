import type { Module } from '../types/curriculum';
import { modulesPart1 } from './modules/part1';
import { modulesPart2 } from './modules/part2';
import { modulesPart3 } from './modules/part3';

export const allModules: Module[] = [
  ...modulesPart1,
  ...modulesPart2,
  ...modulesPart3
];

export function getModuleById(id: number): Module | undefined {
  return allModules.find(m => m.id === id);
}

export function getModuleBySlug(slug: string): Module | undefined {
  return allModules.find(m => m.slug === slug);
}

export function getTotalCourseStats() {
  const totalHours = allModules.reduce((sum, m) => sum + m.durationHours, 0);
  const totalLessons = allModules.reduce((sum, m) => sum + m.lessons.length, 0);
  const totalQuizQuestions = allModules.reduce((sum, m) => sum + m.quiz.questions.length, 0);
  return {
    moduleCount: allModules.length,
    totalHours: Number(totalHours.toFixed(1)),
    totalLessons,
    totalQuizQuestions
  };
}

/**
 * @fileoverview Main layout wrapper for all non-training pages.
 *
 * Provides:
 * - Tab bar navigation at the bottom (Home, Workouts, Analytics, Profile)
 * - Floating timer button when rest timer is minimized during active workout
 * - Conditional rendering based on workout state
 *
 * The Training page does NOT use this layout (it's rendered directly)
 * to provide fullscreen focus during active workouts.
 */

import React from 'react'
import { TabBar } from './TabBar'
import { useTrainingStore } from '@/stores'
import { FloatingTimer } from '../training/FloatingTimer'

/**
 * LayoutProps - Props for the Layout component.
 * @typedef {Object} LayoutProps
 * @property {React.ReactNode} children - Page content to render inside layout
 */
interface LayoutProps {
    children: React.ReactNode
}

/**
 * Layout - Main application layout wrapper.
 *
 * Shows:
 * - children: the current page content
 * - FloatingTimer: if workout is active and timer is minimized
 * - TabBar: if no workout is active (bottom navigation)
 *
 * @example
 * <Layout>
 *   <Home />
 * </Layout>
 */
export const Layout: React.FC<LayoutProps> = ({ children }) => {
    const { isWorkoutActive, restTimerActive, isTimerMinimized } = useTrainingStore()

    return (
        <div className="app-container">
            {children}
            {isWorkoutActive && restTimerActive && isTimerMinimized && <FloatingTimer />}
            {!isWorkoutActive && <TabBar />}
        </div>
    )
}

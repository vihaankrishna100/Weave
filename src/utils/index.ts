/**
 * Utility functions for the application
 */

import { ChatNode } from '@/types';

/**
 * Calculates euclidean distance between centers of two nodes
 * @param node1 - First node
 * @param node2 - Second node
 * @returns Distance in pixels
 */
export function calculateNodeDistance(node1: ChatNode, node2: ChatNode): number {
  const centerX1 = node1.x + node1.width / 2;
  const centerY1 = node1.y + node1.height / 2;
  const centerX2 = node2.x + node2.width / 2;
  const centerY2 = node2.y + node2.height / 2;
  
  return Math.sqrt(Math.pow(centerX2 - centerX1, 2) + Math.pow(centerY2 - centerY1, 2));
}

/**
 * Generates unique ID based on current timestamp
 * @returns Unique string identifier
 */
export function generateNodeId(): string {
  return Date.now().toString();
}

/**
 * Constrains value within specified bounds
 * @param value - Value to constrain
 * @param min - Minimum allowed value
 * @param max - Maximum allowed value (optional)
 * @returns Constrained value
 */
export function clamp(value: number, min: number, max?: number): number {
  if (max !== undefined) {
    return Math.min(Math.max(value, min), max);
  }
  return Math.max(value, min);
}

/**
 * Generates random position within specified bounds
 * @param maxX - Maximum X coordinate
 * @param maxY - Maximum Y coordinate
 * @param margin - Margin from edges (default: 50)
 * @returns Object with x and y coordinates
 */
export function generateRandomPosition(maxX: number, maxY: number, margin: number = 50): { x: number; y: number } {
  return {
    x: Math.random() * (maxX - margin * 2) + margin,
    y: Math.random() * (maxY - margin * 2) + margin,
  };
}
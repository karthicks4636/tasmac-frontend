// utils/colorGenerator.js

export function generateColors(count) {
    const baseColors = [
        'rgba(40, 167, 69, 0.8)',    // Green
        'rgba(220, 53, 69, 0.8)',    // Red
        'rgba(255, 193, 7, 0.8)',    // Yellow
        'rgba(0, 123, 255, 0.8)',    // Blue
        'rgba(23, 162, 184, 0.8)',   // Cyan
        'rgba(108, 117, 125, 0.8)',  // Gray
        'rgba(255, 87, 34, 0.8)',    // Orange
        'rgba(96, 125, 139, 0.8)',   // Blue Gray
        'rgba(76, 175, 80, 0.8)',    // Light Green
        'rgba(63, 81, 181, 0.8)',    // Indigo
        'rgba(233, 30, 99, 0.8)',    // Pink
        'rgba(156, 39, 176, 0.8)',   // Purple
        'rgba(103, 58, 183, 0.8)',   // Deep Purple
        'rgba(255, 152, 0, 0.8)',    // Amber
        'rgba(0, 188, 212, 0.8)',    // Teal
        'rgba(123, 31, 162, 0.8)',   // Violet
        'rgba(3, 169, 244, 0.8)',    // Light Blue
        'rgba(255, 235, 59, 0.8)',   // Bright Yellow
        'rgba(139, 195, 74, 0.8)',   // Lime
        'rgba(255, 87, 51, 0.8)',    // Bright Orange
        'rgba(150, 150, 150, 0.8)',  // Mid Gray
        'rgba(210, 82, 127, 0.8)',   // Salmon Pink
        'rgba(255, 138, 101, 0.8)',  // Deep Orange
        'rgba(120, 144, 156, 0.8)',  // Slate Gray
        'rgba(144, 202, 249, 0.8)',  // Light Sky Blue
        'rgba(255, 238, 88, 0.8)',   // Lemon
        'rgba(205, 220, 57, 0.8)',   // Chartreuse
        'rgba(255, 112, 67, 0.8)',   // Coral
        'rgba(176, 190, 197, 0.8)',  // Light Slate Gray
        'rgba(129, 212, 250, 0.8)',  // Powder Blue
        'rgba(255, 245, 157, 0.8)'   // Light Goldenrod
    ];
    
    const colors = [];
    for (let i = 0; i < count; i++) {
        colors.push(baseColors[i % baseColors.length]);
    }
    return colors;
}

// Only the Pages sandbox isolates existing learner data. Both Apple
// configurations use the native 1.6 storage and the real photo workflow.
export const apple = import.meta.env?.MODE === "native" || import.meta.env?.MODE === "testflight";
export const published = apple || import.meta.env?.MODE === "cloud";

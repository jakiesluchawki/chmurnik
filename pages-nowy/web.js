// This entry cannot use a camera, invoke a native classifier or write native files.
export const Capacitor = { getPlatform: () => "web", isNativePlatform: () => false };
export const registerPlugin = () => null;
export const Camera = null;
export const CameraDirection = null;

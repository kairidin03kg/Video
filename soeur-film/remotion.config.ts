import { Config } from "@remotion/cli/config";
// WebGL in headless Chrome. "angle" works on most Windows and Mac computers; try "swangle" or "egl" if the pictures come out black.
Config.setChromiumOpenGlRenderer("swangle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setDelayRenderTimeoutInMilliseconds(180000);
Config.setOverwriteOutput(true);
Config.setBrowserExecutable("/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell");

import { Accelerometer, AccelerometerMeasurement } from 'expo-sensors';

import { TiltBaseline, TiltBaselineZero } from '../models/tiltBaseline';

const DEADZONE = 0.2;
const SENSITIVITY = 920;
const UPDATE_MS = 16;

type Listener = (tiltX: number, tiltY: number) => void;
type RawListener = (m: AccelerometerMeasurement) => void;

/**
 * Landscape tilt mapping:
 * Phone held landscape — relative to calibrated baseline,
 * lateral tilt → X, forward/back tilt → Y.
 */
export class TiltInputService {
  baseline: TiltBaseline = { ...TiltBaselineZero };
  tiltX = 0;
  tiltY = 0;

  private lastRaw: AccelerometerMeasurement | null = null;
  private sub: { remove: () => void } | null = null;
  private listeners = new Set<Listener>();
  private rawListeners = new Set<RawListener>();

  start() {
    if (this.sub) return;
    Accelerometer.setUpdateInterval(UPDATE_MS);
    this.sub = Accelerometer.addListener((e) => {
      this.lastRaw = e;
      this.rawListeners.forEach((fn) => fn(e));
      this.apply(e);
    });
  }

  stop() {
    this.sub?.remove();
    this.sub = null;
  }

  dispose() {
    this.stop();
    this.listeners.clear();
    this.rawListeners.clear();
  }

  captureBaseline(): TiltBaseline {
    if (!this.lastRaw) {
      this.baseline = { ...TiltBaselineZero };
      return this.baseline;
    }
    this.baseline = {
      x: this.lastRaw.x,
      y: this.lastRaw.y,
      z: this.lastRaw.z,
    };
    return this.baseline;
  }

  onTilt(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onRaw(fn: RawListener) {
    this.rawListeners.add(fn);
    return () => this.rawListeners.delete(fn);
  }

  private apply(e: AccelerometerMeasurement) {
    // Landscape: map device axes relative to calibration zero-point.
    // Invert lateral axis so tilt-right → move right on screen.
    let dx = -(e.y - this.baseline.y);
    let dy = -(e.x - this.baseline.x);
    if (Math.abs(dx) < DEADZONE) dx = 0;
    if (Math.abs(dy) < DEADZONE) dy = 0;
    this.tiltX = dx * SENSITIVITY;
    this.tiltY = dy * SENSITIVITY;
    this.listeners.forEach((fn) => fn(this.tiltX, this.tiltY));
  }
}

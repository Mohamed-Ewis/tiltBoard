import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:sensors_plus/sensors_plus.dart';

import '../models/tilt_baseline.dart';

/// Reads accelerometer data, subtracts [baseline], and applies a deadzone.
class TiltInputService {
  TiltInputService({
    this.deadzone = 0.35,
    this.sensitivity = 420,
  });

  /// Ignore tiny shakes around the calibrated zero.
  final double deadzone;

  /// Scales tilt into world pixels / second²-ish movement.
  final double sensitivity;

  TiltBaseline baseline = TiltBaseline.zero;

  StreamSubscription<AccelerometerEvent>? _subscription;

  /// Latest tilt vector in screen space (x right, y down), after deadzone.
  double tiltX = 0;
  double tiltY = 0;

  /// Last raw reading (for calibration UI).
  AccelerometerEvent? lastEvent;

  bool get isListening => _subscription != null;

  void start() {
    if (_subscription != null) return;

    _subscription = accelerometerEventStream(
      samplingPeriod: SensorInterval.gameInterval,
    ).listen(
      _onEvent,
      onError: (Object e, StackTrace st) {
        debugPrint('TiltInputService error: $e');
      },
    );
  }

  void stop() {
    _subscription?.cancel();
    _subscription = null;
  }

  void dispose() => stop();

  /// Capture current sensor reading as the comfortable hold pose.
  TiltBaseline captureBaseline() {
    final e = lastEvent;
    if (e == null) {
      baseline = TiltBaseline.zero;
      return baseline;
    }
    baseline = TiltBaseline(x: e.x, y: e.y, z: e.z);
    return baseline;
  }

  void _onEvent(AccelerometerEvent e) {
    lastEvent = e;

    // Portrait phone: x = left/right, y = forward/back (invert for screen Y).
    var dx = e.x - baseline.x;
    var dy = -(e.y - baseline.y);

    if (dx.abs() < deadzone) dx = 0;
    if (dy.abs() < deadzone) dy = 0;

    tiltX = dx * sensitivity;
    tiltY = dy * sensitivity;
  }

  /// Magnitude of current tilt (for debug / UI).
  double get tiltMagnitude => math.sqrt(tiltX * tiltX + tiltY * tiltY);
}

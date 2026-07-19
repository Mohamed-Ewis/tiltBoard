/// Zero-point captured during calibration for tilt input.
class TiltBaseline {
  const TiltBaseline({
    required this.x,
    required this.y,
    required this.z,
  });

  final double x;
  final double y;
  final double z;

  static const zero = TiltBaseline(x: 0, y: 0, z: 0);
}

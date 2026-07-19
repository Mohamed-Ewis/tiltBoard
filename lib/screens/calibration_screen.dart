import 'dart:async';

import 'package:flutter/material.dart';
import 'package:sensors_plus/sensors_plus.dart';

import '../services/tilt_input_service.dart';
import 'game_screen.dart';

/// Hold the phone comfortably, then tap Start to lock the zero-point.
class CalibrationScreen extends StatefulWidget {
  const CalibrationScreen({
    super.key,
    this.levelNumber = 1,
  });

  final int levelNumber;

  @override
  State<CalibrationScreen> createState() => _CalibrationScreenState();
}

class _CalibrationScreenState extends State<CalibrationScreen> {
  static const _bg = Color(0xFF134E4A);
  static const _accent = Color(0xFFF1C40F);

  final TiltInputService _tilt = TiltInputService();
  StreamSubscription<AccelerometerEvent>? _previewSub;
  String _live = '…';

  @override
  void initState() {
    super.initState();
    _tilt.start();
    _previewSub = accelerometerEventStream(
      samplingPeriod: SensorInterval.uiInterval,
    ).listen((e) {
      if (!mounted) return;
      setState(() {
        _live =
            'x ${e.x.toStringAsFixed(2)} · y ${e.y.toStringAsFixed(2)} · z ${e.z.toStringAsFixed(2)}';
      });
    });
  }

  @override
  void dispose() {
    _previewSub?.cancel();
    // Keep service running — GameScreen reuses the same instance after capture.
    // We dispose only if user pops without starting.
    super.dispose();
  }

  void _startRun() {
    final baseline = _tilt.captureBaseline();
    _previewSub?.cancel();
    _previewSub = null;

    Navigator.of(context).pushReplacement(
      MaterialPageRoute<void>(
        builder: (_) => GameScreen(
          tiltService: _tilt,
          baseline: baseline,
          levelNumber: widget.levelNumber,
        ),
      ),
    );
  }

  void _cancel() {
    _previewSub?.cancel();
    _tilt.dispose();
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: _bg,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        foregroundColor: Colors.white,
        elevation: 0,
        title: const Text('معايرة الإمالة'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: _cancel,
        ),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Spacer(),
              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: const Color(0xFF0F766E),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: _accent, width: 3),
                ),
                child: Column(
                  children: [
                    Icon(Icons.phonelink_setup, size: 64, color: _accent),
                    const SizedBox(height: 16),
                    Text(
                      'المرحلة ${widget.levelNumber}\n'
                      'امسك الموبايل بوضعك المريح للعب، ثم اضغط ابدأ.\n'
                      'سنثبّت هذه الوضعية كنقطة صفر.',
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            color: Colors.white,
                            fontWeight: FontWeight.w600,
                            height: 1.45,
                          ),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      _live,
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: Colors.white70,
                            fontFamily: 'monospace',
                          ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'منطقة ميتة صغيرة تمنع الاهتزازات الطفيفة',
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: Colors.white60,
                          ),
                    ),
                  ],
                ),
              ),
              const Spacer(),
              SizedBox(
                height: 56,
                child: FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: _accent,
                    foregroundColor: const Color(0xFF0F172A),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                    textStyle: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  onPressed: _startRun,
                  child: const Text('ابدأ'),
                ),
              ),
              const SizedBox(height: 12),
            ],
          ),
        ),
      ),
    );
  }
}

import 'package:flutter_test/flutter_test.dart';
import 'package:tilt_board/main.dart';

void main() {
  testWidgets('Main menu shows Tilt Board and Play', (tester) async {
    await tester.pumpWidget(const TiltBoardApp());

    expect(find.text('Tilt Board'), findsOneWidget);
    expect(find.text('العب'), findsOneWidget);
  });
}

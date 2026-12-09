import 'package:flutter_test/flutter_test.dart';
import 'package:my_journey/app.dart';

void main() {
  testWidgets('App smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const MyJourneyApp());
    expect(find.byType(MyJourneyApp), findsOneWidget);
  });
}

import 'package:flutter/material.dart';
import 'app.dart';
import 'core/services/storage_service.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Initialize offline storage service
  await StorageService().init();

  runApp(const MyJourneyApp());
}

import 'package:flutter/material.dart';
import 'config/environment.dart';
import 'main.dart' as app;

void main() {
  EnvironmentConfig.setEnvironment(Environment.development);
  app.main();
}
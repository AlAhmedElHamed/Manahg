import 'package:dartz/dartz.dart';
import '../models/analytics_model.dart';
import '../services/analytics_service.dart';
import '../../core/errors/exceptions.dart';
import '../../core/errors/failures.dart';

class AnalyticsRepository {
  final AnalyticsService _analyticsService;

  AnalyticsRepository(this._analyticsService);

  /// Fetches the analytics dashboard data with optional filters
  /// Returns either a [Failure] or an [AnalyticsDashboardModel]
  Future<Either<Failure, AnalyticsDashboardModel>> getAnalyticsDashboard({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final result = await _analyticsService.getAnalyticsDashboard(
        filterOptions: filterOptions,
      );
      return Right(result);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } on UnauthorizedException catch (e) {
      return Left(UnauthorizedFailure(message: e.message));
    } on NotFoundException catch (e) {
      return Left(NotFoundFailure(message: e.message));
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  /// Fetches user engagement metrics with optional filters
  /// Returns either a [Failure] or a [UserEngagementMetrics]
  Future<Either<Failure, UserEngagementMetrics>> getUserEngagementMetrics({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final result = await _analyticsService.getUserEngagementMetrics(
        filterOptions: filterOptions,
      );
      return Right(result);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } on UnauthorizedException catch (e) {
      return Left(UnauthorizedFailure(message: e.message));
    } on NotFoundException catch (e) {
      return Left(NotFoundFailure(message: e.message));
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  /// Fetches revenue metrics with optional filters
  /// Returns either a [Failure] or a [RevenueMetrics]
  Future<Either<Failure, RevenueMetrics>> getRevenueMetrics({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final result = await _analyticsService.getRevenueMetrics(
        filterOptions: filterOptions,
      );
      return Right(result);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } on UnauthorizedException catch (e) {
      return Left(UnauthorizedFailure(message: e.message));
    } on NotFoundException catch (e) {
      return Left(NotFoundFailure(message: e.message));
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  /// Fetches course metrics with optional filters
  /// Returns either a [Failure] or a [CourseMetrics]
  Future<Either<Failure, CourseMetrics>> getCourseMetrics({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final result = await _analyticsService.getCourseMetrics(
        filterOptions: filterOptions,
      );
      return Right(result);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } on UnauthorizedException catch (e) {
      return Left(UnauthorizedFailure(message: e.message));
    } on NotFoundException catch (e) {
      return Left(NotFoundFailure(message: e.message));
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }

  /// Fetches KPI metrics with optional filters
  /// Returns either a [Failure] or a List of [KpiMetric]
  Future<Either<Failure, List<KpiMetric>>> getKpiMetrics({
    AnalyticsFilterOptions? filterOptions,
  }) async {
    try {
      final result = await _analyticsService.getKpiMetrics(
        filterOptions: filterOptions,
      );
      return Right(result);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } on UnauthorizedException catch (e) {
      return Left(UnauthorizedFailure(message: e.message));
    } on NotFoundException catch (e) {
      return Left(NotFoundFailure(message: e.message));
    } catch (e) {
      return Left(ServerFailure(message: e.toString()));
    }
  }
}
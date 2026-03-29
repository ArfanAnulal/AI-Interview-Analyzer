import 'package:dio/dio.dart';
import '../../../core/services/api_client.dart';

class InterviewService {
  final Dio _dio = ApiClient().client;

  /// Uploads a video file to the /analyze-interview endpoint and returns
  /// the analysis result map with keys: score, filler_words, blinks.
  Future<Map<String, dynamic>> analyzeInterview(String videoPath) async {
    final formData = FormData.fromMap({
      'video': await MultipartFile.fromFile(
        videoPath,
        filename: videoPath.split('/').last.split('\\').last,
      ),
    });

    final response = await _dio.post(
      '/analyze-interview',
      data: formData,
      options: Options(
        contentType: 'multipart/form-data',
        // The backend sleeps for 5s — extend receive timeout accordingly
        receiveTimeout: const Duration(seconds: 30),
        sendTimeout: const Duration(seconds: 30),
      ),
    );

    return Map<String, dynamic>.from(response.data as Map);
  }

  /// Fetches all interviews logic for the candidate
  Future<List<Map<String, dynamic>>> getInterviews() async {
    final response = await _dio.get('/auth/candidate/interviews');
    return (response.data as List).map((e) => Map<String, dynamic>.from(e)).toList();
  }
}

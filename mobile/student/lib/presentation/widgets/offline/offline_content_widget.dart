import 'dart:async';
import 'dart:io';
import 'package:flutter/material.dart';
import '../../../data/models/offline_content_model.dart';

class OfflineContentWidget extends StatefulWidget {
  final String? courseId;
  final Function(OfflineContent)? onContentDownloaded;
  final Function(OfflineContent)? onContentDeleted;
  final bool showDownloadProgress;
  final bool allowBulkOperations;

  const OfflineContentWidget({
    Key? key,
    this.courseId,
    this.onContentDownloaded,
    this.onContentDeleted,
    this.showDownloadProgress = true,
    this.allowBulkOperations = true,
  }) : super(key: key);

  @override
  State<OfflineContentWidget> createState() => _OfflineContentWidgetState();
}

class _OfflineContentWidgetState extends State<OfflineContentWidget>
    with TickerProviderStateMixin {
  late TabController _tabController;
  final ScrollController _scrollController = ScrollController();
  
  List<OfflineContent> _offlineContent = [];
  List<DownloadTask> _downloadTasks = [];
  OfflineStorageInfo? _storageInfo;
  bool _isLoading = true;
  bool _isSelectionMode = false;
  Set<String> _selectedItems = {};
  String _selectedFilter = 'All';
  String _sortBy = 'dateAdded';
  bool _sortAscending = false;
  
  final List<String> _filterOptions = [
    'All',
    'Videos',
    'Documents',
    'Audio',
    'Completed',
    'In Progress',
  ];
  
  final List<String> _sortOptions = [
    'dateAdded',
    'name',
    'size',
    'progress',
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadData();
    _setupScrollListener();
    _startPeriodicUpdates();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _setupScrollListener() {
    _scrollController.addListener(() {
      if (_scrollController.position.pixels >=
          _scrollController.position.maxScrollExtent - 200) {
        _loadMoreContent();
      }
    });
  }

  void _startPeriodicUpdates() {
    Timer.periodic(const Duration(seconds: 2), (timer) {
      if (mounted && _downloadTasks.any((task) => task.status == DownloadStatus.downloading)) {
        _updateDownloadProgress();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Offline Content'),
        backgroundColor: Colors.indigo.shade600,
        foregroundColor: Colors.white,
        elevation: 0,
        actions: [
          if (_isSelectionMode) ..[
            IconButton(
              onPressed: _deleteSelectedItems,
              icon: const Icon(Icons.delete),
            ),
            IconButton(
              onPressed: _cancelSelection,
              icon: const Icon(Icons.close),
            ),
          ] else ..[
            IconButton(
              onPressed: _showSortOptions,
              icon: const Icon(Icons.sort),
            ),
            IconButton(
              onPressed: _showStorageInfo,
              icon: const Icon(Icons.storage),
            ),
          ],
        ],
        bottom: TabBar(
          controller: _tabController,
          labelColor: Colors.white,
          unselectedLabelColor: Colors.white70,
          indicatorColor: Colors.white,
          tabs: const [
            Tab(text: 'Downloaded'),
            Tab(text: 'Downloads'),
            Tab(text: 'Available'),
          ],
        ),
      ),
      body: Column(
        children: [
          if (_isSelectionMode) _buildSelectionBar(),
          _buildFilterBar(),
          if (_storageInfo != null) _buildStorageIndicator(),
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildDownloadedContent(),
                _buildActiveDownloads(),
                _buildAvailableContent(),
              ],
            ),
          ),
        ],
      ),
      floatingActionButton: _buildFloatingActionButton(),
    );
  }

  Widget _buildSelectionBar() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      color: Colors.indigo.shade50,
      child: Row(
        children: [
          Text(
            '${_selectedItems.length} selected',
            style: TextStyle(
              fontWeight: FontWeight.w500,
              color: Colors.indigo.shade700,
            ),
          ),
          const Spacer(),
          TextButton(
            onPressed: _selectAll,
            child: const Text('Select All'),
          ),
          TextButton(
            onPressed: _clearSelection,
            child: const Text('Clear'),
          ),
        ],
      ),
    );
  }

  Widget _buildFilterBar() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.1),
            spreadRadius: 1,
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: DropdownButtonFormField<String>(
              value: _selectedFilter,
              decoration: InputDecoration(
                labelText: 'Filter',
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                ),
                contentPadding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 8,
                ),
              ),
              items: _filterOptions.map((option) {
                return DropdownMenuItem(
                  value: option,
                  child: Text(option),
                );
              }).toList(),
              onChanged: (value) {
                setState(() {
                  _selectedFilter = value!;
                });
                _applyFilter();
              },
            ),
          ),
          const SizedBox(width: 12),
          IconButton(
            onPressed: _refreshContent,
            icon: const Icon(Icons.refresh),
            style: IconButton.styleFrom(
              backgroundColor: Colors.indigo.shade50,
              foregroundColor: Colors.indigo.shade600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStorageIndicator() {
    if (_storageInfo == null) return const SizedBox.shrink();
    
    final usedPercentage = _storageInfo!.usedSpace / _storageInfo!.totalSpace;
    
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.grey.shade50,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: Colors.grey.shade200),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Storage Usage',
                style: TextStyle(
                  fontWeight: FontWeight.w500,
                  color: Colors.grey.shade700,
                ),
              ),
              Text(
                '${_formatFileSize(_storageInfo!.usedSpace)} / ${_formatFileSize(_storageInfo!.totalSpace)}',
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey.shade600,
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          LinearProgressIndicator(
            value: usedPercentage,
            backgroundColor: Colors.grey.shade200,
            valueColor: AlwaysStoppedAnimation<Color>(
              usedPercentage > 0.8 ? Colors.red : Colors.indigo,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            '${_offlineContent.length} items downloaded',
            style: TextStyle(
              fontSize: 12,
              color: Colors.grey.shade600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDownloadedContent() {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    final filteredContent = _getFilteredContent();

    if (filteredContent.isEmpty) {
      return _buildEmptyState(
        icon: Icons.download_done,
        title: 'No downloaded content',
        subtitle: 'Download content to access it offline',
        actionText: 'Browse Available',
        onAction: () => _tabController.animateTo(2),
      );
    }

    return RefreshIndicator(
      onRefresh: _refreshContent,
      child: ListView.builder(
        controller: _scrollController,
        padding: const EdgeInsets.all(16),
        itemCount: filteredContent.length,
        itemBuilder: (context, index) {
          return _buildContentCard(filteredContent[index]);
        },
      ),
    );
  }

  Widget _buildActiveDownloads() {
    if (_downloadTasks.isEmpty) {
      return _buildEmptyState(
        icon: Icons.download_outlined,
        title: 'No active downloads',
        subtitle: 'Start downloading content to see progress here',
        actionText: 'Browse Available',
        onAction: () => _tabController.animateTo(2),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _downloadTasks.length,
      itemBuilder: (context, index) {
        return _buildDownloadTaskCard(_downloadTasks[index]);
      },
    );
  }

  Widget _buildAvailableContent() {
    final availableContent = _generateMockAvailableContent();

    if (availableContent.isEmpty) {
      return _buildEmptyState(
        icon: Icons.cloud_download_outlined,
        title: 'No content available',
        subtitle: 'Check back later for new content',
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: availableContent.length,
      itemBuilder: (context, index) {
        return _buildAvailableContentCard(availableContent[index]);
      },
    );
  }

  Widget _buildEmptyState({
    required IconData icon,
    required String title,
    required String subtitle,
    String? actionText,
    VoidCallback? onAction,
  }) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            icon,
            size: 64,
            color: Colors.grey.shade400,
          ),
          const SizedBox(height: 16),
          Text(
            title,
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w500,
              color: Colors.grey.shade600,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            subtitle,
            style: TextStyle(
              fontSize: 14,
              color: Colors.grey.shade500,
            ),
            textAlign: TextAlign.center,
          ),
          if (actionText != null && onAction != null) ..[
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: onAction,
              icon: const Icon(Icons.explore),
              label: Text(actionText),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.indigo.shade600,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(
                  horizontal: 24,
                  vertical: 12,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildContentCard(OfflineContent content) {
    final isSelected = _selectedItems.contains(content.id);
    
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 2,
      child: InkWell(
        onTap: () => _isSelectionMode ? _toggleSelection(content.id) : _openContent(content),
        onLongPress: () => _enterSelectionMode(content.id),
        borderRadius: BorderRadius.circular(8),
        child: Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(8),
            border: isSelected ? Border.all(color: Colors.indigo, width: 2) : null,
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: _getContentTypeColor(content.type).withOpacity(0.1),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Icon(
                        _getContentTypeIcon(content.type),
                        color: _getContentTypeColor(content.type),
                        size: 24,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            content.title,
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          if (content.description.isNotEmpty)
                            Text(
                              content.description,
                              style: TextStyle(
                                fontSize: 14,
                                color: Colors.grey.shade600,
                              ),
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                        ],
                      ),
                    ),
                    if (_isSelectionMode)
                      Checkbox(
                        value: isSelected,
                        onChanged: (_) => _toggleSelection(content.id),
                      )
                    else
                      PopupMenuButton<String>(
                        onSelected: (action) => _handleContentAction(action, content),
                        itemBuilder: (context) => [
                          const PopupMenuItem(
                            value: 'open',
                            child: ListTile(
                              leading: Icon(Icons.open_in_new),
                              title: Text('Open'),
                              contentPadding: EdgeInsets.zero,
                            ),
                          ),
                          const PopupMenuItem(
                            value: 'share',
                            child: ListTile(
                              leading: Icon(Icons.share),
                              title: Text('Share'),
                              contentPadding: EdgeInsets.zero,
                            ),
                          ),
                          const PopupMenuItem(
                            value: 'delete',
                            child: ListTile(
                              leading: Icon(Icons.delete, color: Colors.red),
                              title: Text('Delete', style: TextStyle(color: Colors.red)),
                              contentPadding: EdgeInsets.zero,
                            ),
                          ),
                        ],
                      ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    _buildInfoChip(
                      Icons.storage,
                      _formatFileSize(content.fileSize),
                      Colors.blue,
                    ),
                    const SizedBox(width: 8),
                    _buildInfoChip(
                      Icons.access_time,
                      _formatDate(content.downloadedAt),
                      Colors.green,
                    ),
                    if (content.expiresAt != null) ..[
                      const SizedBox(width: 8),
                      _buildInfoChip(
                        Icons.schedule,
                        'Expires ${_formatDate(content.expiresAt!)}',
                        Colors.orange,
                      ),
                    ],
                  ],
                ),
                if (content.progress < 1.0) ..[
                  const SizedBox(height: 12),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'Progress',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                              color: Colors.grey.shade600,
                            ),
                          ),
                          Text(
                            '${(content.progress * 100).toInt()}%',
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w500,
                              color: Colors.grey.shade600,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      LinearProgressIndicator(
                        value: content.progress,
                        backgroundColor: Colors.grey.shade200,
                        valueColor: AlwaysStoppedAnimation<Color>(
                          _getContentTypeColor(content.type),
                        ),
                      ),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildDownloadTaskCard(DownloadTask task) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: _getStatusColor(task.status).withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Icon(
                    _getStatusIcon(task.status),
                    color: _getStatusColor(task.status),
                    size: 24,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        task.title,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        _getStatusText(task.status),
                        style: TextStyle(
                          fontSize: 14,
                          color: _getStatusColor(task.status),
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ],
                  ),
                ),
                if (task.status == DownloadStatus.downloading ||
                    task.status == DownloadStatus.paused)
                  IconButton(
                    onPressed: () => _toggleDownload(task),
                    icon: Icon(
                      task.status == DownloadStatus.downloading
                          ? Icons.pause
                          : Icons.play_arrow,
                    ),
                  ),
                if (task.status != DownloadStatus.completed)
                  IconButton(
                    onPressed: () => _cancelDownload(task),
                    icon: const Icon(Icons.close, color: Colors.red),
                  ),
              ],
            ),
            const SizedBox(height: 12),
            if (task.status == DownloadStatus.downloading ||
                task.status == DownloadStatus.paused) ..[
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        '${(task.progress * 100).toInt()}%',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                          color: Colors.grey.shade600,
                        ),
                      ),
                      Text(
                        '${_formatFileSize(task.downloadedSize)} / ${_formatFileSize(task.totalSize)}',
                        style: TextStyle(
                          fontSize: 12,
                          color: Colors.grey.shade600,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  LinearProgressIndicator(
                    value: task.progress,
                    backgroundColor: Colors.grey.shade200,
                    valueColor: AlwaysStoppedAnimation<Color>(
                      _getStatusColor(task.status),
                    ),
                  ),
                  if (task.downloadSpeed > 0) ..[
                    const SizedBox(height: 4),
                    Text(
                      '${_formatFileSize(task.downloadSpeed)}/s',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.grey.shade600,
                      ),
                    ),
                  ],
                ],
              ),
            ],
            const SizedBox(height: 8),
            Row(
              children: [
                _buildInfoChip(
                  Icons.storage,
                  _formatFileSize(task.totalSize),
                  Colors.blue,
                ),
                const SizedBox(width: 8),
                _buildInfoChip(
                  Icons.access_time,
                  _formatDate(task.createdAt),
                  Colors.green,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAvailableContentCard(AvailableContent content) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: _getContentTypeColor(content.type).withOpacity(0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Icon(
                    _getContentTypeIcon(content.type),
                    color: _getContentTypeColor(content.type),
                    size: 24,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        content.title,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      if (content.description.isNotEmpty)
                        Text(
                          content.description,
                          style: TextStyle(
                            fontSize: 14,
                            color: Colors.grey.shade600,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                    ],
                  ),
                ),
                ElevatedButton.icon(
                  onPressed: () => _downloadContent(content),
                  icon: const Icon(Icons.download, size: 18),
                  label: const Text('Download'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.indigo.shade600,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 8,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                _buildInfoChip(
                  Icons.storage,
                  _formatFileSize(content.fileSize),
                  Colors.blue,
                ),
                const SizedBox(width: 8),
                _buildInfoChip(
                  Icons.signal_wifi_off,
                  'Offline Available',
                  Colors.green,
                ),
                if (content.duration != null) ..[
                  const SizedBox(width: 8),
                  _buildInfoChip(
                    Icons.timer,
                    _formatDuration(content.duration!),
                    Colors.orange,
                  ),
                ],
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoChip(IconData icon, String text, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(4),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14, color: color),
          const SizedBox(width: 4),
          Text(
            text,
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w500,
              color: color,
            ),
          ),
        ],
      ),
    );
  }

  Widget? _buildFloatingActionButton() {
    switch (_tabController.index) {
      case 0: // Downloaded content
        return widget.allowBulkOperations
            ? FloatingActionButton.extended(
                onPressed: _enterSelectionMode,
                backgroundColor: Colors.indigo.shade600,
                icon: const Icon(Icons.checklist, color: Colors.white),
                label: const Text(
                  'Select',
                  style: TextStyle(color: Colors.white),
                ),
              )
            : null;
      case 1: // Active downloads
        return FloatingActionButton.extended(
            onPressed: _pauseAllDownloads,
            backgroundColor: Colors.orange.shade600,
            icon: const Icon(Icons.pause, color: Colors.white),
            label: const Text(
              'Pause All',
              style: TextStyle(color: Colors.white),
            ),
          );
      case 2: // Available content
        return FloatingActionButton.extended(
            onPressed: _showBulkDownloadDialog,
            backgroundColor: Colors.green.shade600,
            icon: const Icon(Icons.download, color: Colors.white),
            label: const Text(
              'Bulk Download',
              style: TextStyle(color: Colors.white),
            ),
          );
      default:
        return null;
    }
  }

  // Helper methods for UI
  IconData _getContentTypeIcon(ContentType type) {
    switch (type) {
      case ContentType.video:
        return Icons.play_circle_outline;
      case ContentType.audio:
        return Icons.audiotrack;
      case ContentType.document:
        return Icons.description;
      case ContentType.image:
        return Icons.image;
      case ContentType.other:
        return Icons.insert_drive_file;
    }
  }

  Color _getContentTypeColor(ContentType type) {
    switch (type) {
      case ContentType.video:
        return Colors.red;
      case ContentType.audio:
        return Colors.purple;
      case ContentType.document:
        return Colors.blue;
      case ContentType.image:
        return Colors.green;
      case ContentType.other:
        return Colors.grey;
    }
  }

  IconData _getStatusIcon(DownloadStatus status) {
    switch (status) {
      case DownloadStatus.pending:
        return Icons.schedule;
      case DownloadStatus.downloading:
        return Icons.download;
      case DownloadStatus.paused:
        return Icons.pause;
      case DownloadStatus.completed:
        return Icons.check_circle;
      case DownloadStatus.failed:
        return Icons.error;
      case DownloadStatus.cancelled:
        return Icons.cancel;
    }
  }

  Color _getStatusColor(DownloadStatus status) {
    switch (status) {
      case DownloadStatus.pending:
        return Colors.orange;
      case DownloadStatus.downloading:
        return Colors.blue;
      case DownloadStatus.paused:
        return Colors.grey;
      case DownloadStatus.completed:
        return Colors.green;
      case DownloadStatus.failed:
        return Colors.red;
      case DownloadStatus.cancelled:
        return Colors.red;
    }
  }

  String _getStatusText(DownloadStatus status) {
    switch (status) {
      case DownloadStatus.pending:
        return 'Pending';
      case DownloadStatus.downloading:
        return 'Downloading';
      case DownloadStatus.paused:
        return 'Paused';
      case DownloadStatus.completed:
        return 'Completed';
      case DownloadStatus.failed:
        return 'Failed';
      case DownloadStatus.cancelled:
        return 'Cancelled';
    }
  }

  String _formatFileSize(int bytes) {
    if (bytes < 1024) return '${bytes}B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)}KB';
    if (bytes < 1024 * 1024 * 1024) return '${(bytes / (1024 * 1024)).toStringAsFixed(1)}MB';
    return '${(bytes / (1024 * 1024 * 1024)).toStringAsFixed(1)}GB';
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final difference = now.difference(date);
    
    if (difference.inDays == 0) {
      return 'Today';
    } else if (difference.inDays == 1) {
      return 'Yesterday';
    } else if (difference.inDays < 7) {
      return '${difference.inDays} days ago';
    } else {
      return '${date.day}/${date.month}/${date.year}';
    }
  }

  String _formatDuration(int seconds) {
    final hours = seconds ~/ 3600;
    final minutes = (seconds % 3600) ~/ 60;
    
    if (hours > 0) {
      return '${hours}h ${minutes}m';
    } else {
      return '${minutes}m';
    }
  }

  // Data operations
  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
    });
    
    try {
      await Future.delayed(const Duration(seconds: 1));
      
      final content = _generateMockOfflineContent();
      final tasks = _generateMockDownloadTasks();
      final storage = _generateMockStorageInfo();
      
      setState(() {
        _offlineContent = content;
        _downloadTasks = tasks;
        _storageInfo = storage;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      _showError('Failed to load data: $e');
    }
  }

  Future<void> _loadMoreContent() async {
    // Implement pagination if needed
  }

  Future<void> _refreshContent() async {
    await _loadData();
  }

  void _updateDownloadProgress() {
    setState(() {
      for (var task in _downloadTasks) {
        if (task.status == DownloadStatus.downloading) {
          // Simulate progress update
          final newProgress = (task.progress + 0.02).clamp(0.0, 1.0);
          final index = _downloadTasks.indexOf(task);
          _downloadTasks[index] = task.copyWith(
            progress: newProgress,
            downloadedSize: (task.totalSize * newProgress).round(),
          );
          
          if (newProgress >= 1.0) {
            _downloadTasks[index] = _downloadTasks[index].copyWith(
              status: DownloadStatus.completed,
            );
            _moveToOfflineContent(_downloadTasks[index]);
          }
        }
      }
    });
  }

  void _applyFilter() {
    setState(() {
      // Filter logic will be applied in getter methods
    });
  }

  List<OfflineContent> _getFilteredContent() {
    var filtered = _offlineContent;
    
    switch (_selectedFilter) {
      case 'Videos':
        filtered = filtered.where((c) => c.type == ContentType.video).toList();
        break;
      case 'Documents':
        filtered = filtered.where((c) => c.type == ContentType.document).toList();
        break;
      case 'Audio':
        filtered = filtered.where((c) => c.type == ContentType.audio).toList();
        break;
      case 'Completed':
        filtered = filtered.where((c) => c.progress >= 1.0).toList();
        break;
      case 'In Progress':
        filtered = filtered.where((c) => c.progress < 1.0).toList();
        break;
    }
    
    // Apply sorting
    filtered.sort((a, b) {
      int comparison;
      switch (_sortBy) {
        case 'name':
          comparison = a.title.compareTo(b.title);
          break;
        case 'size':
          comparison = a.fileSize.compareTo(b.fileSize);
          break;
        case 'progress':
          comparison = a.progress.compareTo(b.progress);
          break;
        case 'dateAdded':
        default:
          comparison = a.downloadedAt.compareTo(b.downloadedAt);
          break;
      }
      return _sortAscending ? comparison : -comparison;
    });
    
    return filtered;
  }

  // Action methods
  void _enterSelectionMode([String? initialId]) {
    setState(() {
      _isSelectionMode = true;
      if (initialId != null) {
        _selectedItems.add(initialId);
      }
    });
  }

  void _cancelSelection() {
    setState(() {
      _isSelectionMode = false;
      _selectedItems.clear();
    });
  }

  void _toggleSelection(String id) {
    setState(() {
      if (_selectedItems.contains(id)) {
        _selectedItems.remove(id);
      } else {
        _selectedItems.add(id);
      }
    });
  }

  void _selectAll() {
    setState(() {
      _selectedItems.addAll(_getFilteredContent().map((c) => c.id));
    });
  }

  void _clearSelection() {
    setState(() {
      _selectedItems.clear();
    });
  }

  void _deleteSelectedItems() async {
    if (_selectedItems.isEmpty) return;
    
    final confirmed = await _showConfirmDialog(
      'Delete Selected Items',
      'Are you sure you want to delete ${_selectedItems.length} items?',
    );
    
    if (confirmed) {
      setState(() {
        _offlineContent.removeWhere((c) => _selectedItems.contains(c.id));
        _selectedItems.clear();
        _isSelectionMode = false;
      });
      _showSuccess('${_selectedItems.length} items deleted');
    }
  }

  void _openContent(OfflineContent content) {
    _showInfo('Opening ${content.title}');
  }

  void _handleContentAction(String action, OfflineContent content) {
    switch (action) {
      case 'open':
        _openContent(content);
        break;
      case 'share':
        _shareContent(content);
        break;
      case 'delete':
        _deleteContent(content);
        break;
    }
  }

  void _shareContent(OfflineContent content) {
    _showInfo('Sharing ${content.title}');
  }

  void _deleteContent(OfflineContent content) async {
    final confirmed = await _showConfirmDialog(
      'Delete Content',
      'Are you sure you want to delete "${content.title}"?',
    );
    
    if (confirmed) {
      setState(() {
        _offlineContent.removeWhere((c) => c.id == content.id);
      });
      widget.onContentDeleted?.call(content);
      _showSuccess('Content deleted');
    }
  }

  void _downloadContent(AvailableContent content) {
    final task = DownloadTask(
      id: 'task_${DateTime.now().millisecondsSinceEpoch}',
      contentId: content.id,
      title: content.title,
      url: content.url,
      totalSize: content.fileSize,
      downloadedSize: 0,
      progress: 0.0,
      status: DownloadStatus.pending,
      createdAt: DateTime.now(),
      downloadSpeed: 0,
    );
    
    setState(() {
      _downloadTasks.add(task);
    });
    
    _startDownload(task);
    _showSuccess('Download started for ${content.title}');
  }

  void _startDownload(DownloadTask task) {
    setState(() {
      final index = _downloadTasks.indexWhere((t) => t.id == task.id);
      if (index != -1) {
        _downloadTasks[index] = task.copyWith(
          status: DownloadStatus.downloading,
          downloadSpeed: 1024 * 1024, // 1 MB/s
        );
      }
    });
  }

  void _toggleDownload(DownloadTask task) {
    setState(() {
      final index = _downloadTasks.indexWhere((t) => t.id == task.id);
      if (index != -1) {
        final newStatus = task.status == DownloadStatus.downloading
            ? DownloadStatus.paused
            : DownloadStatus.downloading;
        _downloadTasks[index] = task.copyWith(status: newStatus);
      }
    });
  }

  void _cancelDownload(DownloadTask task) async {
    final confirmed = await _showConfirmDialog(
      'Cancel Download',
      'Are you sure you want to cancel this download?',
    );
    
    if (confirmed) {
      setState(() {
        _downloadTasks.removeWhere((t) => t.id == task.id);
      });
      _showSuccess('Download cancelled');
    }
  }

  void _pauseAllDownloads() {
    setState(() {
      for (int i = 0; i < _downloadTasks.length; i++) {
        if (_downloadTasks[i].status == DownloadStatus.downloading) {
          _downloadTasks[i] = _downloadTasks[i].copyWith(
            status: DownloadStatus.paused,
          );
        }
      }
    });
    _showSuccess('All downloads paused');
  }

  void _moveToOfflineContent(DownloadTask task) {
    final content = OfflineContent(
      id: task.contentId,
      title: task.title,
      description: '',
      type: ContentType.video, // Default type
      fileSize: task.totalSize,
      filePath: '/offline/${task.contentId}',
      downloadedAt: DateTime.now(),
      progress: 1.0,
      isAvailableOffline: true,
    );
    
    setState(() {
      _offlineContent.insert(0, content);
      _downloadTasks.removeWhere((t) => t.id == task.id);
    });
    
    widget.onContentDownloaded?.call(content);
  }

  void _showSortOptions() {
    showModalBottomSheet(
      context: context,
      builder: (context) => Container(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Sort by',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 16),
            ..._sortOptions.map((option) {
              return ListTile(
                title: Text(_getSortOptionLabel(option)),
                leading: Radio<String>(
                  value: option,
                  groupValue: _sortBy,
                  onChanged: (value) {
                    setState(() {
                      _sortBy = value!;
                    });
                    Navigator.pop(context);
                    _applyFilter();
                  },
                ),
                trailing: _sortBy == option
                    ? IconButton(
                        onPressed: () {
                          setState(() {
                            _sortAscending = !_sortAscending;
                          });
                          Navigator.pop(context);
                          _applyFilter();
                        },
                        icon: Icon(
                          _sortAscending ? Icons.arrow_upward : Icons.arrow_downward,
                        ),
                      )
                    : null,
              );
            }).toList(),
          ],
        ),
      ),
    );
  }

  String _getSortOptionLabel(String option) {
    switch (option) {
      case 'dateAdded':
        return 'Date Added';
      case 'name':
        return 'Name';
      case 'size':
        return 'File Size';
      case 'progress':
        return 'Progress';
      default:
        return option;
    }
  }

  void _showStorageInfo() {
    if (_storageInfo == null) return;
    
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Storage Information'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildStorageRow('Total Space', _formatFileSize(_storageInfo!.totalSpace)),
            _buildStorageRow('Used Space', _formatFileSize(_storageInfo!.usedSpace)),
            _buildStorageRow('Available Space', _formatFileSize(_storageInfo!.availableSpace)),
            _buildStorageRow('Offline Content', _formatFileSize(_storageInfo!.offlineContentSize)),
            _buildStorageRow('Downloaded Items', '${_offlineContent.length}'),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Close'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _showCleanupDialog();
            },
            child: const Text('Cleanup'),
          ),
        ],
      ),
    );
  }

  Widget _buildStorageRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label),
          Text(
            value,
            style: const TextStyle(fontWeight: FontWeight.bold),
          ),
        ],
      ),
    );
  }

  void _showCleanupDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Cleanup Storage'),
        content: const Text(
          'This will remove expired and old offline content to free up space. Continue?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _performCleanup();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Cleanup'),
          ),
        ],
      ),
    );
  }

  void _performCleanup() {
    final now = DateTime.now();
    final removedCount = _offlineContent.length;
    
    setState(() {
      _offlineContent.removeWhere((content) {
        // Remove expired content
        if (content.expiresAt != null && content.expiresAt!.isBefore(now)) {
          return true;
        }
        // Remove content older than 30 days
        if (content.downloadedAt.isBefore(now.subtract(const Duration(days: 30)))) {
          return true;
        }
        return false;
      });
    });
    
    final cleanedCount = removedCount - _offlineContent.length;
    _showSuccess('Cleaned up $cleanedCount items');
  }

  void _showBulkDownloadDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Bulk Download'),
        content: const Text('Bulk download dialog would be implemented here.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _showSuccess('Bulk download started');
            },
            child: const Text('Start'),
          ),
        ],
      ),
    );
  }

  Future<bool> _showConfirmDialog(String title, String message) async {
    final result = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(title),
        content: Text(message),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context, true),
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Confirm'),
          ),
        ],
      ),
    );
    return result ?? false;
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
      ),
    );
  }

  void _showSuccess(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green,
      ),
    );
  }

  void _showInfo(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.blue,
      ),
    );
  }

  // Mock data generation
  List<OfflineContent> _generateMockOfflineContent() {
    return List.generate(12, (index) {
      final types = ContentType.values;
      final type = types[index % types.length];
      
      return OfflineContent(
        id: 'content_${index + 1}',
        title: 'Offline Content ${index + 1}',
        description: 'Description for offline content ${index + 1}',
        type: type,
        fileSize: (index + 1) * 1024 * 1024 * 10, // 10MB increments
        filePath: '/offline/content_${index + 1}',
        downloadedAt: DateTime.now().subtract(Duration(days: index)),
        progress: index % 4 == 3 ? 0.7 : 1.0,
        isAvailableOffline: true,
        expiresAt: index % 5 == 0 ? DateTime.now().add(Duration(days: 7)) : null,
      );
    });
  }

  List<DownloadTask> _generateMockDownloadTasks() {
    return List.generate(3, (index) {
      final statuses = [DownloadStatus.downloading, DownloadStatus.paused, DownloadStatus.pending];
      
      return DownloadTask(
        id: 'task_${index + 1}',
        contentId: 'available_${index + 1}',
        title: 'Downloading Content ${index + 1}',
        url: 'https://example.com/content_${index + 1}',
        totalSize: (index + 1) * 1024 * 1024 * 50, // 50MB increments
        downloadedSize: (index + 1) * 1024 * 1024 * 20, // 20MB downloaded
        progress: (index + 1) * 0.3,
        status: statuses[index],
        createdAt: DateTime.now().subtract(Duration(minutes: (index + 1) * 10)),
        downloadSpeed: index == 0 ? 1024 * 1024 : 0, // 1 MB/s for first task
      );
    });
  }

  List<AvailableContent> _generateMockAvailableContent() {
    return List.generate(8, (index) {
      final types = ContentType.values;
      final type = types[index % types.length];
      
      return AvailableContent(
        id: 'available_${index + 1}',
        title: 'Available Content ${index + 1}',
        description: 'Description for available content ${index + 1}',
        type: type,
        fileSize: (index + 1) * 1024 * 1024 * 25, // 25MB increments
        url: 'https://example.com/available_${index + 1}',
        duration: type == ContentType.video || type == ContentType.audio 
            ? (index + 1) * 300 : null, // 5 minute increments
        isDownloadable: true,
        requiresAuth: index % 3 == 0,
      );
    });
  }

  OfflineStorageInfo _generateMockStorageInfo() {
    const totalSpace = 64 * 1024 * 1024 * 1024; // 64GB
    const usedSpace = 32 * 1024 * 1024 * 1024; // 32GB
    const offlineContentSize = 8 * 1024 * 1024 * 1024; // 8GB
    
    return OfflineStorageInfo(
      totalSpace: totalSpace,
      usedSpace: usedSpace,
      availableSpace: totalSpace - usedSpace,
      offlineContentSize: offlineContentSize,
      lastUpdated: DateTime.now(),
    );
  }
}
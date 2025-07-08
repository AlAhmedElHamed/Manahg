import 'dart:async';
import 'package:flutter/material.dart';
import '../../../data/models/discussion_model.dart';

class DiscussionForumWidget extends StatefulWidget {
  final String courseId;
  final Function(DiscussionPost)? onPostCreated;
  final Function(DiscussionPost, String)? onReplyAdded;
  final bool allowPosting;
  final bool showCourseInfo;

  const DiscussionForumWidget({
    Key? key,
    required this.courseId,
    this.onPostCreated,
    this.onReplyAdded,
    this.allowPosting = true,
    this.showCourseInfo = false,
  }) : super(key: key);

  @override
  State<DiscussionForumWidget> createState() => _DiscussionForumWidgetState();
}

class _DiscussionForumWidgetState extends State<DiscussionForumWidget>
    with TickerProviderStateMixin {
  late TabController _tabController;
  final TextEditingController _searchController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  
  List<DiscussionPost> _posts = [];
  List<DiscussionPost> _filteredPosts = [];
  bool _isLoading = true;
  bool _isLoadingMore = false;
  String _selectedCategory = 'All';
  String _sortBy = 'Recent';
  String _searchQuery = '';
  
  final List<String> _categories = [
    'All',
    'General',
    'Questions',
    'Assignments',
    'Projects',
    'Study Groups',
    'Resources',
  ];
  
  final List<String> _sortOptions = [
    'Recent',
    'Popular',
    'Most Replies',
    'Oldest',
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadPosts();
    _setupScrollListener();
    _setupSearchListener();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _setupScrollListener() {
    _scrollController.addListener(() {
      if (_scrollController.position.pixels >=
          _scrollController.position.maxScrollExtent - 200) {
        _loadMorePosts();
      }
    });
  }

  void _setupSearchListener() {
    _searchController.addListener(() {
      setState(() {
        _searchQuery = _searchController.text;
      });
      _filterPosts();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Discussion Forum'),
        backgroundColor: Colors.blue.shade600,
        foregroundColor: Colors.white,
        elevation: 0,
        bottom: TabBar(
          controller: _tabController,
          labelColor: Colors.white,
          unselectedLabelColor: Colors.white70,
          indicatorColor: Colors.white,
          tabs: const [
            Tab(text: 'All Posts'),
            Tab(text: 'My Posts'),
            Tab(text: 'Bookmarked'),
          ],
        ),
      ),
      body: Column(
        children: [
          _buildSearchAndFilters(),
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildPostsList(_filteredPosts),
                _buildPostsList(_getMyPosts()),
                _buildPostsList(_getBookmarkedPosts()),
              ],
            ),
          ),
        ],
      ),
      floatingActionButton: widget.allowPosting
          ? FloatingActionButton.extended(
              onPressed: _showCreatePostDialog,
              backgroundColor: Colors.blue.shade600,
              icon: const Icon(Icons.add, color: Colors.white),
              label: const Text(
                'New Post',
                style: TextStyle(color: Colors.white),
              ),
            )
          : null,
    );
  }

  Widget _buildSearchAndFilters() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.2),
            spreadRadius: 1,
            blurRadius: 4,
            offset: const Offset(0, -2),
          ),
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _replyController,
              decoration: const InputDecoration(
                hintText: 'Write a reply...',
                border: OutlineInputBorder(),
                contentPadding: EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 8,
                ),
              ),
              maxLines: 3,
              minLines: 1,
            ),
          ),
          const SizedBox(width: 12),
          ElevatedButton(
            onPressed: _isSubmittingReply ? null : _submitReply,
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.blue.shade600,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(8),
              ),
            ),
            child: _isSubmittingReply
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                    ),
                  )
                : const Text('Reply'),
          ),
        ],
      ),
    );
  }

  // Data operations
  Future<void> _loadReplies() async {
    setState(() {
      _isLoading = true;
    });
    
    try {
      await Future.delayed(const Duration(seconds: 1));
      
      final replies = _generateMockReplies();
      
      setState(() {
        _replies = replies;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _submitReply() async {
    if (_replyController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please enter a reply'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }

    setState(() {
      _isSubmittingReply = true;
    });

    try {
      await Future.delayed(const Duration(seconds: 1));

      final reply = PostReply(
        id: 'reply_${DateTime.now().millisecondsSinceEpoch}',
        postId: widget.post.id,
        content: _replyController.text.trim(),
        authorId: 'current_user_id',
        authorName: 'You',
        authorRole: UserRole.student,
        createdAt: DateTime.now(),
        likes: 0,
        isLiked: false,
      );

      setState(() {
        _replies.add(reply);
        _replyController.clear();
      });

      widget.onReplyAdded(reply.content);

      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Reply added successfully'),
          backgroundColor: Colors.green,
        ),
      );

      // Scroll to bottom to show new reply
      Future.delayed(const Duration(milliseconds: 100), () {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error adding reply: $e'),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      setState(() {
        _isSubmittingReply = false;
      });
    }
  }

  void _toggleLike() {
    // Implement like toggle
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Like toggled'),
        backgroundColor: Colors.blue,
      ),
    );
  }

  void _toggleBookmark() {
    // Implement bookmark toggle
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Bookmark toggled'),
        backgroundColor: Colors.orange,
      ),
    );
  }

  void _sharePost() {
    // Implement share functionality
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Post shared'),
        backgroundColor: Colors.green,
      ),
    );
  }

  void _downloadAttachment(PostAttachment attachment) {
    // Implement download functionality
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('Downloading ${attachment.name}'),
        backgroundColor: Colors.blue,
      ),
    );
  }

  void _toggleReplyLike(PostReply reply) {
    setState(() {
      final index = _replies.indexWhere((r) => r.id == reply.id);
      if (index != -1) {
        _replies[index] = _replies[index].copyWith(
          likes: reply.isLiked ? reply.likes - 1 : reply.likes + 1,
          isLiked: !reply.isLiked,
        );
      }
    });
  }

  void _handleReplyAction(PostReply reply, String action) {
    switch (action) {
      case 'like':
        _toggleReplyLike(reply);
        break;
      case 'reply':
        _replyController.text = '@${reply.authorName} ';
        break;
      case 'report':
        _reportReply(reply);
        break;
    }
  }

  void _reportReply(PostReply reply) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Report Reply'),
        content: const Text('Are you sure you want to report this reply?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Reply reported successfully'),
                  backgroundColor: Colors.green,
                ),
              );
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Report'),
          ),
        ],
      ),
    );
  }

  // Helper methods
  Color _getCategoryColor(String category) {
    switch (category) {
      case 'General':
        return Colors.blue;
      case 'Questions':
        return Colors.orange;
      case 'Assignments':
        return Colors.red;
      case 'Projects':
        return Colors.purple;
      case 'Study Groups':
        return Colors.green;
      case 'Resources':
        return Colors.teal;
      default:
        return Colors.grey;
    }
  }

  IconData _getAttachmentIcon(AttachmentType type) {
    switch (type) {
      case AttachmentType.image:
        return Icons.image;
      case AttachmentType.document:
        return Icons.description;
      case AttachmentType.video:
        return Icons.video_file;
      case AttachmentType.audio:
        return Icons.audio_file;
      case AttachmentType.link:
        return Icons.link;
    }
  }

  String _formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);
    
    if (difference.inDays > 7) {
      return '${dateTime.day}/${dateTime.month}/${dateTime.year}';
    } else if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m ago';
    } else {
      return 'Just now';
    }
  }

  String _formatFileSize(int bytes) {
    if (bytes < 1024) {
      return '$bytes B';
    } else if (bytes < 1024 * 1024) {
      return '${(bytes / 1024).toStringAsFixed(1)} KB';
    } else {
      return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
    }
  }

  // Mock data generation
  List<PostReply> _generateMockReplies() {
    return List.generate(5, (index) {
      return PostReply(
        id: 'reply_${index + 1}',
        postId: widget.post.id,
        content: 'This is a sample reply ${index + 1} to the discussion post. It provides additional insights and perspectives on the topic.',
        authorId: index % 2 == 0 ? 'current_user_id' : 'user_${index + 1}',
        authorName: index % 2 == 0 ? 'You' : 'Student ${index + 1}',
        authorRole: index % 4 == 0 ? UserRole.instructor : UserRole.student,
        createdAt: DateTime.now().subtract(Duration(hours: index + 1)),
        likes: (index * 2) % 8,
        isLiked: index % 3 == 0,
      );
    });
  }
}
      ),
      child: Column(
        children: [
          TextField(
            controller: _searchController,
            decoration: InputDecoration(
              hintText: 'Search discussions...',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: _searchQuery.isNotEmpty
                  ? IconButton(
                      onPressed: () {
                        _searchController.clear();
                        _filterPosts();
                      },
                      icon: const Icon(Icons.clear),
                    )
                  : null,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(8),
              ),
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 16,
                vertical: 12,
              ),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: _buildFilterDropdown(
                  'Category',
                  _selectedCategory,
                  _categories,
                  (value) {
                    setState(() {
                      _selectedCategory = value!;
                    });
                    _filterPosts();
                  },
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: _buildFilterDropdown(
                  'Sort by',
                  _sortBy,
                  _sortOptions,
                  (value) {
                    setState(() {
                      _sortBy = value!;
                    });
                    _sortPosts();
                  },
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildFilterDropdown(
    String label,
    String value,
    List<String> options,
    Function(String?) onChanged,
  ) {
    return DropdownButtonFormField<String>(
      value: value,
      decoration: InputDecoration(
        labelText: label,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 12,
          vertical: 8,
        ),
      ),
      items: options.map((option) {
        return DropdownMenuItem(
          value: option,
          child: Text(option),
        );
      }).toList(),
      onChanged: onChanged,
    );
  }

  Widget _buildPostsList(List<DiscussionPost> posts) {
    if (_isLoading) {
      return const Center(
        child: CircularProgressIndicator(),
      );
    }

    if (posts.isEmpty) {
      return _buildEmptyState();
    }

    return RefreshIndicator(
      onRefresh: _refreshPosts,
      child: ListView.builder(
        controller: _scrollController,
        padding: const EdgeInsets.all(16),
        itemCount: posts.length + (_isLoadingMore ? 1 : 0),
        itemBuilder: (context, index) {
          if (index == posts.length) {
            return const Center(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: CircularProgressIndicator(),
              ),
            );
          }
          
          return _buildPostCard(posts[index]);
        },
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(
            Icons.forum_outlined,
            size: 64,
            color: Colors.grey.shade400,
          ),
          const SizedBox(height: 16),
          Text(
            'No discussions yet',
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w500,
              color: Colors.grey.shade600,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Be the first to start a discussion!',
            style: TextStyle(
              fontSize: 14,
              color: Colors.grey.shade500,
            ),
          ),
          if (widget.allowPosting) ..[
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: _showCreatePostDialog,
              icon: const Icon(Icons.add),
              label: const Text('Create Post'),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.blue.shade600,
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

  Widget _buildPostCard(DiscussionPost post) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 2,
      child: InkWell(
        onTap: () => _openPostDetails(post),
        borderRadius: BorderRadius.circular(8),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _buildPostHeader(post),
              const SizedBox(height: 12),
              _buildPostContent(post),
              const SizedBox(height: 12),
              _buildPostFooter(post),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPostHeader(DiscussionPost post) {
    return Row(
      children: [
        CircleAvatar(
          radius: 20,
          backgroundColor: Colors.blue.shade100,
          child: Text(
            post.authorName[0].toUpperCase(),
            style: TextStyle(
              fontWeight: FontWeight.bold,
              color: Colors.blue.shade700,
            ),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Text(
                    post.authorName,
                    style: const TextStyle(
                      fontWeight: FontWeight.w600,
                      fontSize: 14,
                    ),
                  ),
                  if (post.authorRole == UserRole.instructor) ..[
                    const SizedBox(width: 6),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 6,
                        vertical: 2,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.orange.shade100,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'Instructor',
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w500,
                          color: Colors.orange.shade700,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
              Text(
                _formatTimeAgo(post.createdAt),
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey.shade600,
                ),
              ),
            ],
          ),
        ),
        _buildPostActions(post),
      ],
    );
  }

  Widget _buildPostContent(DiscussionPost post) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(
                horizontal: 8,
                vertical: 4,
              ),
              decoration: BoxDecoration(
                color: _getCategoryColor(post.category).withOpacity(0.1),
                borderRadius: BorderRadius.circular(4),
              ),
              child: Text(
                post.category,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w500,
                  color: _getCategoryColor(post.category),
                ),
              ),
            ),
            if (post.isPinned) ..[
              const SizedBox(width: 8),
              Icon(
                Icons.push_pin,
                size: 16,
                color: Colors.orange.shade600,
              ),
            ],
            if (post.isResolved) ..[
              const SizedBox(width: 8),
              Icon(
                Icons.check_circle,
                size: 16,
                color: Colors.green.shade600,
              ),
            ],
          ],
        ),
        const SizedBox(height: 8),
        Text(
          post.title,
          style: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          post.content,
          style: TextStyle(
            fontSize: 14,
            color: Colors.grey.shade700,
            height: 1.4,
          ),
          maxLines: 3,
          overflow: TextOverflow.ellipsis,
        ),
        if (post.attachments.isNotEmpty) ..[
          const SizedBox(height: 8),
          _buildAttachmentPreview(post.attachments),
        ],
      ],
    );
  }

  Widget _buildPostFooter(DiscussionPost post) {
    return Row(
      children: [
        _buildStatItem(
          Icons.thumb_up_outlined,
          post.likes.toString(),
          Colors.blue,
          () => _toggleLike(post),
        ),
        const SizedBox(width: 16),
        _buildStatItem(
          Icons.comment_outlined,
          post.replyCount.toString(),
          Colors.grey,
          () => _openPostDetails(post),
        ),
        const SizedBox(width: 16),
        _buildStatItem(
          Icons.visibility_outlined,
          post.views.toString(),
          Colors.grey,
          null,
        ),
        const Spacer(),
        Text(
          'Last reply: ${_formatTimeAgo(post.lastReplyAt ?? post.createdAt)}',
          style: TextStyle(
            fontSize: 12,
            color: Colors.grey.shade500,
          ),
        ),
      ],
    );
  }

  Widget _buildStatItem(
    IconData icon,
    String count,
    Color color,
    VoidCallback? onTap,
  ) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(4),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 16, color: color),
            const SizedBox(width: 4),
            Text(
              count,
              style: TextStyle(
                fontSize: 12,
                color: color,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPostActions(DiscussionPost post) {
    return PopupMenuButton<String>(
      onSelected: (value) => _handlePostAction(post, value),
      itemBuilder: (context) => [
        const PopupMenuItem(
          value: 'bookmark',
          child: ListTile(
            leading: Icon(Icons.bookmark_outline),
            title: Text('Bookmark'),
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
          value: 'report',
          child: ListTile(
            leading: Icon(Icons.flag_outlined),
            title: Text('Report'),
            contentPadding: EdgeInsets.zero,
          ),
        ),
        if (post.authorId == 'current_user_id') ..[
          const PopupMenuItem(
            value: 'edit',
            child: ListTile(
              leading: Icon(Icons.edit),
              title: Text('Edit'),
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
      ],
    );
  }

  Widget _buildAttachmentPreview(List<PostAttachment> attachments) {
    return Wrap(
      spacing: 8,
      children: attachments.take(3).map((attachment) {
        return Container(
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
          decoration: BoxDecoration(
            color: Colors.grey.shade100,
            borderRadius: BorderRadius.circular(4),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                _getAttachmentIcon(attachment.type),
                size: 14,
                color: Colors.grey.shade600,
              ),
              const SizedBox(width: 4),
              Text(
                attachment.name,
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey.shade700,
                ),
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  void _showCreatePostDialog() {
    showDialog(
      context: context,
      builder: (context) => CreatePostDialog(
        courseId: widget.courseId,
        categories: _categories.where((c) => c != 'All').toList(),
        onPostCreated: (post) {
          setState(() {
            _posts.insert(0, post);
          });
          _filterPosts();
          widget.onPostCreated?.call(post);
        },
      ),
    );
  }

  void _openPostDetails(DiscussionPost post) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => PostDetailsPage(
          post: post,
          onReplyAdded: (reply) {
            setState(() {
              final index = _posts.indexWhere((p) => p.id == post.id);
              if (index != -1) {
                _posts[index] = _posts[index].copyWith(
                  replyCount: _posts[index].replyCount + 1,
                  lastReplyAt: DateTime.now(),
                );
              }
            });
            widget.onReplyAdded?.call(post, reply);
          },
        ),
      ),
    );
  }

  // Data operations
  Future<void> _loadPosts() async {
    setState(() {
      _isLoading = true;
    });
    
    try {
      // Simulate API call
      await Future.delayed(const Duration(seconds: 1));
      
      final posts = _generateMockPosts();
      
      setState(() {
        _posts = posts;
        _isLoading = false;
      });
      
      _filterPosts();
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      _showError('Failed to load posts: $e');
    }
  }

  Future<void> _loadMorePosts() async {
    if (_isLoadingMore) return;
    
    setState(() {
      _isLoadingMore = true;
    });
    
    try {
      // Simulate API call
      await Future.delayed(const Duration(seconds: 1));
      
      final morePosts = _generateMockPosts(offset: _posts.length);
      
      setState(() {
        _posts.addAll(morePosts);
        _isLoadingMore = false;
      });
      
      _filterPosts();
    } catch (e) {
      setState(() {
        _isLoadingMore = false;
      });
    }
  }

  Future<void> _refreshPosts() async {
    await _loadPosts();
  }

  void _filterPosts() {
    List<DiscussionPost> filtered = List.from(_posts);
    
    // Filter by category
    if (_selectedCategory != 'All') {
      filtered = filtered.where((post) => post.category == _selectedCategory).toList();
    }
    
    // Filter by search query
    if (_searchQuery.isNotEmpty) {
      filtered = filtered.where((post) {
        return post.title.toLowerCase().contains(_searchQuery.toLowerCase()) ||
               post.content.toLowerCase().contains(_searchQuery.toLowerCase()) ||
               post.authorName.toLowerCase().contains(_searchQuery.toLowerCase());
      }).toList();
    }
    
    setState(() {
      _filteredPosts = filtered;
    });
    
    _sortPosts();
  }

  void _sortPosts() {
    switch (_sortBy) {
      case 'Recent':
        _filteredPosts.sort((a, b) => b.createdAt.compareTo(a.createdAt));
        break;
      case 'Popular':
        _filteredPosts.sort((a, b) => b.likes.compareTo(a.likes));
        break;
      case 'Most Replies':
        _filteredPosts.sort((a, b) => b.replyCount.compareTo(a.replyCount));
        break;
      case 'Oldest':
        _filteredPosts.sort((a, b) => a.createdAt.compareTo(b.createdAt));
        break;
    }
    
    setState(() {});
  }

  List<DiscussionPost> _getMyPosts() {
    return _filteredPosts.where((post) => post.authorId == 'current_user_id').toList();
  }

  List<DiscussionPost> _getBookmarkedPosts() {
    return _filteredPosts.where((post) => post.isBookmarked).toList();
  }

  void _toggleLike(DiscussionPost post) {
    setState(() {
      final index = _posts.indexWhere((p) => p.id == post.id);
      if (index != -1) {
        _posts[index] = _posts[index].copyWith(
          likes: post.isLiked ? post.likes - 1 : post.likes + 1,
          isLiked: !post.isLiked,
        );
      }
    });
    _filterPosts();
  }

  void _handlePostAction(DiscussionPost post, String action) {
    switch (action) {
      case 'bookmark':
        _toggleBookmark(post);
        break;
      case 'share':
        _sharePost(post);
        break;
      case 'report':
        _reportPost(post);
        break;
      case 'edit':
        _editPost(post);
        break;
      case 'delete':
        _deletePost(post);
        break;
    }
  }

  void _toggleBookmark(DiscussionPost post) {
    setState(() {
      final index = _posts.indexWhere((p) => p.id == post.id);
      if (index != -1) {
        _posts[index] = _posts[index].copyWith(
          isBookmarked: !post.isBookmarked,
        );
      }
    });
    _filterPosts();
    
    _showSuccess(post.isBookmarked ? 'Bookmark removed' : 'Post bookmarked');
  }

  void _sharePost(DiscussionPost post) {
    // Implement share functionality
    _showInfo('Sharing: ${post.title}');
  }

  void _reportPost(DiscussionPost post) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Report Post'),
        content: const Text('Are you sure you want to report this post for inappropriate content?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _showSuccess('Post reported successfully');
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Report'),
          ),
        ],
      ),
    );
  }

  void _editPost(DiscussionPost post) {
    showDialog(
      context: context,
      builder: (context) => CreatePostDialog(
        courseId: widget.courseId,
        categories: _categories.where((c) => c != 'All').toList(),
        existingPost: post,
        onPostCreated: (updatedPost) {
          setState(() {
            final index = _posts.indexWhere((p) => p.id == post.id);
            if (index != -1) {
              _posts[index] = updatedPost;
            }
          });
          _filterPosts();
        },
      ),
    );
  }

  void _deletePost(DiscussionPost post) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Delete Post'),
        content: const Text('Are you sure you want to delete this post? This action cannot be undone.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () {
              setState(() {
                _posts.removeWhere((p) => p.id == post.id);
              });
              _filterPosts();
              Navigator.pop(context);
              _showSuccess('Post deleted successfully');
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
            ),
            child: const Text('Delete'),
          ),
        ],
      ),
    );
  }

  // Helper methods
  Color _getCategoryColor(String category) {
    switch (category) {
      case 'General':
        return Colors.blue;
      case 'Questions':
        return Colors.orange;
      case 'Assignments':
        return Colors.red;
      case 'Projects':
        return Colors.purple;
      case 'Study Groups':
        return Colors.green;
      case 'Resources':
        return Colors.teal;
      default:
        return Colors.grey;
    }
  }

  IconData _getAttachmentIcon(AttachmentType type) {
    switch (type) {
      case AttachmentType.image:
        return Icons.image;
      case AttachmentType.document:
        return Icons.description;
      case AttachmentType.video:
        return Icons.video_file;
      case AttachmentType.audio:
        return Icons.audio_file;
      case AttachmentType.link:
        return Icons.link;
    }
  }

  String _formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);
    
    if (difference.inDays > 7) {
      return '${dateTime.day}/${dateTime.month}/${dateTime.year}';
    } else if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m ago';
    } else {
      return 'Just now';
    }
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
  List<DiscussionPost> _generateMockPosts({int offset = 0}) {
    final categories = ['General', 'Questions', 'Assignments', 'Projects', 'Study Groups', 'Resources'];
    final titles = [
      'How to approach the final project?',
      'Study group for Chapter 5',
      'Question about assignment 3',
      'Useful resources for exam prep',
      'Discussion on lecture 10',
      'Help with coding exercise',
      'Project collaboration opportunity',
      'Clarification needed on requirements',
    ];
    
    return List.generate(10, (index) {
      final actualIndex = offset + index;
      final category = categories[actualIndex % categories.length];
      final title = titles[actualIndex % titles.length];
      
      return DiscussionPost(
        id: 'post_${actualIndex + 1}',
        courseId: widget.courseId,
        title: '$title (${actualIndex + 1})',
        content: 'This is the content of discussion post ${actualIndex + 1}. It contains detailed information about the topic and encourages student participation.',
        authorId: actualIndex % 3 == 0 ? 'current_user_id' : 'user_${actualIndex + 1}',
        authorName: actualIndex % 3 == 0 ? 'You' : 'Student ${actualIndex + 1}',
        authorRole: actualIndex % 5 == 0 ? UserRole.instructor : UserRole.student,
        category: category,
        createdAt: DateTime.now().subtract(Duration(hours: actualIndex * 2)),
        lastReplyAt: DateTime.now().subtract(Duration(hours: actualIndex)),
        likes: (actualIndex * 3) % 15,
        replyCount: (actualIndex * 2) % 8,
        views: (actualIndex * 5) % 50 + 10,
        isPinned: actualIndex % 10 == 0,
        isResolved: actualIndex % 7 == 0,
        isLiked: actualIndex % 4 == 0,
        isBookmarked: actualIndex % 6 == 0,
        attachments: actualIndex % 3 == 0 ? [
          PostAttachment(
            id: 'att_$actualIndex',
            name: 'document_$actualIndex.pdf',
            type: AttachmentType.document,
            url: 'https://example.com/doc_$actualIndex.pdf',
            size: 1024 * (actualIndex + 1),
          ),
        ] : [],
      );
    });
  }
}

// Create Post Dialog
class CreatePostDialog extends StatefulWidget {
  final String courseId;
  final List<String> categories;
  final DiscussionPost? existingPost;
  final Function(DiscussionPost) onPostCreated;

  const CreatePostDialog({
    Key? key,
    required this.courseId,
    required this.categories,
    this.existingPost,
    required this.onPostCreated,
  }) : super(key: key);

  @override
  State<CreatePostDialog> createState() => _CreatePostDialogState();
}

class _CreatePostDialogState extends State<CreatePostDialog> {
  final _titleController = TextEditingController();
  final _contentController = TextEditingController();
  String _selectedCategory = 'General';
  bool _isSubmitting = false;
  final List<PostAttachment> _attachments = [];

  @override
  void initState() {
    super.initState();
    if (widget.existingPost != null) {
      _titleController.text = widget.existingPost!.title;
      _contentController.text = widget.existingPost!.content;
      _selectedCategory = widget.existingPost!.category;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Dialog(
      child: Container(
        width: MediaQuery.of(context).size.width * 0.9,
        height: MediaQuery.of(context).size.height * 0.8,
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Text(
                  widget.existingPost != null ? 'Edit Post' : 'Create New Post',
                  style: const TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const Spacer(),
                IconButton(
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.close),
                ),
              ],
            ),
            const Divider(),
            Expanded(
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    DropdownButtonFormField<String>(
                      value: _selectedCategory,
                      decoration: const InputDecoration(
                        labelText: 'Category',
                        border: OutlineInputBorder(),
                      ),
                      items: widget.categories.map((category) {
                        return DropdownMenuItem(
                          value: category,
                          child: Text(category),
                        );
                      }).toList(),
                      onChanged: (value) {
                        setState(() {
                          _selectedCategory = value!;
                        });
                      },
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: _titleController,
                      decoration: const InputDecoration(
                        labelText: 'Title',
                        border: OutlineInputBorder(),
                        hintText: 'Enter a descriptive title...',
                      ),
                      maxLength: 100,
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: _contentController,
                      decoration: const InputDecoration(
                        labelText: 'Content',
                        border: OutlineInputBorder(),
                        hintText: 'Write your post content here...',
                        alignLabelWithHint: true,
                      ),
                      maxLines: 8,
                      maxLength: 2000,
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        ElevatedButton.icon(
                          onPressed: _addAttachment,
                          icon: const Icon(Icons.attach_file),
                          label: const Text('Add Attachment'),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: Colors.grey.shade600,
                            foregroundColor: Colors.white,
                          ),
                        ),
                      ],
                    ),
                    if (_attachments.isNotEmpty) ..[
                      const SizedBox(height: 16),
                      ...(_attachments.map((attachment) => _buildAttachmentItem(attachment))),
                    ],
                  ],
                ),
              ),
            ),
            const Divider(),
            Row(
              children: [
                Expanded(
                  child: TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('Cancel'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton(
                    onPressed: _isSubmitting ? null : _submitPost,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.blue.shade600,
                      foregroundColor: Colors.white,
                    ),
                    child: _isSubmitting
                        ? const SizedBox(
                            width: 16,
                            height: 16,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                            ),
                          )
                        : Text(widget.existingPost != null ? 'Update' : 'Post'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAttachmentItem(PostAttachment attachment) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(8),
      decoration: BoxDecoration(
        color: Colors.grey.shade100,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        children: [
          Icon(
            _getAttachmentIcon(attachment.type),
            color: Colors.blue.shade600,
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              attachment.name,
              style: const TextStyle(fontWeight: FontWeight.w500),
            ),
          ),
          IconButton(
            onPressed: () => _removeAttachment(attachment),
            icon: const Icon(Icons.delete, color: Colors.red),
          ),
        ],
      ),
    );
  }

  void _addAttachment() {
    // Implement file picker
    setState(() {
      _attachments.add(
        PostAttachment(
          id: 'att_${DateTime.now().millisecondsSinceEpoch}',
          name: 'sample_document.pdf',
          type: AttachmentType.document,
          url: 'https://example.com/doc.pdf',
          size: 1024,
        ),
      );
    });
  }

  void _removeAttachment(PostAttachment attachment) {
    setState(() {
      _attachments.remove(attachment);
    });
  }

  Future<void> _submitPost() async {
    if (_titleController.text.trim().isEmpty || _contentController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please fill in all required fields'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }

    setState(() {
      _isSubmitting = true;
    });

    try {
      await Future.delayed(const Duration(seconds: 1));

      final post = DiscussionPost(
        id: widget.existingPost?.id ?? 'post_${DateTime.now().millisecondsSinceEpoch}',
        courseId: widget.courseId,
        title: _titleController.text.trim(),
        content: _contentController.text.trim(),
        authorId: 'current_user_id',
        authorName: 'You',
        authorRole: UserRole.student,
        category: _selectedCategory,
        createdAt: widget.existingPost?.createdAt ?? DateTime.now(),
        lastReplyAt: DateTime.now(),
        likes: widget.existingPost?.likes ?? 0,
        replyCount: widget.existingPost?.replyCount ?? 0,
        views: widget.existingPost?.views ?? 0,
        isPinned: widget.existingPost?.isPinned ?? false,
        isResolved: widget.existingPost?.isResolved ?? false,
        isLiked: widget.existingPost?.isLiked ?? false,
        isBookmarked: widget.existingPost?.isBookmarked ?? false,
        attachments: _attachments,
      );

      widget.onPostCreated(post);
      Navigator.pop(context);

      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(widget.existingPost != null ? 'Post updated successfully' : 'Post created successfully'),
          backgroundColor: Colors.green,
        ),
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error: $e'),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      setState(() {
        _isSubmitting = false;
      });
    }
  }

  IconData _getAttachmentIcon(AttachmentType type) {
    switch (type) {
      case AttachmentType.image:
        return Icons.image;
      case AttachmentType.document:
        return Icons.description;
      case AttachmentType.video:
        return Icons.video_file;
      case AttachmentType.audio:
        return Icons.audio_file;
      case AttachmentType.link:
        return Icons.link;
    }
  }
}

// Post Details Page
class PostDetailsPage extends StatefulWidget {
  final DiscussionPost post;
  final Function(String) onReplyAdded;

  const PostDetailsPage({
    Key? key,
    required this.post,
    required this.onReplyAdded,
  }) : super(key: key);

  @override
  State<PostDetailsPage> createState() => _PostDetailsPageState();
}

class _PostDetailsPageState extends State<PostDetailsPage> {
  final TextEditingController _replyController = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  List<PostReply> _replies = [];
  bool _isLoading = true;
  bool _isSubmittingReply = false;

  @override
  void initState() {
    super.initState();
    _loadReplies();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Discussion'),
        backgroundColor: Colors.blue.shade600,
        foregroundColor: Colors.white,
      ),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              controller: _scrollController,
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildPostDetails(),
                  const SizedBox(height: 24),
                  _buildRepliesSection(),
                ],
              ),
            ),
          ),
          _buildReplyInput(),
        ],
      ),
    );
  }

  Widget _buildPostDetails() {
    return Card(
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                CircleAvatar(
                  radius: 24,
                  backgroundColor: Colors.blue.shade100,
                  child: Text(
                    widget.post.authorName[0].toUpperCase(),
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: Colors.blue.shade700,
                      fontSize: 18,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Text(
                            widget.post.authorName,
                            style: const TextStyle(
                              fontWeight: FontWeight.bold,
                              fontSize: 16,
                            ),
                          ),
                          if (widget.post.authorRole == UserRole.instructor) ..[
                            const SizedBox(width: 8),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 4,
                              ),
                              decoration: BoxDecoration(
                                color: Colors.orange.shade100,
                                borderRadius: BorderRadius.circular(4),
                              ),
                              child: Text(
                                'Instructor',
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w500,
                                  color: Colors.orange.shade700,
                                ),
                              ),
                            ),
                          ],
                        ],
                      ),
                      Text(
                        _formatTimeAgo(widget.post.createdAt),
                        style: TextStyle(
                          fontSize: 14,
                          color: Colors.grey.shade600,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.symmetric(
                horizontal: 8,
                vertical: 4,
              ),
              decoration: BoxDecoration(
                color: _getCategoryColor(widget.post.category).withOpacity(0.1),
                borderRadius: BorderRadius.circular(4),
              ),
              child: Text(
                widget.post.category,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w500,
                  color: _getCategoryColor(widget.post.category),
                ),
              ),
            ),
            const SizedBox(height: 12),
            Text(
              widget.post.title,
              style: const TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 12),
            Text(
              widget.post.content,
              style: const TextStyle(
                fontSize: 16,
                height: 1.5,
              ),
            ),
            if (widget.post.attachments.isNotEmpty) ..[
              const SizedBox(height: 16),
              _buildAttachmentsList(),
            ],
            const SizedBox(height: 16),
            Row(
              children: [
                _buildActionButton(
                  Icons.thumb_up_outlined,
                  widget.post.likes.toString(),
                  Colors.blue,
                  () => _toggleLike(),
                ),
                const SizedBox(width: 16),
                _buildActionButton(
                  Icons.comment_outlined,
                  widget.post.replyCount.toString(),
                  Colors.grey,
                  null,
                ),
                const SizedBox(width: 16),
                _buildActionButton(
                  Icons.bookmark_outline,
                  'Bookmark',
                  Colors.orange,
                  () => _toggleBookmark(),
                ),
                const Spacer(),
                _buildActionButton(
                  Icons.share,
                  'Share',
                  Colors.green,
                  () => _sharePost(),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildActionButton(
    IconData icon,
    String label,
    Color color,
    VoidCallback? onTap,
  ) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 18, color: color),
            const SizedBox(width: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 14,
                color: color,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAttachmentsList() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Attachments:',
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            color: Colors.grey.shade700,
          ),
        ),
        const SizedBox(height: 8),
        ...widget.post.attachments.map((attachment) => _buildAttachmentItem(attachment)),
      ],
    );
  }

  Widget _buildAttachmentItem(PostAttachment attachment) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      child: InkWell(
        onTap: () => _downloadAttachment(attachment),
        child: Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: Colors.grey.shade50,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: Colors.grey.shade200),
          ),
          child: Row(
            children: [
              Icon(
                _getAttachmentIcon(attachment.type),
                color: Colors.blue.shade600,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      attachment.name,
                      style: const TextStyle(
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    Text(
                      _formatFileSize(attachment.size),
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.grey.shade600,
                      ),
                    ),
                  ],
                ),
              ),
              const Icon(Icons.download, color: Colors.grey),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildRepliesSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Replies (${_replies.length})',
          style: const TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 16),
        if (_isLoading)
          const Center(child: CircularProgressIndicator())
        else if (_replies.isEmpty)
          _buildNoReplies()
        else
          ..._replies.map((reply) => _buildReplyItem(reply)),
      ],
    );
  }

  Widget _buildNoReplies() {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: Colors.grey.shade50,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Center(
        child: Column(
          children: [
            Icon(
              Icons.comment_outlined,
              size: 48,
              color: Colors.grey.shade400,
            ),
            const SizedBox(height: 12),
            Text(
              'No replies yet',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w500,
                color: Colors.grey.shade600,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              'Be the first to reply!',
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey.shade500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildReplyItem(PostReply reply) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      child: Card(
        elevation: 1,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  CircleAvatar(
                    radius: 16,
                    backgroundColor: Colors.blue.shade100,
                    child: Text(
                      reply.authorName[0].toUpperCase(),
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: Colors.blue.shade700,
                        fontSize: 14,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Text(
                              reply.authorName,
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                                fontSize: 14,
                              ),
                            ),
                            if (reply.authorRole == UserRole.instructor) ..[
                              const SizedBox(width: 6),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 6,
                                  vertical: 2,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.orange.shade100,
                                  borderRadius: BorderRadius.circular(4),
                                ),
                                child: Text(
                                  'Instructor',
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w500,
                                    color: Colors.orange.shade700,
                                  ),
                                ),
                              ),
                            ],
                          ],
                        ),
                        Text(
                          _formatTimeAgo(reply.createdAt),
                          style: TextStyle(
                            fontSize: 12,
                            color: Colors.grey.shade600,
                          ),
                        ),
                      ],
                    ),
                  ),
                  PopupMenuButton<String>(
                    onSelected: (value) => _handleReplyAction(reply, value),
                    itemBuilder: (context) => [
                      const PopupMenuItem(
                        value: 'like',
                        child: ListTile(
                          leading: Icon(Icons.thumb_up_outlined),
                          title: Text('Like'),
                          contentPadding: EdgeInsets.zero,
                        ),
                      ),
                      const PopupMenuItem(
                        value: 'reply',
                        child: ListTile(
                          leading: Icon(Icons.reply),
                          title: Text('Reply'),
                          contentPadding: EdgeInsets.zero,
                        ),
                      ),
                      const PopupMenuItem(
                        value: 'report',
                        child: ListTile(
                          leading: Icon(Icons.flag_outlined),
                          title: Text('Report'),
                          contentPadding: EdgeInsets.zero,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Text(
                reply.content,
                style: const TextStyle(
                  fontSize: 14,
                  height: 1.4,
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  InkWell(
                    onTap: () => _toggleReplyLike(reply),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          reply.isLiked ? Icons.thumb_up : Icons.thumb_up_outlined,
                          size: 16,
                          color: reply.isLiked ? Colors.blue : Colors.grey,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          reply.likes.toString(),
                          style: TextStyle(
                            fontSize: 12,
                            color: reply.isLiked ? Colors.blue : Colors.grey,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildReplyInput() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.grey.withOpacity(0.2),
            spreadRadius: 1,
            blurRadius: 4,
            offset: const Offset(0, -2),
          ),
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../data/models/communication_model.dart';

class CommunicationWidget extends StatefulWidget {
  final String userId;
  final String? courseId;
  final Function(Message)? onMessageSent;
  final Function(String)? onAnnouncementRead;

  const CommunicationWidget({
    Key? key,
    required this.userId,
    this.courseId,
    this.onMessageSent,
    this.onAnnouncementRead,
  }) : super(key: key);

  @override
  State<CommunicationWidget> createState() => _CommunicationWidgetState();
}

class _CommunicationWidgetState extends State<CommunicationWidget>
    with TickerProviderStateMixin {
  late TabController _tabController;
  bool _isLoading = true;
  String _selectedFilter = 'all';
  
  // Data
  List<Conversation> _conversations = [];
  List<Announcement> _announcements = [];
  List<ForumTopic> _forumTopics = [];
  List<Message> _unreadMessages = [];
  
  // Controllers
  final TextEditingController _messageController = TextEditingController();
  final TextEditingController _searchController = TextEditingController();
  
  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _loadCommunicationData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _messageController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadCommunicationData() async {
    setState(() => _isLoading = true);
    
    try {
      // Simulate API calls
      await Future.delayed(const Duration(seconds: 1));
      
      setState(() {
        _conversations = _generateMockConversations();
        _announcements = _generateMockAnnouncements();
        _forumTopics = _generateMockForumTopics();
        _unreadMessages = _generateMockUnreadMessages();
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
      _showErrorSnackBar('Failed to load communication data');
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Center(
        child: CircularProgressIndicator(),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Communication'),
        actions: [
          IconButton(
            icon: Stack(
              children: [
                const Icon(Icons.notifications),
                if (_unreadMessages.isNotEmpty)
                  Positioned(
                    right: 0,
                    top: 0,
                    child: Container(
                      padding: const EdgeInsets.all(2),
                      decoration: BoxDecoration(
                        color: Colors.red,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      constraints: const BoxConstraints(
                        minWidth: 16,
                        minHeight: 16,
                      ),
                      child: Text(
                        '${_unreadMessages.length}',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 10,
                        ),
                        textAlign: TextAlign.center,
                      ),
                    ),
                  ),
              ],
            ),
            onPressed: _showNotifications,
          ),
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: _showSearch,
          ),
        ],
        bottom: TabBar(
          controller: _tabController,
          isScrollable: true,
          tabs: [
            Tab(
              icon: Stack(
                children: [
                  const Icon(Icons.chat),
                  if (_getUnreadConversationsCount() > 0)
                    Positioned(
                      right: 0,
                      top: 0,
                      child: Container(
                        width: 8,
                        height: 8,
                        decoration: const BoxDecoration(
                          color: Colors.red,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                ],
              ),
              text: 'Messages',
            ),
            Tab(
              icon: Stack(
                children: [
                  const Icon(Icons.announcement),
                  if (_getUnreadAnnouncementsCount() > 0)
                    Positioned(
                      right: 0,
                      top: 0,
                      child: Container(
                        width: 8,
                        height: 8,
                        decoration: const BoxDecoration(
                          color: Colors.red,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                ],
              ),
              text: 'Announcements',
            ),
            const Tab(icon: Icon(Icons.forum), text: 'Forums'),
            const Tab(icon: Icon(Icons.group), text: 'Groups'),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [
          _buildMessagesTab(),
          _buildAnnouncementsTab(),
          _buildForumsTab(),
          _buildGroupsTab(),
        ],
      ),
      floatingActionButton: _buildFloatingActionButton(),
    );
  }

  Widget _buildMessagesTab() {
    return Column(
      children: [
        _buildMessageFilters(),
        Expanded(
          child: RefreshIndicator(
            onRefresh: _loadCommunicationData,
            child: ListView.builder(
              padding: const EdgeInsets.all(8),
              itemCount: _conversations.length,
              itemBuilder: (context, index) {
                final conversation = _conversations[index];
                return _buildConversationCard(conversation);
              },
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildMessageFilters() {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          Expanded(
            child: DropdownButtonFormField<String>(
              value: _selectedFilter,
              decoration: const InputDecoration(
                labelText: 'Filter',
                border: OutlineInputBorder(),
                contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              ),
              items: const [
                DropdownMenuItem(value: 'all', child: Text('All Conversations')),
                DropdownMenuItem(value: 'unread', child: Text('Unread')),
                DropdownMenuItem(value: 'instructors', child: Text('Instructors')),
                DropdownMenuItem(value: 'students', child: Text('Students')),
                DropdownMenuItem(value: 'groups', child: Text('Groups')),
              ],
              onChanged: (value) {
                setState(() => _selectedFilter = value!);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildConversationCard(Conversation conversation) {
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 8),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: conversation.isGroup 
              ? Colors.blue 
              : Theme.of(context).primaryColor,
          child: conversation.isGroup
              ? const Icon(Icons.group, color: Colors.white)
              : Text(
                  conversation.participantName.substring(0, 1).toUpperCase(),
                  style: const TextStyle(color: Colors.white),
                ),
        ),
        title: Text(
          conversation.participantName,
          style: TextStyle(
            fontWeight: conversation.hasUnreadMessages 
                ? FontWeight.bold 
                : FontWeight.normal,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              conversation.lastMessage,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontWeight: conversation.hasUnreadMessages 
                    ? FontWeight.w500 
                    : FontWeight.normal,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              _formatTime(conversation.lastMessageTime),
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            if (conversation.unreadCount > 0)
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: Theme.of(context).primaryColor,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  conversation.unreadCount.toString(),
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            if (conversation.isPinned)
              const Icon(Icons.push_pin, size: 16, color: Colors.grey),
          ],
        ),
        onTap: () => _openConversation(conversation),
      ),
    );
  }

  Widget _buildAnnouncementsTab() {
    return RefreshIndicator(
      onRefresh: _loadCommunicationData,
      child: ListView.builder(
        padding: const EdgeInsets.all(8),
        itemCount: _announcements.length,
        itemBuilder: (context, index) {
          final announcement = _announcements[index];
          return _buildAnnouncementCard(announcement);
        },
      ),
    );
  }

  Widget _buildAnnouncementCard(Announcement announcement) {
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 8),
      child: ExpansionTile(
        leading: CircleAvatar(
          backgroundColor: _getAnnouncementColor(announcement.priority),
          child: Icon(
            _getAnnouncementIcon(announcement.priority),
            color: Colors.white,
          ),
        ),
        title: Text(
          announcement.title,
          style: TextStyle(
            fontWeight: announcement.isRead ? FontWeight.normal : FontWeight.bold,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'From: ${announcement.authorName}',
              style: Theme.of(context).textTheme.bodySmall,
            ),
            Text(
              _formatDate(announcement.createdAt),
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (!announcement.isRead)
              Container(
                width: 8,
                height: 8,
                decoration: const BoxDecoration(
                  color: Colors.red,
                  shape: BoxShape.circle,
                ),
              ),
            const SizedBox(width: 8),
            _buildPriorityChip(announcement.priority),
          ],
        ),
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(announcement.content),
                if (announcement.attachments.isNotEmpty) ..[
                  const SizedBox(height: 12),
                  const Text(
                    'Attachments:',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  ...announcement.attachments.map((attachment) => 
                    _buildAttachmentItem(attachment)
                  ),
                ],
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    TextButton.icon(
                      onPressed: () => _markAsRead(announcement),
                      icon: Icon(
                        announcement.isRead ? Icons.mark_email_read : Icons.mark_email_unread,
                      ),
                      label: Text(
                        announcement.isRead ? 'Mark as Unread' : 'Mark as Read',
                      ),
                    ),
                    TextButton.icon(
                      onPressed: () => _shareAnnouncement(announcement),
                      icon: const Icon(Icons.share),
                      label: const Text('Share'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
        onExpansionChanged: (expanded) {
          if (expanded && !announcement.isRead) {
            _markAsRead(announcement);
          }
        },
      ),
    );
  }

  Widget _buildForumsTab() {
    return RefreshIndicator(
      onRefresh: _loadCommunicationData,
      child: ListView.builder(
        padding: const EdgeInsets.all(8),
        itemCount: _forumTopics.length,
        itemBuilder: (context, index) {
          final topic = _forumTopics[index];
          return _buildForumTopicCard(topic);
        },
      ),
    );
  }

  Widget _buildForumTopicCard(ForumTopic topic) {
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 8),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: _getTopicColor(topic.category),
          child: Icon(
            _getTopicIcon(topic.category),
            color: Colors.white,
          ),
        ),
        title: Text(
          topic.title,
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              topic.description,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
            const SizedBox(height: 4),
            Row(
              children: [
                Text(
                  'By ${topic.authorName}',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
                const SizedBox(width: 8),
                Text(
                  '• ${_formatDate(topic.createdAt)}',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
            ),
          ],
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: [
            Text(
              '${topic.replyCount} replies',
              style: Theme.of(context).textTheme.bodySmall,
            ),
            Text(
              '${topic.viewCount} views',
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
        onTap: () => _openForumTopic(topic),
      ),
    );
  }

  Widget _buildGroupsTab() {
    return RefreshIndicator(
      onRefresh: _loadCommunicationData,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Expanded(
                  child: ElevatedButton.icon(
                    onPressed: _createGroup,
                    icon: const Icon(Icons.add),
                    label: const Text('Create Group'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: _joinGroup,
                    icon: const Icon(Icons.group_add),
                    label: const Text('Join Group'),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 8),
              itemCount: _conversations.where((c) => c.isGroup).length,
              itemBuilder: (context, index) {
                final groups = _conversations.where((c) => c.isGroup).toList();
                final group = groups[index];
                return _buildGroupCard(group);
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildGroupCard(Conversation group) {
    return Card(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 8),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: Colors.blue,
          child: const Icon(Icons.group, color: Colors.white),
        ),
        title: Text(
          group.participantName,
          style: const TextStyle(fontWeight: FontWeight.bold),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('${group.participantCount} members'),
            Text(
              group.lastMessage,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
        trailing: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            if (group.unreadCount > 0)
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: Theme.of(context).primaryColor,
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  group.unreadCount.toString(),
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            Text(
              _formatTime(group.lastMessageTime),
              style: Theme.of(context).textTheme.bodySmall,
            ),
          ],
        ),
        onTap: () => _openConversation(group),
      ),
    );
  }

  Widget _buildFloatingActionButton() {
    switch (_tabController.index) {
      case 0: // Messages
        return FloatingActionButton(
          onPressed: _startNewConversation,
          child: const Icon(Icons.message),
        );
      case 2: // Forums
        return FloatingActionButton(
          onPressed: _createForumTopic,
          child: const Icon(Icons.add),
        );
      default:
        return const SizedBox();
    }
  }

  Widget _buildPriorityChip(AnnouncementPriority priority) {
    Color color;
    String text;
    
    switch (priority) {
      case AnnouncementPriority.low:
        color = Colors.green;
        text = 'Low';
        break;
      case AnnouncementPriority.normal:
        color = Colors.blue;
        text = 'Normal';
        break;
      case AnnouncementPriority.high:
        color = Colors.orange;
        text = 'High';
        break;
      case AnnouncementPriority.urgent:
        color = Colors.red;
        text = 'Urgent';
        break;
    }
    
    return Chip(
      label: Text(
        text,
        style: const TextStyle(
          color: Colors.white,
          fontSize: 10,
        ),
      ),
      backgroundColor: color,
      materialTapTargetSize: MaterialTapTargetSize.shrinkWrap,
    );
  }

  Widget _buildAttachmentItem(AnnouncementAttachment attachment) {
    return ListTile(
      dense: true,
      leading: Icon(_getAttachmentIcon(attachment.type)),
      title: Text(attachment.name),
      subtitle: Text(_formatFileSize(attachment.size)),
      trailing: IconButton(
        icon: const Icon(Icons.download),
        onPressed: () => _downloadAttachment(attachment),
      ),
    );
  }

  // Helper methods
  Color _getAnnouncementColor(AnnouncementPriority priority) {
    switch (priority) {
      case AnnouncementPriority.low:
        return Colors.green;
      case AnnouncementPriority.normal:
        return Colors.blue;
      case AnnouncementPriority.high:
        return Colors.orange;
      case AnnouncementPriority.urgent:
        return Colors.red;
    }
  }

  IconData _getAnnouncementIcon(AnnouncementPriority priority) {
    switch (priority) {
      case AnnouncementPriority.low:
        return Icons.info;
      case AnnouncementPriority.normal:
        return Icons.announcement;
      case AnnouncementPriority.high:
        return Icons.priority_high;
      case AnnouncementPriority.urgent:
        return Icons.warning;
    }
  }

  Color _getTopicColor(ForumCategory category) {
    switch (category) {
      case ForumCategory.general:
        return Colors.blue;
      case ForumCategory.courseHelp:
        return Colors.green;
      case ForumCategory.technical:
        return Colors.orange;
      case ForumCategory.announcements:
        return Colors.purple;
    }
  }

  IconData _getTopicIcon(ForumCategory category) {
    switch (category) {
      case ForumCategory.general:
        return Icons.chat;
      case ForumCategory.courseHelp:
        return Icons.help;
      case ForumCategory.technical:
        return Icons.build;
      case ForumCategory.announcements:
        return Icons.announcement;
    }
  }

  IconData _getAttachmentIcon(AttachmentType type) {
    switch (type) {
      case AttachmentType.document:
        return Icons.description;
      case AttachmentType.image:
        return Icons.image;
      case AttachmentType.video:
        return Icons.video_file;
      case AttachmentType.audio:
        return Icons.audio_file;
      case AttachmentType.other:
        return Icons.attach_file;
    }
  }

  String _formatTime(DateTime time) {
    final now = DateTime.now();
    final difference = now.difference(time);
    
    if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m ago';
    } else {
      return 'Just now';
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year}';
  }

  String _formatFileSize(int bytes) {
    if (bytes < 1024) return '${bytes}B';
    if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)}KB';
    return '${(bytes / (1024 * 1024)).toStringAsFixed(1)}MB';
  }

  int _getUnreadConversationsCount() {
    return _conversations.where((c) => c.hasUnreadMessages).length;
  }

  int _getUnreadAnnouncementsCount() {
    return _announcements.where((a) => !a.isRead).length;
  }

  // Action methods
  void _openConversation(Conversation conversation) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => ConversationPage(
          conversation: conversation,
          userId: widget.userId,
        ),
      ),
    );
  }

  void _openForumTopic(ForumTopic topic) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => ForumTopicPage(
          topic: topic,
          userId: widget.userId,
        ),
      ),
    );
  }

  void _startNewConversation() {
    showDialog(
      context: context,
      builder: (context) => const NewConversationDialog(),
    );
  }

  void _createForumTopic() {
    showDialog(
      context: context,
      builder: (context) => const CreateTopicDialog(),
    );
  }

  void _createGroup() {
    showDialog(
      context: context,
      builder: (context) => const CreateGroupDialog(),
    );
  }

  void _joinGroup() {
    showDialog(
      context: context,
      builder: (context) => const JoinGroupDialog(),
    );
  }

  void _showNotifications() {
    showModalBottomSheet(
      context: context,
      builder: (context) => NotificationsBottomSheet(
        unreadMessages: _unreadMessages,
      ),
    );
  }

  void _showSearch() {
    showSearch(
      context: context,
      delegate: CommunicationSearchDelegate(
        conversations: _conversations,
        announcements: _announcements,
        forumTopics: _forumTopics,
      ),
    );
  }

  void _markAsRead(Announcement announcement) {
    setState(() {
      final index = _announcements.indexOf(announcement);
      if (index != -1) {
        _announcements[index] = announcement.copyWith(isRead: true);
      }
    });
    widget.onAnnouncementRead?.call(announcement.id);
  }

  void _shareAnnouncement(Announcement announcement) {
    // Implement sharing logic
    _showSuccessSnackBar('Announcement shared');
  }

  void _downloadAttachment(AnnouncementAttachment attachment) {
    // Implement download logic
    _showSuccessSnackBar('Downloading ${attachment.name}');
  }

  void _showErrorSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.red,
      ),
    );
  }

  void _showSuccessSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Colors.green,
      ),
    );
  }

  // Mock data generation
  List<Conversation> _generateMockConversations() {
    return [
      Conversation(
        id: '1',
        participantId: 'instructor1',
        participantName: 'Dr. Sarah Johnson',
        participantAvatar: null,
        lastMessage: 'Great work on your assignment!',
        lastMessageTime: DateTime.now().subtract(const Duration(hours: 2)),
        hasUnreadMessages: true,
        unreadCount: 2,
        isGroup: false,
        isPinned: true,
        participantCount: 2,
      ),
      Conversation(
        id: '2',
        participantId: 'group1',
        participantName: 'Study Group - Math 101',
        participantAvatar: null,
        lastMessage: 'Anyone available for study session tomorrow?',
        lastMessageTime: DateTime.now().subtract(const Duration(hours: 5)),
        hasUnreadMessages: true,
        unreadCount: 5,
        isGroup: true,
        isPinned: false,
        participantCount: 8,
      ),
      Conversation(
        id: '3',
        participantId: 'student1',
        participantName: 'Alex Chen',
        participantAvatar: null,
        lastMessage: 'Thanks for the help with the project!',
        lastMessageTime: DateTime.now().subtract(const Duration(days: 1)),
        hasUnreadMessages: false,
        unreadCount: 0,
        isGroup: false,
        isPinned: false,
        participantCount: 2,
      ),
    ];
  }

  List<Announcement> _generateMockAnnouncements() {
    return [
      Announcement(
        id: '1',
        title: 'Course Schedule Update',
        content: 'Please note that next week\'s lecture has been moved to Thursday at 2 PM.',
        authorId: 'instructor1',
        authorName: 'Dr. Sarah Johnson',
        priority: AnnouncementPriority.high,
        createdAt: DateTime.now().subtract(const Duration(hours: 3)),
        isRead: false,
        attachments: [],
        courseId: widget.courseId,
      ),
      Announcement(
        id: '2',
        title: 'New Assignment Posted',
        content: 'Assignment 3 has been posted. Due date is next Friday.',
        authorId: 'instructor2',
        authorName: 'Prof. Mike Wilson',
        priority: AnnouncementPriority.normal,
        createdAt: DateTime.now().subtract(const Duration(days: 1)),
        isRead: true,
        attachments: [
          AnnouncementAttachment(
            id: 'att1',
            name: 'Assignment3.pdf',
            type: AttachmentType.document,
            url: 'https://example.com/assignment3.pdf',
            size: 1024000,
          ),
        ],
        courseId: widget.courseId,
      ),
    ];
  }

  List<ForumTopic> _generateMockForumTopics() {
    return [
      ForumTopic(
        id: '1',
        title: 'Help with Chapter 5 exercises',
        description: 'I\'m having trouble understanding the concepts in Chapter 5. Can someone explain?',
        category: ForumCategory.courseHelp,
        authorId: 'student1',
        authorName: 'Alex Chen',
        createdAt: DateTime.now().subtract(const Duration(hours: 4)),
        replyCount: 12,
        viewCount: 45,
        lastReplyAt: DateTime.now().subtract(const Duration(minutes: 30)),
        isPinned: false,
        isLocked: false,
        courseId: widget.courseId,
      ),
      ForumTopic(
        id: '2',
        title: 'Study group formation',
        description: 'Looking to form a study group for the upcoming midterm exam.',
        category: ForumCategory.general,
        authorId: 'student2',
        authorName: 'Sarah Kim',
        createdAt: DateTime.now().subtract(const Duration(days: 2)),
        replyCount: 8,
        viewCount: 23,
        lastReplyAt: DateTime.now().subtract(const Duration(hours: 2)),
        isPinned: false,
        isLocked: false,
        courseId: widget.courseId,
      ),
    ];
  }

  List<Message> _generateMockUnreadMessages() {
    return [
      Message(
        id: '1',
        conversationId: '1',
        senderId: 'instructor1',
        senderName: 'Dr. Sarah Johnson',
        content: 'Great work on your assignment!',
        timestamp: DateTime.now().subtract(const Duration(hours: 2)),
        isRead: false,
        messageType: MessageType.text,
      ),
      Message(
        id: '2',
        conversationId: '1',
        senderId: 'instructor1',
        senderName: 'Dr. Sarah Johnson',
        content: 'Let me know if you have any questions.',
        timestamp: DateTime.now().subtract(const Duration(hours: 1)),
        isRead: false,
        messageType: MessageType.text,
      ),
    ];
  }
}

// Additional dialog and page widgets would be implemented here
class ConversationPage extends StatelessWidget {
  final Conversation conversation;
  final String userId;

  const ConversationPage({
    Key? key,
    required this.conversation,
    required this.userId,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(conversation.participantName),
      ),
      body: const Center(
        child: Text('Conversation details would be implemented here'),
      ),
    );
  }
}

class ForumTopicPage extends StatelessWidget {
  final ForumTopic topic;
  final String userId;

  const ForumTopicPage({
    Key? key,
    required this.topic,
    required this.userId,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(topic.title),
      ),
      body: const Center(
        child: Text('Forum topic details would be implemented here'),
      ),
    );
  }
}

// Placeholder dialog widgets
class NewConversationDialog extends StatelessWidget {
  const NewConversationDialog({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('New Conversation'),
      content: const Text('New conversation dialog would be implemented here'),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Cancel'),
        ),
      ],
    );
  }
}

class CreateTopicDialog extends StatelessWidget {
  const CreateTopicDialog({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Create Topic'),
      content: const Text('Create topic dialog would be implemented here'),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Cancel'),
        ),
      ],
    );
  }
}

class CreateGroupDialog extends StatelessWidget {
  const CreateGroupDialog({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Create Group'),
      content: const Text('Create group dialog would be implemented here'),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Cancel'),
        ),
      ],
    );
  }
}

class JoinGroupDialog extends StatelessWidget {
  const JoinGroupDialog({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Join Group'),
      content: const Text('Join group dialog would be implemented here'),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Cancel'),
        ),
      ],
    );
  }
}

class NotificationsBottomSheet extends StatelessWidget {
  final List<Message> unreadMessages;

  const NotificationsBottomSheet({
    Key? key,
    required this.unreadMessages,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Text(
            'Notifications',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          ...unreadMessages.map((message) => ListTile(
            title: Text(message.senderName),
            subtitle: Text(message.content),
            trailing: Text(_formatTime(message.timestamp)),
          )),
        ],
      ),
    );
  }

  String _formatTime(DateTime time) {
    final now = DateTime.now();
    final difference = now.difference(time);
    
    if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m ago';
    } else {
      return 'Just now';
    }
  }
}

class CommunicationSearchDelegate extends SearchDelegate {
  final List<Conversation> conversations;
  final List<Announcement> announcements;
  final List<ForumTopic> forumTopics;

  CommunicationSearchDelegate({
    required this.conversations,
    required this.announcements,
    required this.forumTopics,
  });

  @override
  List<Widget> buildActions(BuildContext context) {
    return [
      IconButton(
        icon: const Icon(Icons.clear),
        onPressed: () => query = '',
      ),
    ];
  }

  @override
  Widget buildLeading(BuildContext context) {
    return IconButton(
      icon: const Icon(Icons.arrow_back),
      onPressed: () => close(context, null),
    );
  }

  @override
  Widget buildResults(BuildContext context) {
    return _buildSearchResults();
  }

  @override
  Widget buildSuggestions(BuildContext context) {
    return _buildSearchResults();
  }

  Widget _buildSearchResults() {
    if (query.isEmpty) {
      return const Center(
        child: Text('Enter search terms'),
      );
    }

    final results = <Widget>[];
    
    // Search conversations
    final matchingConversations = conversations
        .where((c) => c.participantName.toLowerCase().contains(query.toLowerCase()))
        .toList();
    
    if (matchingConversations.isNotEmpty) {
      results.add(const ListTile(
        title: Text('Conversations', style: TextStyle(fontWeight: FontWeight.bold)),
      ));
      results.addAll(matchingConversations.map((c) => ListTile(
        leading: const Icon(Icons.chat),
        title: Text(c.participantName),
        subtitle: Text(c.lastMessage),
      )));
    }
    
    // Search announcements
    final matchingAnnouncements = announcements
        .where((a) => a.title.toLowerCase().contains(query.toLowerCase()) ||
                     a.content.toLowerCase().contains(query.toLowerCase()))
        .toList();
    
    if (matchingAnnouncements.isNotEmpty) {
      results.add(const ListTile(
        title: Text('Announcements', style: TextStyle(fontWeight: FontWeight.bold)),
      ));
      results.addAll(matchingAnnouncements.map((a) => ListTile(
        leading: const Icon(Icons.announcement),
        title: Text(a.title),
        subtitle: Text(a.content),
      )));
    }
    
    // Search forum topics
    final matchingTopics = forumTopics
        .where((t) => t.title.toLowerCase().contains(query.toLowerCase()) ||
                     t.description.toLowerCase().contains(query.toLowerCase()))
        .toList();
    
    if (matchingTopics.isNotEmpty) {
      results.add(const ListTile(
        title: Text('Forum Topics', style: TextStyle(fontWeight: FontWeight.bold)),
      ));
      results.addAll(matchingTopics.map((t) => ListTile(
        leading: const Icon(Icons.forum),
        title: Text(t.title),
        subtitle: Text(t.description),
      )));
    }
    
    if (results.isEmpty) {
      return const Center(
        child: Text('No results found'),
      );
    }
    
    return ListView(children: results);
  }
}
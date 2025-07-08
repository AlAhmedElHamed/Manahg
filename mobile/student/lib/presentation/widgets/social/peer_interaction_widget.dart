import 'dart:async';
import 'package:flutter/material.dart';
import '../../../data/models/peer_interaction_model.dart';

class PeerInteractionWidget extends StatefulWidget {
  final String courseId;
  final Function(StudyGroup)? onGroupJoined;
  final Function(StudyGroup)? onGroupCreated;
  final Function(StudySession)? onSessionJoined;
  final bool allowGroupCreation;

  const PeerInteractionWidget({
    Key? key,
    required this.courseId,
    this.onGroupJoined,
    this.onGroupCreated,
    this.onSessionJoined,
    this.allowGroupCreation = true,
  }) : super(key: key);

  @override
  State<PeerInteractionWidget> createState() => _PeerInteractionWidgetState();
}

class _PeerInteractionWidgetState extends State<PeerInteractionWidget>
    with TickerProviderStateMixin {
  late TabController _tabController;
  final ScrollController _scrollController = ScrollController();
  
  List<StudyGroup> _studyGroups = [];
  List<StudySession> _studySessions = [];
  List<PeerConnection> _peerConnections = [];
  bool _isLoading = true;
  bool _isLoadingMore = false;
  String _selectedFilter = 'All';
  
  final List<String> _filterOptions = [
    'All',
    'My Groups',
    'Available',
    'Active Sessions',
    'Upcoming',
  ];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadData();
    _setupScrollListener();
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
        _loadMoreData();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Study Groups'),
        backgroundColor: Colors.green.shade600,
        foregroundColor: Colors.white,
        elevation: 0,
        bottom: TabBar(
          controller: _tabController,
          labelColor: Colors.white,
          unselectedLabelColor: Colors.white70,
          indicatorColor: Colors.white,
          tabs: const [
            Tab(text: 'Groups'),
            Tab(text: 'Sessions'),
            Tab(text: 'Connections'),
          ],
        ),
      ),
      body: Column(
        children: [
          _buildFilterBar(),
          Expanded(
            child: TabBarView(
              controller: _tabController,
              children: [
                _buildStudyGroupsList(),
                _buildStudySessionsList(),
                _buildPeerConnectionsList(),
              ],
            ),
          ),
        ],
      ),
      floatingActionButton: _buildFloatingActionButton(),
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
            onPressed: _refreshData,
            icon: const Icon(Icons.refresh),
            style: IconButton.styleFrom(
              backgroundColor: Colors.green.shade50,
              foregroundColor: Colors.green.shade600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStudyGroupsList() {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    final filteredGroups = _getFilteredGroups();

    if (filteredGroups.isEmpty) {
      return _buildEmptyState(
        icon: Icons.group_outlined,
        title: 'No study groups found',
        subtitle: 'Create or join a study group to collaborate with peers',
        actionText: 'Create Group',
        onAction: widget.allowGroupCreation ? _showCreateGroupDialog : null,
      );
    }

    return RefreshIndicator(
      onRefresh: _refreshData,
      child: ListView.builder(
        controller: _scrollController,
        padding: const EdgeInsets.all(16),
        itemCount: filteredGroups.length + (_isLoadingMore ? 1 : 0),
        itemBuilder: (context, index) {
          if (index == filteredGroups.length) {
            return const Center(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: CircularProgressIndicator(),
              ),
            );
          }
          
          return _buildStudyGroupCard(filteredGroups[index]);
        },
      ),
    );
  }

  Widget _buildStudySessionsList() {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    final filteredSessions = _getFilteredSessions();

    if (filteredSessions.isEmpty) {
      return _buildEmptyState(
        icon: Icons.schedule_outlined,
        title: 'No study sessions found',
        subtitle: 'Join or create study sessions to learn together',
        actionText: 'Create Session',
        onAction: _showCreateSessionDialog,
      );
    }

    return RefreshIndicator(
      onRefresh: _refreshData,
      child: ListView.builder(
        controller: _scrollController,
        padding: const EdgeInsets.all(16),
        itemCount: filteredSessions.length + (_isLoadingMore ? 1 : 0),
        itemBuilder: (context, index) {
          if (index == filteredSessions.length) {
            return const Center(
              child: Padding(
                padding: EdgeInsets.all(16),
                child: CircularProgressIndicator(),
              ),
            );
          }
          
          return _buildStudySessionCard(filteredSessions[index]);
        },
      ),
    );
  }

  Widget _buildPeerConnectionsList() {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_peerConnections.isEmpty) {
      return _buildEmptyState(
        icon: Icons.people_outline,
        title: 'No peer connections',
        subtitle: 'Connect with classmates to enhance your learning experience',
        actionText: 'Find Peers',
        onAction: _showFindPeersDialog,
      );
    }

    return RefreshIndicator(
      onRefresh: _refreshData,
      child: ListView.builder(
        controller: _scrollController,
        padding: const EdgeInsets.all(16),
        itemCount: _peerConnections.length,
        itemBuilder: (context, index) {
          return _buildPeerConnectionCard(_peerConnections[index]);
        },
      ),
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
              icon: const Icon(Icons.add),
              label: Text(actionText),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.green.shade600,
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

  Widget _buildStudyGroupCard(StudyGroup group) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 2,
      child: InkWell(
        onTap: () => _openGroupDetails(group),
        borderRadius: BorderRadius.circular(8),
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
                      color: Colors.green.shade100,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Icon(
                      Icons.group,
                      color: Colors.green.shade600,
                      size: 24,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          group.name,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          group.description,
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
                  _buildGroupStatusBadge(group.status),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  _buildInfoChip(
                    Icons.people,
                    '${group.memberCount}/${group.maxMembers}',
                    Colors.blue,
                  ),
                  const SizedBox(width: 8),
                  _buildInfoChip(
                    Icons.schedule,
                    _formatTimeSlot(group.preferredTimeSlot),
                    Colors.orange,
                  ),
                  const SizedBox(width: 8),
                  _buildInfoChip(
                    Icons.location_on,
                    group.meetingType.name,
                    Colors.purple,
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      'Created by ${group.creatorName}',
                      style: TextStyle(
                        fontSize: 12,
                        color: Colors.grey.shade500,
                      ),
                    ),
                  ),
                  if (group.isJoined)
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.green.shade100,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'Joined',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                          color: Colors.green.shade700,
                        ),
                      ),
                    )
                  else
                    ElevatedButton(
                      onPressed: () => _joinGroup(group),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.green.shade600,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 8,
                        ),
                      ),
                      child: const Text('Join'),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStudySessionCard(StudySession session) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 2,
      child: InkWell(
        onTap: () => _openSessionDetails(session),
        borderRadius: BorderRadius.circular(8),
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
                      color: Colors.blue.shade100,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Icon(
                      Icons.schedule,
                      color: Colors.blue.shade600,
                      size: 24,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          session.title,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          session.description,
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
                  _buildSessionStatusBadge(session.status),
                ],
              ),
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.grey.shade50,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  children: [
                    Icon(
                      Icons.access_time,
                      size: 16,
                      color: Colors.grey.shade600,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      _formatDateTime(session.scheduledAt),
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w500,
                        color: Colors.grey.shade700,
                      ),
                    ),
                    const Spacer(),
                    Icon(
                      Icons.timer,
                      size: 16,
                      color: Colors.grey.shade600,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      '${session.duration} min',
                      style: TextStyle(
                        fontSize: 14,
                        color: Colors.grey.shade600,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  _buildInfoChip(
                    Icons.people,
                    '${session.participantCount}/${session.maxParticipants}',
                    Colors.blue,
                  ),
                  const SizedBox(width: 8),
                  _buildInfoChip(
                    Icons.subject,
                    session.subject,
                    Colors.green,
                  ),
                  const Spacer(),
                  if (session.isJoined)
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.blue.shade100,
                        borderRadius: BorderRadius.circular(4),
                      ),
                      child: Text(
                        'Joined',
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                          color: Colors.blue.shade700,
                        ),
                      ),
                    )
                  else if (session.status == SessionStatus.upcoming)
                    ElevatedButton(
                      onPressed: () => _joinSession(session),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.blue.shade600,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 8,
                        ),
                      ),
                      child: const Text('Join'),
                    ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPeerConnectionCard(PeerConnection connection) {
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      elevation: 2,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            CircleAvatar(
              radius: 24,
              backgroundColor: Colors.blue.shade100,
              child: Text(
                connection.peerName[0].toUpperCase(),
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
                  Text(
                    connection.peerName,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  Text(
                    connection.commonCourses.join(', '),
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.grey.shade600,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      _buildInfoChip(
                        Icons.star,
                        '${connection.studyScore}',
                        Colors.orange,
                      ),
                      const SizedBox(width: 8),
                      _buildInfoChip(
                        Icons.schedule,
                        connection.preferredStudyTime,
                        Colors.purple,
                      ),
                    ],
                  ),
                ],
              ),
            ),
            Column(
              children: [
                IconButton(
                  onPressed: () => _sendMessage(connection),
                  icon: const Icon(Icons.message),
                  style: IconButton.styleFrom(
                    backgroundColor: Colors.blue.shade50,
                    foregroundColor: Colors.blue.shade600,
                  ),
                ),
                const SizedBox(height: 8),
                IconButton(
                  onPressed: () => _inviteToStudy(connection),
                  icon: const Icon(Icons.group_add),
                  style: IconButton.styleFrom(
                    backgroundColor: Colors.green.shade50,
                    foregroundColor: Colors.green.shade600,
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildGroupStatusBadge(GroupStatus status) {
    Color color;
    String text;
    
    switch (status) {
      case GroupStatus.active:
        color = Colors.green;
        text = 'Active';
        break;
      case GroupStatus.full:
        color = Colors.orange;
        text = 'Full';
        break;
      case GroupStatus.inactive:
        color = Colors.grey;
        text = 'Inactive';
        break;
    }
    
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(4),
      ),
      child: Text(
        text,
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: color,
        ),
      ),
    );
  }

  Widget _buildSessionStatusBadge(SessionStatus status) {
    Color color;
    String text;
    
    switch (status) {
      case SessionStatus.upcoming:
        color = Colors.blue;
        text = 'Upcoming';
        break;
      case SessionStatus.active:
        color = Colors.green;
        text = 'Active';
        break;
      case SessionStatus.completed:
        color = Colors.grey;
        text = 'Completed';
        break;
      case SessionStatus.cancelled:
        color = Colors.red;
        text = 'Cancelled';
        break;
    }
    
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(4),
      ),
      child: Text(
        text,
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          color: color,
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
      case 0: // Groups tab
        return widget.allowGroupCreation
            ? FloatingActionButton.extended(
                onPressed: _showCreateGroupDialog,
                backgroundColor: Colors.green.shade600,
                icon: const Icon(Icons.add, color: Colors.white),
                label: const Text(
                  'Create Group',
                  style: TextStyle(color: Colors.white),
                ),
              )
            : null;
      case 1: // Sessions tab
        return FloatingActionButton.extended(
            onPressed: _showCreateSessionDialog,
            backgroundColor: Colors.blue.shade600,
            icon: const Icon(Icons.add, color: Colors.white),
            label: const Text(
              'Create Session',
              style: TextStyle(color: Colors.white),
            ),
          );
      case 2: // Connections tab
        return FloatingActionButton.extended(
            onPressed: _showFindPeersDialog,
            backgroundColor: Colors.purple.shade600,
            icon: const Icon(Icons.search, color: Colors.white),
            label: const Text(
              'Find Peers',
              style: TextStyle(color: Colors.white),
            ),
          );
      default:
        return null;
    }
  }

  // Data operations
  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
    });
    
    try {
      await Future.delayed(const Duration(seconds: 1));
      
      final groups = _generateMockStudyGroups();
      final sessions = _generateMockStudySessions();
      final connections = _generateMockPeerConnections();
      
      setState(() {
        _studyGroups = groups;
        _studySessions = sessions;
        _peerConnections = connections;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      _showError('Failed to load data: $e');
    }
  }

  Future<void> _loadMoreData() async {
    if (_isLoadingMore) return;
    
    setState(() {
      _isLoadingMore = true;
    });
    
    try {
      await Future.delayed(const Duration(seconds: 1));
      
      // Simulate loading more data
      setState(() {
        _isLoadingMore = false;
      });
    } catch (e) {
      setState(() {
        _isLoadingMore = false;
      });
    }
  }

  Future<void> _refreshData() async {
    await _loadData();
  }

  void _applyFilter() {
    setState(() {
      // Filter logic will be applied in getter methods
    });
  }

  List<StudyGroup> _getFilteredGroups() {
    switch (_selectedFilter) {
      case 'My Groups':
        return _studyGroups.where((group) => group.isJoined).toList();
      case 'Available':
        return _studyGroups.where((group) => 
          !group.isJoined && group.status == GroupStatus.active).toList();
      default:
        return _studyGroups;
    }
  }

  List<StudySession> _getFilteredSessions() {
    switch (_selectedFilter) {
      case 'Active Sessions':
        return _studySessions.where((session) => 
          session.status == SessionStatus.active).toList();
      case 'Upcoming':
        return _studySessions.where((session) => 
          session.status == SessionStatus.upcoming).toList();
      default:
        return _studySessions;
    }
  }

  // Action methods
  void _showCreateGroupDialog() {
    showDialog(
      context: context,
      builder: (context) => CreateStudyGroupDialog(
        courseId: widget.courseId,
        onGroupCreated: (group) {
          setState(() {
            _studyGroups.insert(0, group);
          });
          widget.onGroupCreated?.call(group);
        },
      ),
    );
  }

  void _showCreateSessionDialog() {
    showDialog(
      context: context,
      builder: (context) => CreateStudySessionDialog(
        courseId: widget.courseId,
        onSessionCreated: (session) {
          setState(() {
            _studySessions.insert(0, session);
          });
        },
      ),
    );
  }

  void _showFindPeersDialog() {
    showDialog(
      context: context,
      builder: (context) => FindPeersDialog(
        courseId: widget.courseId,
        onPeerConnected: (connection) {
          setState(() {
            _peerConnections.insert(0, connection);
          });
        },
      ),
    );
  }

  void _joinGroup(StudyGroup group) async {
    try {
      // Simulate API call
      await Future.delayed(const Duration(seconds: 1));
      
      setState(() {
        final index = _studyGroups.indexWhere((g) => g.id == group.id);
        if (index != -1) {
          _studyGroups[index] = _studyGroups[index].copyWith(
            isJoined: true,
            memberCount: _studyGroups[index].memberCount + 1,
          );
        }
      });
      
      widget.onGroupJoined?.call(group);
      _showSuccess('Successfully joined ${group.name}');
    } catch (e) {
      _showError('Failed to join group: $e');
    }
  }

  void _joinSession(StudySession session) async {
    try {
      // Simulate API call
      await Future.delayed(const Duration(seconds: 1));
      
      setState(() {
        final index = _studySessions.indexWhere((s) => s.id == session.id);
        if (index != -1) {
          _studySessions[index] = _studySessions[index].copyWith(
            isJoined: true,
            participantCount: _studySessions[index].participantCount + 1,
          );
        }
      });
      
      widget.onSessionJoined?.call(session);
      _showSuccess('Successfully joined ${session.title}');
    } catch (e) {
      _showError('Failed to join session: $e');
    }
  }

  void _openGroupDetails(StudyGroup group) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => StudyGroupDetailsPage(group: group),
      ),
    );
  }

  void _openSessionDetails(StudySession session) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => StudySessionDetailsPage(session: session),
      ),
    );
  }

  void _sendMessage(PeerConnection connection) {
    _showInfo('Opening chat with ${connection.peerName}');
  }

  void _inviteToStudy(PeerConnection connection) {
    _showInfo('Inviting ${connection.peerName} to study');
  }

  // Helper methods
  String _formatTimeSlot(String timeSlot) {
    return timeSlot;
  }

  String _formatDateTime(DateTime dateTime) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final sessionDate = DateTime(dateTime.year, dateTime.month, dateTime.day);
    
    String dateStr;
    if (sessionDate == today) {
      dateStr = 'Today';
    } else if (sessionDate == today.add(const Duration(days: 1))) {
      dateStr = 'Tomorrow';
    } else {
      dateStr = '${dateTime.day}/${dateTime.month}';
    }
    
    final timeStr = '${dateTime.hour.toString().padLeft(2, '0')}:${dateTime.minute.toString().padLeft(2, '0')}';
    return '$dateStr at $timeStr';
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
  List<StudyGroup> _generateMockStudyGroups() {
    return List.generate(8, (index) {
      return StudyGroup(
        id: 'group_${index + 1}',
        courseId: widget.courseId,
        name: 'Study Group ${index + 1}',
        description: 'A collaborative study group for Chapter ${index + 1} topics and assignments.',
        creatorId: index % 3 == 0 ? 'current_user_id' : 'user_${index + 1}',
        creatorName: index % 3 == 0 ? 'You' : 'Student ${index + 1}',
        memberCount: (index * 2) % 8 + 2,
        maxMembers: 10,
        status: index % 4 == 3 ? GroupStatus.full : GroupStatus.active,
        meetingType: index % 2 == 0 ? MeetingType.online : MeetingType.inPerson,
        preferredTimeSlot: ['Morning', 'Afternoon', 'Evening'][index % 3],
        createdAt: DateTime.now().subtract(Duration(days: index + 1)),
        isJoined: index % 4 == 0,
        subjects: ['Mathematics', 'Physics', 'Chemistry', 'Biology'][index % 4],
        tags: ['study', 'group', 'collaboration'],
      );
    });
  }

  List<StudySession> _generateMockStudySessions() {
    return List.generate(6, (index) {
      final now = DateTime.now();
      return StudySession(
        id: 'session_${index + 1}',
        groupId: 'group_${(index % 3) + 1}',
        title: 'Study Session ${index + 1}',
        description: 'Focused study session on Chapter ${index + 1} topics.',
        organizerId: index % 2 == 0 ? 'current_user_id' : 'user_${index + 1}',
        organizerName: index % 2 == 0 ? 'You' : 'Student ${index + 1}',
        scheduledAt: now.add(Duration(hours: (index + 1) * 6)),
        duration: [60, 90, 120][index % 3],
        participantCount: (index * 2) % 6 + 1,
        maxParticipants: 8,
        status: index < 2 ? SessionStatus.upcoming : 
               index < 4 ? SessionStatus.active : SessionStatus.completed,
        meetingType: index % 2 == 0 ? MeetingType.online : MeetingType.inPerson,
        subject: ['Mathematics', 'Physics', 'Chemistry'][index % 3],
        isJoined: index % 3 == 0,
        meetingLink: index % 2 == 0 ? 'https://meet.example.com/session_${index + 1}' : null,
        location: index % 2 == 1 ? 'Library Room ${index + 1}' : null,
      );
    });
  }

  List<PeerConnection> _generateMockPeerConnections() {
    return List.generate(5, (index) {
      return PeerConnection(
        id: 'connection_${index + 1}',
        peerId: 'peer_${index + 1}',
        peerName: 'Student ${index + 1}',
        commonCourses: ['Mathematics 101', 'Physics 201'],
        studyScore: (index * 20) % 100 + 50,
        preferredStudyTime: ['Morning', 'Afternoon', 'Evening'][index % 3],
        connectionDate: DateTime.now().subtract(Duration(days: index + 1)),
        isOnline: index % 2 == 0,
        mutualConnections: (index * 3) % 10,
      );
    });
  }
}

// Placeholder classes for dialog widgets
class CreateStudyGroupDialog extends StatelessWidget {
  final String courseId;
  final Function(StudyGroup) onGroupCreated;

  const CreateStudyGroupDialog({
    Key? key,
    required this.courseId,
    required this.onGroupCreated,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Create Study Group'),
      content: const Text('Study group creation dialog would be implemented here.'),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: () {
            // Mock group creation
            final group = StudyGroup(
              id: 'new_group_${DateTime.now().millisecondsSinceEpoch}',
              courseId: courseId,
              name: 'New Study Group',
              description: 'A new study group for collaboration',
              creatorId: 'current_user_id',
              creatorName: 'You',
              memberCount: 1,
              maxMembers: 10,
              status: GroupStatus.active,
              meetingType: MeetingType.online,
              preferredTimeSlot: 'Evening',
              createdAt: DateTime.now(),
              isJoined: true,
              subjects: 'General',
              tags: ['study', 'new'],
            );
            onGroupCreated(group);
            Navigator.pop(context);
          },
          child: const Text('Create'),
        ),
      ],
    );
  }
}

class CreateStudySessionDialog extends StatelessWidget {
  final String courseId;
  final Function(StudySession) onSessionCreated;

  const CreateStudySessionDialog({
    Key? key,
    required this.courseId,
    required this.onSessionCreated,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Create Study Session'),
      content: const Text('Study session creation dialog would be implemented here.'),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: () {
            // Mock session creation
            final session = StudySession(
              id: 'new_session_${DateTime.now().millisecondsSinceEpoch}',
              groupId: 'group_1',
              title: 'New Study Session',
              description: 'A new study session',
              organizerId: 'current_user_id',
              organizerName: 'You',
              scheduledAt: DateTime.now().add(const Duration(hours: 2)),
              duration: 90,
              participantCount: 1,
              maxParticipants: 8,
              status: SessionStatus.upcoming,
              meetingType: MeetingType.online,
              subject: 'General',
              isJoined: true,
              meetingLink: 'https://meet.example.com/new_session',
            );
            onSessionCreated(session);
            Navigator.pop(context);
          },
          child: const Text('Create'),
        ),
      ],
    );
  }
}

class FindPeersDialog extends StatelessWidget {
  final String courseId;
  final Function(PeerConnection) onPeerConnected;

  const FindPeersDialog({
    Key? key,
    required this.courseId,
    required this.onPeerConnected,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Find Peers'),
      content: const Text('Peer finding dialog would be implemented here.'),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: () {
            // Mock peer connection
            final connection = PeerConnection(
              id: 'new_connection_${DateTime.now().millisecondsSinceEpoch}',
              peerId: 'new_peer',
              peerName: 'New Peer',
              commonCourses: ['Current Course'],
              studyScore: 85,
              preferredStudyTime: 'Evening',
              connectionDate: DateTime.now(),
              isOnline: true,
              mutualConnections: 0,
            );
            onPeerConnected(connection);
            Navigator.pop(context);
          },
          child: const Text('Connect'),
        ),
      ],
    );
  }
}

// Placeholder classes for detail pages
class StudyGroupDetailsPage extends StatelessWidget {
  final StudyGroup group;

  const StudyGroupDetailsPage({Key? key, required this.group}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(group.name),
      ),
      body: const Center(
        child: Text('Study Group Details Page'),
      ),
    );
  }
}

class StudySessionDetailsPage extends StatelessWidget {
  final StudySession session;

  const StudySessionDetailsPage({Key? key, required this.session}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(session.title),
      ),
      body: const Center(
        child: Text('Study Session Details Page'),
      ),
    );
  }
}
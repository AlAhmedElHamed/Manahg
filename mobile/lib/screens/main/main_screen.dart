import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../dashboard/dashboard_screen.dart';
import '../courses/course_list_screen.dart';
import '../progress/progress_screen.dart';
import '../profile/profile_screen.dart';
import '../../widgets/communication/communication_widget.dart';

class MainScreen extends StatefulWidget {
  const MainScreen({Key? key}) : super(key: key);

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen>
    with TickerProviderStateMixin {
  int _currentIndex = 0;
  late PageController _pageController;
  late AnimationController _fabAnimationController;
  late Animation<double> _fabScaleAnimation;
  
  bool _showNotificationBadge = true;
  int _unreadMessages = 3;
  int _pendingAssignments = 2;

  final List<MainTab> _tabs = [
    MainTab(
      title: 'Home',
      icon: Icons.home_outlined,
      activeIcon: Icons.home,
      color: Colors.blue,
    ),
    MainTab(
      title: 'Courses',
      icon: Icons.school_outlined,
      activeIcon: Icons.school,
      color: Colors.purple,
    ),
    MainTab(
      title: 'Progress',
      icon: Icons.trending_up_outlined,
      activeIcon: Icons.trending_up,
      color: Colors.green,
    ),
    MainTab(
      title: 'Messages',
      icon: Icons.chat_bubble_outline,
      activeIcon: Icons.chat_bubble,
      color: Colors.orange,
    ),
    MainTab(
      title: 'Profile',
      icon: Icons.person_outline,
      activeIcon: Icons.person,
      color: Colors.indigo,
    ),
  ];

  @override
  void initState() {
    super.initState();
    _pageController = PageController();
    
    _fabAnimationController = AnimationController(
      duration: Duration(milliseconds: 300),
      vsync: this,
    );
    
    _fabScaleAnimation = Tween<double>(
      begin: 0.0,
      end: 1.0,
    ).animate(CurvedAnimation(
      parent: _fabAnimationController,
      curve: Curves.elasticOut,
    ));
    
    _fabAnimationController.forward();
  }

  @override
  void dispose() {
    _pageController.dispose();
    _fabAnimationController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: PageView(
        controller: _pageController,
        onPageChanged: _onPageChanged,
        children: [
          DashboardScreen(),
          CourseListScreen(),
          ProgressScreen(),
          CommunicationWidget(),
          ProfileScreen(),
        ],
      ),
      bottomNavigationBar: _buildBottomNavigationBar(),
      floatingActionButton: _buildFloatingActionButton(),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerDocked,
    );
  }

  Widget _buildBottomNavigationBar() {
    return Container(
      decoration: BoxDecoration(
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.1),
            blurRadius: 10,
            offset: Offset(0, -2),
          ),
        ],
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        child: BottomAppBar(
          height: 80,
          color: Colors.white,
          shape: CircularNotchedRectangle(),
          notchMargin: 8,
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildNavItem(0),
              _buildNavItem(1),
              SizedBox(width: 40), // Space for FAB
              _buildNavItem(2),
              _buildNavItem(3),
              _buildNavItem(4),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem(int index) {
    final tab = _tabs[index];
    final isActive = _currentIndex == index;
    
    return GestureDetector(
      onTap: () => _onTabTapped(index),
      child: Container(
        padding: EdgeInsets.symmetric(vertical: 8, horizontal: 12),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Stack(
              children: [
                AnimatedContainer(
                  duration: Duration(milliseconds: 200),
                  padding: EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: isActive ? tab.color.withOpacity(0.1) : Colors.transparent,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(
                    isActive ? tab.activeIcon : tab.icon,
                    color: isActive ? tab.color : Colors.grey[600],
                    size: 24,
                  ),
                ),
                // Notification badge
                if (_shouldShowBadge(index))
                  Positioned(
                    right: 4,
                    top: 4,
                    child: Container(
                      width: 8,
                      height: 8,
                      decoration: BoxDecoration(
                        color: Colors.red,
                        shape: BoxShape.circle,
                      ),
                    ),
                  ),
              ],
            ),
            SizedBox(height: 4),
            AnimatedDefaultTextStyle(
              duration: Duration(milliseconds: 200),
              style: TextStyle(
                fontSize: 12,
                fontWeight: isActive ? FontWeight.w600 : FontWeight.w500,
                color: isActive ? tab.color : Colors.grey[600],
              ),
              child: Text(tab.title),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFloatingActionButton() {
    return ScaleTransition(
      scale: _fabScaleAnimation,
      child: FloatingActionButton(
        onPressed: _showQuickActions,
        backgroundColor: Colors.blue[600],
        elevation: 8,
        child: Icon(
          Icons.add,
          color: Colors.white,
          size: 28,
        ),
      ),
    );
  }

  bool _shouldShowBadge(int index) {
    if (!_showNotificationBadge) return false;
    
    switch (index) {
      case 1: // Courses - pending assignments
        return _pendingAssignments > 0;
      case 3: // Messages - unread messages
        return _unreadMessages > 0;
      default:
        return false;
    }
  }

  void _onTabTapped(int index) {
    if (_currentIndex != index) {
      setState(() {
        _currentIndex = index;
      });
      
      _pageController.animateToPage(
        index,
        duration: Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
      
      // Add haptic feedback
      HapticFeedback.lightImpact();
      
      // Reset FAB animation
      _fabAnimationController.reset();
      _fabAnimationController.forward();
    }
  }

  void _onPageChanged(int index) {
    setState(() {
      _currentIndex = index;
    });
  }

  void _showQuickActions() {
    HapticFeedback.mediumImpact();
    
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (context) => _buildQuickActionsSheet(),
    );
  }

  Widget _buildQuickActionsSheet() {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          // Handle
          Container(
            width: 40,
            height: 4,
            margin: EdgeInsets.symmetric(vertical: 12),
            decoration: BoxDecoration(
              color: Colors.grey[300],
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          
          // Title
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 20),
            child: Row(
              children: [
                Icon(
                  Icons.flash_on,
                  color: Colors.blue[600],
                  size: 24,
                ),
                SizedBox(width: 8),
                Text(
                  'Quick Actions',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.grey[800],
                  ),
                ),
              ],
            ),
          ),
          
          SizedBox(height: 20),
          
          // Actions grid
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 20),
            child: GridView.count(
              shrinkWrap: true,
              crossAxisCount: 3,
              crossAxisSpacing: 16,
              mainAxisSpacing: 16,
              childAspectRatio: 1,
              children: [
                _buildQuickActionItem(
                  'Join Course',
                  Icons.add_circle_outline,
                  Colors.blue,
                  () => _handleQuickAction('join_course'),
                ),
                _buildQuickActionItem(
                  'Start Quiz',
                  Icons.quiz_outlined,
                  Colors.purple,
                  () => _handleQuickAction('start_quiz'),
                ),
                _buildQuickActionItem(
                  'New Note',
                  Icons.note_add_outlined,
                  Colors.green,
                  () => _handleQuickAction('new_note'),
                ),
                _buildQuickActionItem(
                  'Study Group',
                  Icons.group_add_outlined,
                  Colors.orange,
                  () => _handleQuickAction('study_group'),
                ),
                _buildQuickActionItem(
                  'Schedule',
                  Icons.schedule_outlined,
                  Colors.indigo,
                  () => _handleQuickAction('schedule'),
                ),
                _buildQuickActionItem(
                  'Help',
                  Icons.help_outline,
                  Colors.grey,
                  () => _handleQuickAction('help'),
                ),
              ],
            ),
          ),
          
          SizedBox(height: 20),
          
          // Recent actions
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Recent Actions',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: Colors.grey[700],
                  ),
                ),
                SizedBox(height: 12),
                _buildRecentActionItem(
                  'Continue "Flutter Development"',
                  Icons.play_circle_outline,
                  Colors.blue,
                ),
                _buildRecentActionItem(
                  'Review Quiz Results',
                  Icons.assessment_outlined,
                  Colors.green,
                ),
                _buildRecentActionItem(
                  'Join Study Session',
                  Icons.video_call_outlined,
                  Colors.purple,
                ),
              ],
            ),
          ),
          
          SizedBox(height: 30),
        ],
      ),
    );
  }

  Widget _buildQuickActionItem(
    String title,
    IconData icon,
    Color color,
    VoidCallback onTap,
  ) {
    return GestureDetector(
      onTap: () {
        Navigator.pop(context);
        onTap();
      },
      child: Container(
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: color.withOpacity(0.2),
            width: 1,
          ),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(
              icon,
              color: color,
              size: 32,
            ),
            SizedBox(height: 8),
            Text(
              title,
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: color,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRecentActionItem(
    String title,
    IconData icon,
    Color color,
  ) {
    return Container(
      margin: EdgeInsets.only(bottom: 8),
      child: ListTile(
        contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 4),
        leading: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            color: color.withOpacity(0.1),
            borderRadius: BorderRadius.circular(10),
          ),
          child: Icon(
            icon,
            color: color,
            size: 20,
          ),
        ),
        title: Text(
          title,
          style: TextStyle(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            color: Colors.grey[800],
          ),
        ),
        trailing: Icon(
          Icons.arrow_forward_ios,
          size: 16,
          color: Colors.grey[400],
        ),
        onTap: () {
          Navigator.pop(context);
          _handleRecentAction(title);
        },
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        tileColor: Colors.grey[50],
      ),
    );
  }

  void _handleQuickAction(String action) {
    String message = '';
    
    switch (action) {
      case 'join_course':
        message = 'Opening course enrollment...';
        break;
      case 'start_quiz':
        message = 'Starting new quiz...';
        break;
      case 'new_note':
        message = 'Creating new note...';
        break;
      case 'study_group':
        message = 'Finding study groups...';
        break;
      case 'schedule':
        message = 'Opening schedule...';
        break;
      case 'help':
        message = 'Opening help center...';
        break;
    }
    
    _showActionMessage(message);
  }

  void _handleRecentAction(String action) {
    _showActionMessage('Opening: $action');
  }

  void _showActionMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            Icon(Icons.info_outline, color: Colors.white, size: 20),
            SizedBox(width: 8),
            Expanded(child: Text(message)),
          ],
        ),
        backgroundColor: Colors.blue[600],
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
        ),
        margin: EdgeInsets.all(16),
        duration: Duration(seconds: 2),
      ),
    );
  }
}

class MainTab {
  final String title;
  final IconData icon;
  final IconData activeIcon;
  final Color color;

  MainTab({
    required this.title,
    required this.icon,
    required this.activeIcon,
    required this.color,
  });
}
/**
 * Mock Data Integration
 * 
 * This file provides mock data generation functions for development and testing.
 * In a production environment, these would be replaced with actual API calls.
 */

// Generate random mock teachers
export const generateMockTeachers = (count = 10) => {
  const departments = [
    'Web Development', 
    'Digital Marketing', 
    'Graphic Design', 
    'Business', 
    'Photography',
    'Data Science',
    'Mobile Development',
    'UI/UX Design',
    'Project Management',
    'Language Learning'
  ];
  
  const statuses = ['active', 'pending', 'inactive'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: getRandomName(),
    email: getRandomEmail(),
    avatar: `https://picsum.photos/seed/teacher${i + 1}/100`,
    department: departments[Math.floor(Math.random() * departments.length)],
    courses: Math.floor(Math.random() * 8) + 1,
    students: Math.floor(Math.random() * 150) + 10,
    rating: (Math.random() * 2 + 3).toFixed(1),
    status: statuses[Math.floor(Math.random() * statuses.length)],
    joinDate: getRandomDate(new Date(2020, 0, 1), new Date()),
    bio: getRandomBio(),
    phone: getRandomPhone(),
    skills: getRandomSkills(),
    experience: getRandomExperience(),
    recentActivity: getRandomActivity(),
    studentsList: getRandomStudents(Math.floor(Math.random() * 10) + 5),
    satisfaction: Math.floor(Math.random() * 20) + 80,
    completionRate: Math.floor(Math.random() * 30) + 70,
    averageProgress: Math.floor(Math.random() * 40) + 60,
    responseRate: Math.floor(Math.random() * 10) + 90,
    responseTime: Math.floor(Math.random() * 12) + 1
  }));
};

// Get a specific teacher by ID
export const getMockTeacherById = (id) => {
  const teachers = generateMockTeachers(25);
  return teachers.find(teacher => teacher.id === id) || null;
};

// Generate random mock courses for a specific teacher
export const getMockCoursesByTeacherId = (teacherId) => {
  const courseCount = Math.floor(Math.random() * 5) + 1;
  const statuses = ['active', 'draft', 'archived'];
  
  return Array.from({ length: courseCount }, (_, i) => ({
    id: i + 1,
    title: getRandomCourseTitle(),
    description: getRandomCourseDescription(),
    thumbnail: `https://picsum.photos/seed/course${teacherId}-${i + 1}/300/200`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    studentsCount: Math.floor(Math.random() * 100) + 5,
    rating: (Math.random() * 2 + 3).toFixed(1),
    teacherId: teacherId,
    createdAt: getRandomDate(new Date(2020, 0, 1), new Date()),
    updatedAt: getRandomDate(new Date(2022, 0, 1), new Date()),
    price: Math.floor(Math.random() * 10000) / 100 + 9.99,
    duration: Math.floor(Math.random() * 40) + 5,
    lessons: Math.floor(Math.random() * 20) + 5,
    level: ['Beginner', 'Intermediate', 'Advanced'][Math.floor(Math.random() * 3)]
  }));
};

// Generate random mock students
export const generateMockStudents = (count = 10) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: getRandomName(),
    email: getRandomEmail(),
    avatar: `https://picsum.photos/seed/student${i + 1}/100`,
    enrollmentDate: getRandomDate(new Date(2020, 0, 1), new Date()),
    progress: Math.floor(Math.random() * 100),
    courseName: getRandomCourseTitle()
  }));
};

// Get a specific student by ID
export const getMockStudentById = (id) => {
  const students = generateMockStudents(25);
  return students.find(student => student.id === id) || null;
};

// Helper functions
function getRandomName() {
  const firstNames = [
    'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 
    'William', 'Elizabeth', 'David', 'Susan', 'Richard', 'Jessica', 'Joseph', 'Sarah', 
    'Thomas', 'Karen', 'Charles', 'Nancy', 'Daniel', 'Lisa', 'Matthew', 'Betty',
    'Anthony', 'Dorothy', 'Mark', 'Sandra', 'Donald', 'Ashley', 'Steven', 'Kimberly',
    'Andrew', 'Donna', 'Paul', 'Emily', 'Joshua', 'Michelle', 'Kenneth', 'Amanda'
  ];
  
  const lastNames = [
    'Smith', 'Johnson', 'Williams', 'Jones', 'Brown', 'Davis', 'Miller', 'Wilson', 
    'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin',
    'Thompson', 'Garcia', 'Martinez', 'Robinson', 'Clark', 'Rodriguez', 'Lewis', 'Lee',
    'Walker', 'Hall', 'Allen', 'Young', 'Hernandez', 'King', 'Wright', 'Lopez',
    'Hill', 'Scott', 'Green', 'Adams', 'Baker', 'Gonzalez', 'Nelson', 'Carter'
  ];
  
  return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
}

function getRandomEmail() {
  const domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'example.com', 'coursefunnels.com'];
  const name = getRandomName().toLowerCase().replace(' ', '.') + Math.floor(Math.random() * 100);
  return `${name}@${domains[Math.floor(Math.random() * domains.length)]}`;
}

function getRandomDate(start, end) {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function getRandomBio() {
  const bios = [
    "Experienced educator with a passion for helping students achieve their goals. Specializes in creating engaging and interactive learning experiences.",
    "Award-winning instructor with over 10 years of industry experience. Focuses on practical, real-world applications of theoretical concepts.",
    "Former industry professional turned educator. Brings real-world experience and cutting-edge knowledge to the classroom.",
    "Dedicated teacher with a student-centered approach. Believes in personalized learning and adapting to different learning styles.",
    "Innovative educator who combines traditional teaching methods with modern technology to create an effective learning environment.",
    "Passionate about empowering students through education. Specializes in creating inclusive and accessible learning materials.",
    "Results-driven instructor with a track record of student success. Focuses on practical skills that translate directly to career advancement."
  ];
  
  return bios[Math.floor(Math.random() * bios.length)];
}

function getRandomPhone() {
  return `+1 (${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`;
}

function getRandomSkills() {
  const allSkills = [
    'JavaScript', 'React', 'Node.js', 'HTML/CSS', 'Python', 'PHP', 'Java', 'C#',
    'SEO', 'Content Marketing', 'Social Media', 'Email Marketing', 'PPC', 'Analytics',
    'Photoshop', 'Illustrator', 'InDesign', 'UI Design', 'UX Design', 'Typography',
    'Business Strategy', 'Project Management', 'Leadership', 'Public Speaking',
    'Photography', 'Video Editing', 'Lighting', 'Composition', 'Retouching',
    'Data Analysis', 'Machine Learning', 'SQL', 'R', 'Tableau', 'Big Data',
    'iOS Development', 'Android Development', 'Flutter', 'React Native',
    'Agile', 'Scrum', 'Kanban', 'JIRA', 'Trello',
    'English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese'
  ];
  
  const skillCount = Math.floor(Math.random() * 8) + 3;
  const skills = new Set();
  
  while (skills.size < skillCount) {
    skills.add(allSkills[Math.floor(Math.random() * allSkills.length)]);
  }
  
  return Array.from(skills);
}

function getRandomExperience() {
  const positions = [
    'Senior Instructor', 'Lead Educator', 'Department Head', 'Curriculum Developer',
    'Course Director', 'Adjunct Professor', 'Teaching Assistant', 'Education Consultant'
  ];
  
  const institutions = [
    'University of Technology', 'Digital Arts Institute', 'Online Learning Center',
    'Creative Academy', 'Business School International', 'Tech Education Hub',
    'Global Learning Initiative', 'Professional Development Institute'
  ];
  
  const experienceCount = Math.floor(Math.random() * 3) + 1;
  
  return Array.from({ length: experienceCount }, (_, i) => ({
    position: positions[Math.floor(Math.random() * positions.length)],
    institution: institutions[Math.floor(Math.random() * institutions.length)],
    period: `${2010 + i} - ${2015 + i}`,
    description: "Responsible for curriculum development, student mentoring, and course delivery. Consistently received high student satisfaction ratings."
  }));
}

function getRandomActivity() {
  const activities = [
    { description: "Created a new course", time: "2 days ago" },
    { description: "Updated course materials", time: "1 week ago" },
    { description: "Responded to student questions", time: "3 days ago" },
    { description: "Graded assignments", time: "5 days ago" },
    { description: "Hosted a live Q&A session", time: "1 day ago" },
    { description: "Added new lessons to course", time: "4 days ago" },
    { description: "Provided feedback on student projects", time: "2 weeks ago" }
  ];
  
  const activityCount = Math.floor(Math.random() * 4) + 2;
  const randomActivities = [];
  
  for (let i = 0; i < activityCount; i++) {
    randomActivities.push(activities[Math.floor(Math.random() * activities.length)]);
  }
  
  return randomActivities;
}

function getRandomStudents(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: getRandomName(),
    email: getRandomEmail(),
    avatar: `https://picsum.photos/seed/student${i + 1}/100`,
    courseName: getRandomCourseTitle(),
    enrollmentDate: getRandomDate(new Date(2020, 0, 1), new Date()),
    progress: Math.floor(Math.random() * 100)
  }));
}

function getRandomCourseTitle() {
  const prefixes = [
    'Complete', 'Advanced', 'Beginner', 'Intermediate', 'Professional', 
    'Comprehensive', 'Ultimate', 'Practical', 'Essential', 'Modern'
  ];
  
  const subjects = [
    'Web Development', 'JavaScript', 'React', 'Node.js', 'Python',
    'Digital Marketing', 'SEO', 'Content Creation', 'Social Media',
    'Graphic Design', 'UI/UX', 'Photoshop', 'Illustrator',
    'Business Strategy', 'Project Management', 'Leadership',
    'Photography', 'Video Editing', 'Composition',
    'Data Science', 'Machine Learning', 'SQL', 'Big Data',
    'Mobile Development', 'iOS', 'Android', 'Flutter',
    'Language Learning', 'English', 'Spanish', 'French'
  ];
  
  return `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${subjects[Math.floor(Math.random() * subjects.length)]}`;
}

function getRandomCourseDescription() {
  const descriptions = [
    "Learn the fundamentals and advanced concepts in this comprehensive course. Perfect for beginners and intermediate learners looking to expand their skills.",
    "Master practical skills with hands-on projects and real-world examples. This course combines theory with practice for optimal learning outcomes.",
    "A step-by-step guide to becoming proficient in this subject. Includes quizzes, assignments, and a final project to test your knowledge.",
    "Designed for busy professionals, this course offers concise lessons and flexible learning options. Learn at your own pace and apply skills immediately.",
    "From basics to advanced techniques, this course covers everything you need to know. Includes downloadable resources and lifetime access to updates."
  ];
  
  return descriptions[Math.floor(Math.random() * descriptions.length)];
}

// Generate random mock courses
export const generateMockCourses = (count = 10) => {
  const statuses = ['active', 'draft', 'archived'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    title: getRandomCourseTitle(),
    description: getRandomCourseDescription(),
    thumbnail: `https://picsum.photos/seed/course${i + 1}/300/200`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    studentsCount: Math.floor(Math.random() * 100) + 5,
    rating: (Math.random() * 2 + 3).toFixed(1),
    teacherId: Math.floor(Math.random() * 10) + 1,
    createdAt: getRandomDate(new Date(2020, 0, 1), new Date()),
    updatedAt: getRandomDate(new Date(2022, 0, 1), new Date()),
    price: Math.floor(Math.random() * 10000) / 100 + 9.99,
    duration: Math.floor(Math.random() * 40) + 5,
    lessons: Math.floor(Math.random() * 20) + 5,
    level: ['Beginner', 'Intermediate', 'Advanced'][Math.floor(Math.random() * 3)]
  }));
};

// Get a specific course by ID
export const getMockCourseById = (id) => {
  const courses = generateMockCourses(25);
  return courses.find(course => course.id === id) || null;
};

// Generate random mock funnels
export const generateMockFunnels = (count = 10) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Funnel ${i + 1}`,
    description: `Description for Funnel ${i + 1}`,
    createdAt: getRandomDate(new Date(2020, 0, 1), new Date()),
    updatedAt: getRandomDate(new Date(2022, 0, 1), new Date()),
    status: ['active', 'draft', 'archived'][Math.floor(Math.random() * 3)],
    conversions: Math.floor(Math.random() * 1000),
    revenue: Math.floor(Math.random() * 10000)
  }));
};

// Get a specific funnel by ID
export const getMockFunnelById = (id) => {
  const funnels = generateMockFunnels(25);
  return funnels.find(funnel => funnel.id === id) || null;
};

/**
 * Enrollment Controller
 * Handles student enrollment operations for courses
 */

const Course = require('../models/course.model');
const User = require('../models/user.model');
const School = require('../models/school.model');
const Enrollment = require('../models/enrollment.model');
const { errorHandler } = require('../utils/errorHandler');
const schoolEventService = require('../services/schoolEvent.service');

/**
 * Enroll a student in a course
 * @route POST /api/courses/:courseId/enroll
 * @access Private (Admin, School Admin, Teacher)
 */
exports.enrollStudent = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { studentId } = req.body;
    
    // Validate course exists
    const course = await Course.findById(courseId).populate('instructor');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Validate student exists
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Check if student is already enrolled
    const existingEnrollment = await Enrollment.findOne({
      course: courseId,
      student: studentId
    });
    
    if (existingEnrollment) {
      return res.status(400).json({ message: 'Student is already enrolled in this course' });
    }
    
    // Create enrollment
    const enrollment = new Enrollment({
      course: courseId,
      student: studentId,
      enrolledBy: req.user._id,
      status: 'active'
    });
    
    await enrollment.save();
    
    // Update course enrollment count
    await Course.findByIdAndUpdate(
      courseId,
      { $inc: { enrollmentCount: 1 } }
    );
    
    // If this is a school course, trigger webhook event
    if (course.school) {
      const school = await School.findById(course.school);
      if (school) {
        await schoolEventService.studentEnrolled(school, student, course);
      }
    }
    
    return res.status(201).json({
      message: 'Student enrolled successfully',
      enrollment: {
        _id: enrollment._id,
        course: {
          _id: course._id,
          title: course.title
        },
        student: {
          _id: student._id,
          name: `${student.firstName} ${student.lastName}`,
          email: student.email
        },
        enrolledAt: enrollment.createdAt
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Unenroll a student from a course
 * @route DELETE /api/courses/:courseId/enroll/:studentId
 * @access Private (Admin, School Admin, Teacher)
 */
exports.unenrollStudent = async (req, res) => {
  try {
    const { courseId, studentId } = req.params;
    
    // Validate course exists
    const course = await Course.findById(courseId).populate('instructor');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Validate student exists
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Check if student is enrolled
    const enrollment = await Enrollment.findOne({
      course: courseId,
      student: studentId
    });
    
    if (!enrollment) {
      return res.status(404).json({ message: 'Student is not enrolled in this course' });
    }
    
    // Delete enrollment
    await enrollment.remove();
    
    // Update course enrollment count
    await Course.findByIdAndUpdate(
      courseId,
      { $inc: { enrollmentCount: -1 } }
    );
    
    // If this is a school course, trigger webhook event
    if (course.school) {
      const school = await School.findById(course.school);
      if (school) {
        await schoolEventService.studentUnenrolled(school, student, course);
      }
    }
    
    return res.status(200).json({
      message: 'Student unenrolled successfully'
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Mark a course as completed for a student
 * @route PUT /api/courses/:courseId/complete/:studentId
 * @access Private (Admin, School Admin, Teacher)
 */
exports.markCourseCompleted = async (req, res) => {
  try {
    const { courseId, studentId } = req.params;
    const { grade, score, certificateId } = req.body;
    
    // Validate course exists
    const course = await Course.findById(courseId).populate('instructor');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Validate student exists
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Check if student is enrolled
    const enrollment = await Enrollment.findOne({
      course: courseId,
      student: studentId
    });
    
    if (!enrollment) {
      return res.status(404).json({ message: 'Student is not enrolled in this course' });
    }
    
    // Update enrollment
    enrollment.status = 'completed';
    enrollment.completedAt = new Date();
    enrollment.grade = grade;
    enrollment.score = score;
    enrollment.certificateId = certificateId;
    
    await enrollment.save();
    
    // If this is a school course, trigger webhook event
    if (course.school) {
      const school = await School.findById(course.school);
      if (school) {
        const completion = {
          grade,
          score,
          certificateId
        };
        await schoolEventService.studentCourseCompleted(school, student, course, completion);
      }
    }
    
    return res.status(200).json({
      message: 'Course marked as completed for student',
      enrollment: {
        _id: enrollment._id,
        course: {
          _id: course._id,
          title: course.title
        },
        student: {
          _id: student._id,
          name: `${student.firstName} ${student.lastName}`,
          email: student.email
        },
        completedAt: enrollment.completedAt,
        grade,
        score,
        certificateId
      }
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Bulk enroll students in a course
 * @route POST /api/courses/:courseId/bulk-enroll
 * @access Private (Admin, School Admin)
 */
exports.bulkEnrollStudents = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { studentIds } = req.body;
    
    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      return res.status(400).json({ message: 'Student IDs must be a non-empty array' });
    }
    
    // Validate course exists
    const course = await Course.findById(courseId).populate('instructor');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Validate students exist
    const students = await User.find({ _id: { $in: studentIds } });
    if (students.length !== studentIds.length) {
      return res.status(400).json({ message: 'One or more students not found' });
    }
    
    // Check which students are already enrolled
    const existingEnrollments = await Enrollment.find({
      course: courseId,
      student: { $in: studentIds }
    });
    
    const alreadyEnrolledIds = existingEnrollments.map(e => e.student.toString());
    const newStudentIds = studentIds.filter(id => !alreadyEnrolledIds.includes(id.toString()));
    
    if (newStudentIds.length === 0) {
      return res.status(400).json({ message: 'All students are already enrolled in this course' });
    }
    
    // Create enrollments for new students
    const enrollments = newStudentIds.map(studentId => ({
      course: courseId,
      student: studentId,
      enrolledBy: req.user._id,
      status: 'active'
    }));
    
    await Enrollment.insertMany(enrollments);
    
    // Update course enrollment count
    await Course.findByIdAndUpdate(
      courseId,
      { $inc: { enrollmentCount: newStudentIds.length } }
    );
    
    // If this is a school course, trigger webhook event
    if (course.school) {
      const school = await School.findById(course.school);
      if (school) {
        const newStudents = students.filter(s => newStudentIds.includes(s._id.toString()));
        await schoolEventService.studentBulkEnrolled(school, course, newStudents, req.user);
      }
    }
    
    return res.status(201).json({
      message: `Successfully enrolled ${newStudentIds.length} students`,
      enrolledCount: newStudentIds.length,
      alreadyEnrolledCount: alreadyEnrolledIds.length
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Update student progress in a course
 * @route PUT /api/courses/:courseId/progress/:studentId
 * @access Private (Admin, School Admin, Teacher)
 */
exports.updateStudentProgress = async (req, res) => {
  try {
    const { courseId, studentId } = req.params;
    const { percentComplete, lessonsCompleted, totalLessons } = req.body;
    
    // Validate course exists
    const course = await Course.findById(courseId).populate('instructor');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Validate student exists
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Check if student is enrolled
    const enrollment = await Enrollment.findOne({
      course: courseId,
      student: studentId
    });
    
    if (!enrollment) {
      return res.status(404).json({ message: 'Student is not enrolled in this course' });
    }
    
    // Update enrollment progress
    enrollment.progress = {
      percentComplete: percentComplete || 0,
      lessonsCompleted: lessonsCompleted || 0,
      totalLessons: totalLessons || 0,
      lastActivity: new Date()
    };
    
    await enrollment.save();
    
    // If this is a school course, trigger webhook event
    if (course.school) {
      const school = await School.findById(course.school);
      if (school) {
        await schoolEventService.studentProgressUpdated(school, student, course, enrollment.progress);
      }
    }
    
    return res.status(200).json({
      message: 'Student progress updated successfully',
      progress: enrollment.progress
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

/**
 * Update student grade for an assessment
 * @route PUT /api/courses/:courseId/assessment/:assessmentId/grade/:studentId
 * @access Private (Admin, School Admin, Teacher)
 */
exports.updateStudentGrade = async (req, res) => {
  try {
    const { courseId, assessmentId, studentId } = req.params;
    const { score, maxScore, letterGrade, passingGrade } = req.body;
    
    // Validate course exists
    const course = await Course.findById(courseId).populate('instructor');
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Validate student exists
    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Check if student is enrolled
    const enrollment = await Enrollment.findOne({
      course: courseId,
      student: studentId
    });
    
    if (!enrollment) {
      return res.status(404).json({ message: 'Student is not enrolled in this course' });
    }
    
    // Validate assessment exists
    const assessment = await Assessment.findOne({
      _id: assessmentId,
      course: courseId
    });
    
    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found for this course' });
    }
    
    // Calculate percentage and passing status
    const percentage = (score / maxScore) * 100;
    const passed = percentage >= (passingGrade || 60);
    
    // Update or create grade
    if (!enrollment.grades) {
      enrollment.grades = [];
    }
    
    const existingGradeIndex = enrollment.grades.findIndex(
      g => g.assessment.toString() === assessmentId
    );
    
    const grade = {
      assessment: assessmentId,
      score,
      maxScore,
      percentage,
      letterGrade,
      passingGrade: passingGrade || 60,
      passed,
      gradedBy: req.user._id,
      gradedAt: new Date()
    };
    
    if (existingGradeIndex >= 0) {
      enrollment.grades[existingGradeIndex] = grade;
    } else {
      enrollment.grades.push(grade);
    }
    
    await enrollment.save();
    
    // If this is a school course, trigger webhook event
    if (course.school) {
      const school = await School.findById(course.school);
      if (school) {
        await schoolEventService.studentGradeUpdated(school, student, course, assessment, grade);
      }
    }
    
    return res.status(200).json({
      message: 'Student grade updated successfully',
      grade
    });
  } catch (error) {
    return errorHandler(error, res);
  }
};

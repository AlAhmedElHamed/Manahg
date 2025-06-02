/**
 * School Event Service
 * Handles school-specific event processing and triggers webhooks
 */

const webhookService = require('./webhook.service');

/**
 * Trigger a school created event
 * @param {Object} school - The school that was created
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const schoolCreated = async (school) => {
  const payload = {
    id: school._id,
    name: school.name,
    createdAt: school.createdAt,
    subscription: school.subscription,
    owner: school.owner
  };
  
  return webhookService.processEvent('school.created', payload);
};

/**
 * Trigger a school updated event
 * @param {Object} school - The updated school
 * @param {Object} changes - The changes that were made
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const schoolUpdated = async (school, changes) => {
  const payload = {
    id: school._id,
    name: school.name,
    updatedAt: new Date(),
    changes: changes
  };
  
  return webhookService.processEvent('school.updated', payload);
};

/**
 * Trigger a school subscription changed event
 * @param {Object} school - The school
 * @param {Object} oldSubscription - The old subscription
 * @param {Object} newSubscription - The new subscription
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const schoolSubscriptionChanged = async (school, oldSubscription, newSubscription) => {
  const payload = {
    id: school._id,
    name: school.name,
    oldSubscription: {
      plan: oldSubscription.plan,
      status: oldSubscription.status,
      expiresAt: oldSubscription.expiresAt
    },
    newSubscription: {
      plan: newSubscription.plan,
      status: newSubscription.status,
      expiresAt: newSubscription.expiresAt
    },
    changedAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_changed', payload);
};

/**
 * Trigger a teacher added to school event
 * @param {Object} school - The school
 * @param {Object} teacher - The teacher that was added
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const teacherAdded = async (school, teacher) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    teacherId: teacher._id,
    teacherName: `${teacher.firstName} ${teacher.lastName}`,
    teacherEmail: teacher.email,
    addedAt: new Date()
  };
  
  return webhookService.processEvent('school.teacher_added', payload);
};

/**
 * Trigger a teacher removed from school event
 * @param {Object} school - The school
 * @param {Object} teacher - The teacher that was removed
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const teacherRemoved = async (school, teacher) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    teacherId: teacher._id,
    teacherName: `${teacher.firstName} ${teacher.lastName}`,
    teacherEmail: teacher.email,
    removedAt: new Date()
  };
  
  return webhookService.processEvent('school.teacher_removed', payload);
};

/**
 * Trigger a student added to school event
 * @param {Object} school - The school
 * @param {Object} student - The student that was added
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const studentAdded = async (school, student) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    studentId: student._id,
    studentName: `${student.firstName} ${student.lastName}`,
    studentEmail: student.email,
    addedAt: new Date()
  };
  
  return webhookService.processEvent('school.student_added', payload);
};

/**
 * Trigger a student removed from school event
 * @param {Object} school - The school
 * @param {Object} student - The student that was removed
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const studentRemoved = async (school, student) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    studentId: student._id,
    studentName: `${student.firstName} ${student.lastName}`,
    studentEmail: student.email,
    removedAt: new Date()
  };
  
  return webhookService.processEvent('school.student_removed', payload);
};

/**
 * Trigger a course approved in school event
 * @param {Object} school - The school
 * @param {Object} course - The course that was approved
 * @param {Object} approver - The user who approved the course
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const courseApproved = async (school, course, approver) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    courseId: course._id,
    courseName: course.title,
    courseInstructor: course.instructor,
    approverId: approver._id,
    approverName: `${approver.firstName} ${approver.lastName}`,
    approvedAt: new Date()
  };
  
  return webhookService.processEvent('school.course_approved', payload);
};

/**
 * Trigger a course rejected in school event
 * @param {Object} school - The school
 * @param {Object} course - The course that was rejected
 * @param {Object} rejector - The user who rejected the course
 * @param {String} reason - The reason for rejection
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const courseRejected = async (school, course, rejector, reason) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    courseId: course._id,
    courseName: course.title,
    courseInstructor: course.instructor,
    rejectorId: rejector._id,
    rejectorName: `${rejector.firstName} ${rejector.lastName}`,
    reason: reason,
    rejectedAt: new Date()
  };
  
  return webhookService.processEvent('school.course_rejected', payload);
};

/**
 * Trigger a school billing updated event
 * @param {Object} school - The school
 * @param {Object} billingInfo - The updated billing information
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const billingUpdated = async (school, billingInfo) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    billingInfo: {
      method: billingInfo.method,
      lastFour: billingInfo.lastFour,
      expiryMonth: billingInfo.expiryMonth,
      expiryYear: billingInfo.expiryYear,
      billingAddress: billingInfo.billingAddress
    },
    updatedAt: new Date()
  };
  
  return webhookService.processEvent('school.billing_updated', payload);
};

/**
 * Trigger a school quota exceeded event
 * @param {Object} school - The school
 * @param {String} quotaType - The type of quota that was exceeded (storage, teachers, students)
 * @param {Number} currentUsage - The current usage
 * @param {Number} limit - The quota limit
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const quotaExceeded = async (school, quotaType, currentUsage, limit) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    quotaType: quotaType,
    currentUsage: currentUsage,
    limit: limit,
    exceededAt: new Date()
  };
  
  return webhookService.processEvent('school.quota_exceeded', payload);
};

/**
 * Trigger a school report generated event
 * @param {Object} school - The school
 * @param {Object} report - The generated report
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const reportGenerated = async (school, report) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    reportId: report._id,
    reportType: report.type,
    reportPeriod: report.period,
    generatedAt: new Date(),
    reportUrl: report.url
  };
  
  return webhookService.processEvent('school.report_generated', payload);
};

/**
 * Trigger a teacher role changed event
 * @param {Object} school - The school
 * @param {Object} teacher - The teacher whose role changed
 * @param {String} oldRole - The previous role
 * @param {String} newRole - The new role
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const teacherRoleChanged = async (school, teacher, oldRole, newRole) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    teacherId: teacher._id,
    teacherName: `${teacher.firstName} ${teacher.lastName}`,
    teacherEmail: teacher.email,
    oldRole: oldRole,
    newRole: newRole,
    changedAt: new Date()
  };
  
  return webhookService.processEvent('school.teacher_role_changed', payload);
};

/**
 * Trigger a teacher permissions updated event
 * @param {Object} school - The school
 * @param {Object} teacher - The teacher whose permissions were updated
 * @param {Array} oldPermissions - The previous permissions
 * @param {Array} newPermissions - The new permissions
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const teacherPermissionsUpdated = async (school, teacher, oldPermissions, newPermissions) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    teacherId: teacher._id,
    teacherName: `${teacher.firstName} ${teacher.lastName}`,
    teacherEmail: teacher.email,
    oldPermissions: oldPermissions,
    newPermissions: newPermissions,
    addedPermissions: newPermissions.filter(p => !oldPermissions.includes(p)),
    removedPermissions: oldPermissions.filter(p => !newPermissions.includes(p)),
    updatedAt: new Date()
  };
  
  return webhookService.processEvent('school.teacher_permissions_updated', payload);
};

/**
 * Trigger a teacher invited event
 * @param {Object} school - The school
 * @param {Object} invitation - The invitation details
 * @param {Object} inviter - The user who sent the invitation
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const teacherInvited = async (school, invitation, inviter) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    invitationId: invitation._id,
    email: invitation.email,
    role: invitation.role,
    inviterId: inviter._id,
    inviterName: `${inviter.firstName} ${inviter.lastName}`,
    invitedAt: new Date(),
    expiresAt: invitation.expiresAt
  };
  
  return webhookService.processEvent('school.teacher_invited', payload);
};

/**
 * Trigger a teacher invitation accepted event
 * @param {Object} school - The school
 * @param {Object} invitation - The invitation details
 * @param {Object} teacher - The teacher who accepted the invitation
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const teacherInvitationAccepted = async (school, invitation, teacher) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    invitationId: invitation._id,
    teacherId: teacher._id,
    teacherName: `${teacher.firstName} ${teacher.lastName}`,
    teacherEmail: teacher.email,
    role: invitation.role,
    acceptedAt: new Date()
  };
  
  return webhookService.processEvent('school.teacher_invitation_accepted', payload);
};

/**
 * Trigger a teacher invitation declined event
 * @param {Object} school - The school
 * @param {Object} invitation - The invitation details
 * @param {String} email - The email of the person who declined
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const teacherInvitationDeclined = async (school, invitation, email) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    invitationId: invitation._id,
    email: email,
    role: invitation.role,
    declinedAt: new Date()
  };
  
  return webhookService.processEvent('school.teacher_invitation_declined', payload);
};

/**
 * Trigger a teacher performance updated event
 * @param {Object} school - The school
 * @param {Object} teacher - The teacher whose performance was updated
 * @param {Object} metrics - The performance metrics
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const teacherPerformanceUpdated = async (school, teacher, metrics) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    teacherId: teacher._id,
    teacherName: `${teacher.firstName} ${teacher.lastName}`,
    teacherEmail: teacher.email,
    metrics: metrics,
    updatedAt: new Date()
  };
  
  return webhookService.processEvent('school.teacher_performance_updated', payload);
};

/**
 * Trigger a student enrolled event
 * @param {Object} school - The school
 * @param {Object} student - The student who enrolled
 * @param {Object} course - The course the student enrolled in
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const studentEnrolled = async (school, student, course) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    studentId: student._id,
    studentName: `${student.firstName} ${student.lastName}`,
    studentEmail: student.email,
    courseId: course._id,
    courseName: course.title,
    instructorId: course.instructor,
    enrolledAt: new Date()
  };
  
  return webhookService.processEvent('school.student_enrolled', payload);
};

/**
 * Trigger a student unenrolled event
 * @param {Object} school - The school
 * @param {Object} student - The student who unenrolled
 * @param {Object} course - The course the student unenrolled from
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const studentUnenrolled = async (school, student, course) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    studentId: student._id,
    studentName: `${student.firstName} ${student.lastName}`,
    studentEmail: student.email,
    courseId: course._id,
    courseName: course.title,
    instructorId: course.instructor,
    unenrolledAt: new Date()
  };
  
  return webhookService.processEvent('school.student_unenrolled', payload);
};

/**
 * Trigger a student course completed event
 * @param {Object} school - The school
 * @param {Object} student - The student who completed the course
 * @param {Object} course - The course the student completed
 * @param {Object} completion - The completion details
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const studentCourseCompleted = async (school, student, course, completion) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    studentId: student._id,
    studentName: `${student.firstName} ${student.lastName}`,
    studentEmail: student.email,
    courseId: course._id,
    courseName: course.title,
    instructorId: course.instructor,
    completedAt: new Date(),
    grade: completion.grade,
    score: completion.score,
    certificateId: completion.certificateId
  };
  
  return webhookService.processEvent('school.student_course_completed', payload);
};

/**
 * Trigger a student bulk enrolled event
 * @param {Object} school - The school
 * @param {Object} course - The course students were enrolled in
 * @param {Array} students - Array of students who were enrolled
 * @param {Object} enrolledBy - The user who performed the bulk enrollment
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const studentBulkEnrolled = async (school, course, students, enrolledBy) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    courseId: course._id,
    courseName: course.title,
    instructorId: course.instructor,
    enrolledBy: {
      id: enrolledBy._id,
      name: `${enrolledBy.firstName} ${enrolledBy.lastName}`,
      email: enrolledBy.email
    },
    studentCount: students.length,
    students: students.map(student => ({
      id: student._id,
      name: `${student.firstName} ${student.lastName}`,
      email: student.email
    })),
    enrolledAt: new Date()
  };
  
  return webhookService.processEvent('school.student_bulk_enrolled', payload);
};

/**
 * Trigger a student progress updated event
 * @param {Object} school - The school
 * @param {Object} student - The student whose progress was updated
 * @param {Object} course - The course the progress is for
 * @param {Object} progress - The progress details
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const studentProgressUpdated = async (school, student, course, progress) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    studentId: student._id,
    studentName: `${student.firstName} ${student.lastName}`,
    studentEmail: student.email,
    courseId: course._id,
    courseName: course.title,
    progress: {
      percentComplete: progress.percentComplete,
      lessonsCompleted: progress.lessonsCompleted,
      totalLessons: progress.totalLessons,
      lastActivity: progress.lastActivity
    },
    updatedAt: new Date()
  };
  
  return webhookService.processEvent('school.student_progress_updated', payload);
};

/**
 * Trigger a student grade updated event
 * @param {Object} school - The school
 * @param {Object} student - The student whose grade was updated
 * @param {Object} course - The course the grade is for
 * @param {Object} assessment - The assessment details
 * @param {Object} grade - The grade details
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const studentGradeUpdated = async (school, student, course, assessment, grade) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    studentId: student._id,
    studentName: `${student.firstName} ${student.lastName}`,
    studentEmail: student.email,
    courseId: course._id,
    courseName: course.title,
    assessmentId: assessment._id,
    assessmentTitle: assessment.title,
    assessmentType: assessment.type,
    grade: {
      score: grade.score,
      maxScore: grade.maxScore,
      percentage: grade.percentage,
      letterGrade: grade.letterGrade,
      passingGrade: grade.passingGrade,
      passed: grade.passed
    },
    gradedBy: grade.gradedBy,
    updatedAt: new Date()
  };
  
  return webhookService.processEvent('school.student_grade_updated', payload);
};

/**
 * Trigger a school subscription created event
 * @param {Object} school - The school
 * @param {Object} subscription - The subscription that was created
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const subscriptionCreated = async (school, subscription) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    subscriptionId: subscription._id,
    tier: subscription.tier,
    status: subscription.status,
    startDate: subscription.startDate,
    endDate: subscription.endDate,
    billingCycle: subscription.billingCycle,
    price: subscription.price,
    createdAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_created', payload);
};

/**
 * Trigger a school subscription renewed event
 * @param {Object} school - The school
 * @param {Object} subscription - The subscription that was renewed
 * @param {Date} oldEndDate - The previous end date
 * @param {Date} newEndDate - The new end date
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const subscriptionRenewed = async (school, subscription, oldEndDate, newEndDate) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    subscriptionId: subscription._id,
    tier: subscription.tier,
    status: subscription.status,
    oldEndDate: oldEndDate,
    newEndDate: newEndDate,
    billingCycle: subscription.billingCycle,
    price: subscription.price,
    renewedAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_renewed', payload);
};

/**
 * Trigger a school subscription upgraded event
 * @param {Object} school - The school
 * @param {Object} subscription - The subscription that was upgraded
 * @param {Object} oldTier - The previous tier
 * @param {Object} newTier - The new tier
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const subscriptionUpgraded = async (school, subscription, oldTier, newTier) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    subscriptionId: subscription._id,
    oldTier: {
      id: oldTier._id,
      name: oldTier.name,
      price: oldTier.price
    },
    newTier: {
      id: newTier._id,
      name: newTier.name,
      price: newTier.price
    },
    status: subscription.status,
    endDate: subscription.endDate,
    billingCycle: subscription.billingCycle,
    upgradedAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_upgraded', payload);
};

/**
 * Trigger a school subscription downgraded event
 * @param {Object} school - The school
 * @param {Object} subscription - The subscription that was downgraded
 * @param {Object} oldTier - The previous tier
 * @param {Object} newTier - The new tier
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const subscriptionDowngraded = async (school, subscription, oldTier, newTier) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    subscriptionId: subscription._id,
    oldTier: {
      id: oldTier._id,
      name: oldTier.name,
      price: oldTier.price
    },
    newTier: {
      id: newTier._id,
      name: newTier.name,
      price: newTier.price
    },
    status: subscription.status,
    endDate: subscription.endDate,
    billingCycle: subscription.billingCycle,
    downgradedAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_downgraded', payload);
};

/**
 * Trigger a school subscription cancelled event
 * @param {Object} school - The school
 * @param {Object} subscription - The subscription that was cancelled
 * @param {String} reason - The reason for cancellation
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const subscriptionCancelled = async (school, subscription, reason) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    subscriptionId: subscription._id,
    tier: subscription.tier,
    status: subscription.status,
    endDate: subscription.endDate,
    reason: reason,
    cancelledAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_cancelled', payload);
};

/**
 * Trigger a school subscription expired event
 * @param {Object} school - The school
 * @param {Object} subscription - The subscription that expired
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const subscriptionExpired = async (school, subscription) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    subscriptionId: subscription._id,
    tier: subscription.tier,
    previousStatus: subscription.status,
    endDate: subscription.endDate,
    expiredAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_expired', payload);
};

/**
 * Trigger a school subscription payment succeeded event
 * @param {Object} school - The school
 * @param {Object} subscription - The subscription
 * @param {Object} payment - The payment details
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const subscriptionPaymentSucceeded = async (school, subscription, payment) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    subscriptionId: subscription._id,
    tier: subscription.tier,
    status: subscription.status,
    payment: {
      id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method,
      receiptUrl: payment.receiptUrl
    },
    paidAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_payment_succeeded', payload);
};

/**
 * Trigger a school subscription payment failed event
 * @param {Object} school - The school
 * @param {Object} subscription - The subscription
 * @param {Object} payment - The payment details
 * @param {String} failureReason - The reason for the payment failure
 * @returns {Promise<Array>} - Array of webhook delivery results
 */
const subscriptionPaymentFailed = async (school, subscription, payment, failureReason) => {
  const payload = {
    schoolId: school._id,
    schoolName: school.name,
    subscriptionId: subscription._id,
    tier: subscription.tier,
    status: subscription.status,
    payment: {
      id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      method: payment.method
    },
    failureReason: failureReason,
    failedAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_payment_failed', payload);
};

module.exports = {
  schoolCreated,
  schoolUpdated,
  schoolSubscriptionChanged,
  teacherAdded,
  teacherRemoved,
  teacherRoleChanged,
  teacherPermissionsUpdated,
  teacherInvited,
  teacherInvitationAccepted,
  teacherInvitationDeclined,
  teacherPerformanceUpdated,
  studentAdded,
  studentRemoved,
  studentEnrolled,
  studentUnenrolled,
  studentCourseCompleted,
  studentBulkEnrolled,
  studentProgressUpdated,
  studentGradeUpdated,
  courseApproved,
  courseRejected,
  billingUpdated,
  quotaExceeded,
  reportGenerated,
  subscriptionCreated,
  subscriptionRenewed,
  subscriptionUpgraded,
  subscriptionDowngraded,
  subscriptionCancelled,
  subscriptionExpired,
  subscriptionPaymentSucceeded,
  subscriptionPaymentFailed
};

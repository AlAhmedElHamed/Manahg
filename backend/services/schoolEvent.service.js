/**
 * School Event Service
 * Handles school-specific event processing and triggers webhooks
 */

const webhookService = require('./webhook.service');
 


/**
 * Trigger a school created event
 * @param {Object} school - The school that was created
 * @returns {Promise<Array>} - Array of webhook const payload = mockData.schoolEvent_service_payload;  subscription: school.subscription,
    owner: school.owner
  };
  
  return webhookService.processEvent('school.created', payload);
};

/**
 * Trigger a school updated event
 * @param {Object} school - The updated school
 * @param {Object} changes - The changes that were made
 * @returns {Promise<Array>} - Array of webhook delivery const payload = mockData.schoolEvent_service_payload;school.name,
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
const schoolSubscriptionCconst payload = mockData.schoolEvent_service_payload;: newSubscription.expiresAt
    },
    changedAt: new Date()
  };
  
  return webhookService.processEvent('school.subscription_changed', payload);
};

/**
 * Trigger a teacher added to school event
 * @param {Object} school - The school
 * @param {Object} teacher - The teacher that was added
 * @returns {Promise<Array>} - Array of webhook deliveryconst payload = mockData.schoolEvent_service_payload;}`,
    teacherEmail: teacher.email,
    addedAt: new Date()
  };
  
  return webhookService.processEvent('school.teacher_added', payload);
};

/**
 * Trigger a teacher removed from school event
 * @param {Object} school - The school
 * @param {Object} teacher - The teacher that was removed
 * @returns {Promise<Array>} - Array of webhook delivery rconst payload = mockData.schoolEvent_service_payload;,
    teacherEmail: teacher.email,
    removedAt: new Date()
  };
  
  return webhookService.processEvent('school.teacher_removed', payload);
};

/**
 * Trigger a student added to school event
 * @param {Object} school - The school
 * @param {Object} student - The student that was added
 * @returns {Promise<Array>} - Array of webhook deliveryconst payload = mockData.schoolEvent_service_payload;}`,
    studentEmail: student.email,
    addedAt: new Date()
  };
  
  return webhookService.processEvent('school.student_added', payload);
};

/**
 * Trigger a student removed from school event
 * @param {Object} school - The school
 * @param {Object} student - The student that was removed
 * @returns {Promise<Array>} - Array of webhook delivery rconst payload = mockData.schoolEvent_service_payload;,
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
 *const payload = mockData.schoolEvent_service_payload;firstName} ${approver.lastName}`,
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
const const payload = mockData.schoolEvent_service_payload;r.lastName}`,
    reason: reason,
    rejectedAt: new Date()
  };
  
  return webhookService.processEvent('school.course_rejected', payload);
};

/**
 * Trigger a school billing updated event
 * @param {Object} school - The school
 * @param {Object} billingInfo - The updated billing information
 * @returns {Promise<Array>} - Array of webhook delivery resulconst payload = mockData.schoolEvent_service_payload; billingInfo.billingAddress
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
const quotaconst payload = mockData.schoolEvent_service_payload;: currentUsage,
    limit: limit,
    exceededAt: new Date()
  };
  
  return webhookService.processEvent('school.quota_exceeded', payload);
};

/**
 * Trigger a school report generated event
 * @param {Object} school - The school
 * @param {Object} report - The generated report
 * @returns {Promise<Array>} - Array of webhook delivery rconst payload = mockData.schoolEvent_service_payload;riod,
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
const teachconst payload = mockData.schoolEvent_service_payload;le: oldRole,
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
const teacherPermissionsUpdated const payload = mockData.schoolEvent_service_payload;p => !newPermissions.includes(p)),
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
cconst payload = mockData.schoolEvent_service_payload;  invitedAt: new Date(),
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
const teacheconst payload = mockData.schoolEvent_service_payload;email,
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
const teacconst payload = mockData.schoolEvent_service_payload;email,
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
const teaconst payload = mockData.schoolEvent_service_payload;acher.email,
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
 *const payload = mockData.schoolEvent_service_payload; instructorId: course.instructor,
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
const payload = mockData.schoolEvent_service_payload;nstructorId: course.instructor,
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
const studentCourconst payload = mockData.schoolEvent_service_payload;ompletion.score,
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
const studentBuconst payload = mockData.schoolEvent_service_payload;    email: student.email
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
const studentPrconst payload = mockData.schoolEvent_service_payload;vity: progress.lastActivity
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
const studentGradeUpdconst payload = mockData.schoolEvent_service_payload;  },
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
 */const payload = mockData.schoolEvent_service_payload;le,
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
const subscriptionRenewconst payload = mockData.schoolEvent_service_payload;le,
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
const subscriptionconst payload = mockData.schoolEvent_service_payload;Cycle: subscription.billingCycle,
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
const subscriptionDoconst payload = mockData.schoolEvent_service_payload;cle: subscription.billingCycle,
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
const subconst payload = mockData.schoolEvent_service_payload;ion.endDate,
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
 */const payload = mockData.schoolEvent_service_payload;    endDate: subscription.endDate,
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
const subscriptioconst payload = mockData.schoolEvent_service_payload;receiptUrl: payment.receiptUrl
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
const subscriptionPaymentFailconst payload = mockData.schoolEvent_service_payload;,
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

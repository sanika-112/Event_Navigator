/**
 * End-to-End Workflow Verification Script for EventNavigator
 * Tests all 18 major application workflows required by Section 22
 */
const http = require('http');

const PORT = process.env.PORT || 5000;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const request = (path, method = 'GET', body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const data = body ? JSON.stringify(body) : null;
    if (data) headers['Content-Length'] = Buffer.byteLength(data);

    const req = http.request(
      url,
      {
        method,
        headers,
      },
      (res) => {
        let resBody = '';
        res.on('data', (chunk) => (resBody += chunk));
        res.on('end', () => {
          try {
            const parsed = resBody ? JSON.parse(resBody) : {};
            resolve({ status: res.statusCode, data: parsed, headers: res.headers });
          } catch (e) {
            resolve({ status: res.statusCode, raw: resBody });
          }
        });
      }
    );

    req.on('error', (err) => reject(err));
    if (data) req.write(data);
    req.end();
  });
};

const runTests = async () => {
  console.log('\n======================================================');
  console.log('    EVENTNAVIGATOR END-TO-END WORKFLOW VERIFICATION   ');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, testName) => {
    if (condition) {
      console.log(`  ✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${testName}`);
      failed++;
    }
  };

  try {
    // 0. API Health Check
    console.log('[Phase 1] System Health & Discovery');
    const health = await request('/api/health');
    assert(health.status === 200 && health.data.status === 'healthy', 'API Health Check returns 200 Healthy');

    // Ensure baseline admin, categories, organizer, student, and sample events exist if starting from clean seed
    const adminLogin = await request('/api/auth/login', 'POST', {
      email: 'admin@eventnavigator.ac.in',
      password: 'Admin@12345',
    });
    const adminToken = adminLogin.data?.data?.token;

    if (adminToken) {
      let orgLoginCheck = await request('/api/auth/login', 'POST', {
        email: 'prof.sharma@iitb.ac.in',
        password: 'Password@123',
      });
      if (orgLoginCheck.status !== 200) {
        orgLoginCheck = await request('/api/auth/register/organizer', 'POST', {
          name: 'Prof. Rajesh Sharma',
          email: 'prof.sharma@iitb.ac.in',
          password: 'Password@123',
          institutionName: 'IIT Bombay',
          designation: 'Head of Research',
        });
      }

      let stuLoginCheck = await request('/api/auth/login', 'POST', {
        email: 'student.aarav@dtu.ac.in',
        password: 'Password@123',
      });
      if (stuLoginCheck.status !== 200) {
        await request('/api/auth/register/student', 'POST', {
          name: 'Aarav Patel',
          email: 'student.aarav@dtu.ac.in',
          password: 'Password@123',
          institutionName: 'Delhi Technological University',
          department: 'Computer Science',
        });
      }

      const existingEvents = await request('/api/events');
      const existingCats = await request('/api/categories');
      if (existingEvents.status === 200 && existingEvents.data.data.length === 0 && existingCats.data.data.length > 0) {
        const catId = existingCats.data.data[0]._id;
        const orgTok = orgLoginCheck.data?.data?.token;
        const samplePayloads = [
          {
            title: 'QuantumSys 2026: Quantum Computing Hackathon',
            description: 'National inter-college hackathon on quantum algorithms.',
            categoryId: catId,
            mode: 'Online',
            startDate: new Date(Date.now() + 10 * 86400000).toISOString(),
            endDate: new Date(Date.now() + 12 * 86400000).toISOString(),
            registrationDeadline: new Date(Date.now() + 8 * 86400000).toISOString(),
            capacity: 100,
            fee: 0,
          },
          {
            title: 'VLSI & Silicon Photonics Symposium',
            description: 'Technical symposium on next-generation chip design.',
            categoryId: catId,
            mode: 'Offline',
            city: 'Mumbai',
            startDate: new Date(Date.now() + 20 * 86400000).toISOString(),
            endDate: new Date(Date.now() + 21 * 86400000).toISOString(),
            registrationDeadline: new Date(Date.now() + 18 * 86400000).toISOString(),
            capacity: 80,
            fee: 0,
          },
          {
            title: 'Autonomous Systems Research Colloquium',
            description: 'Inter-university research colloquium on robotics.',
            categoryId: catId,
            mode: 'Hybrid',
            city: 'Bengaluru',
            startDate: new Date(Date.now() + 25 * 86400000).toISOString(),
            endDate: new Date(Date.now() + 26 * 86400000).toISOString(),
            registrationDeadline: new Date(Date.now() + 22 * 86400000).toISOString(),
            capacity: 60,
            fee: 0,
          },
        ];
        for (const payload of samplePayloads) {
          const created = await request('/api/events', 'POST', payload, orgTok);
          if (created.status === 201) {
            await request(`/api/admin/events/${created.data.data._id}/review`, 'PUT', { action: 'approve' }, adminToken);
          }
        }
      }
    }

    // 1. Public Event Listing & Featured
    const events = await request('/api/events');
    assert(events.status === 200 && events.data.data.length > 0, `Event Discovery returns ${events.data?.data?.length} approved events`);

    const featured = await request('/api/events/featured');
    assert(featured.status === 200 && featured.data.data.length >= 3, `Featured Upcoming Events returns ${featured.data?.data?.length} events`);

    // 2. Search & Filtering
    const searchRes = await request('/api/events?search=Quantum');
    assert(searchRes.status === 200 && searchRes.data.data.some((e) => e.title.includes('Quantum')), 'Search query "Quantum" filters relevant events');

    const modeFilter = await request('/api/events?mode=Online');
    assert(modeFilter.status === 200 && modeFilter.data.data.every((e) => e.mode === 'Online'), 'Mode filter "Online" returns strictly online events');

    // 3. Admin Authentication
    console.log('\n[Phase 2] Authentication & RBAC Verification');
    assert(adminLogin.status === 200 && adminLogin.data.data.token, 'Admin Login succeeds and returns JWT');

    // 4. Admin Dashboard Stats
    const adminStats = await request('/api/admin/stats', 'GET', null, adminToken);
    assert(adminStats.status === 200 && adminStats.data.data.totalEvents > 0, `Admin Stats retrieved: ${adminStats.data.data.totalEvents} events, ${adminStats.data.data.totalUsers} users`);

    // 5. Organizer Login
    const orgLogin = await request('/api/auth/login', 'POST', {
      email: 'prof.sharma@iitb.ac.in',
      password: 'Password@123',
    });
    assert(orgLogin.status === 200 && orgLogin.data.data.user.role === 'organizer', 'Organizer Login succeeds with organizer role');
    const orgToken = orgLogin.data.data.token;

    // 6. Student Login
    const stuLogin = await request('/api/auth/login', 'POST', {
      email: 'student.aarav@dtu.ac.in',
      password: 'Password@123',
    });
    assert(stuLogin.status === 200 && stuLogin.data.data.user.role === 'student', 'Student Login succeeds with student role');
    const stuToken = stuLogin.data.data.token;

    // 7. Role-Based Route Protection
    console.log('\n[Phase 3] Route Protection & Security Boundaries');
    const studentAccessingAdmin = await request('/api/admin/stats', 'GET', null, stuToken);
    assert(studentAccessingAdmin.status === 403, 'Student blocked from accessing Admin APIs (HTTP 403 Forbidden)');

    const unauthAccess = await request('/api/admin/stats', 'GET', null, null);
    assert(unauthAccess.status === 401, 'Unauthenticated request blocked (HTTP 401 Unauthorized)');

    // 8. Dynamic Student Registration
    console.log('\n[Phase 4] Dynamic User Registration & Duplicate Checks');
    const randomSuffix = Date.now().toString().slice(-4);
    const newStudentEmail = `test.student.${randomSuffix}@dtu.ac.in`;
    const regStudent = await request('/api/auth/register/student', 'POST', {
      name: `Test Scholar ${randomSuffix}`,
      email: newStudentEmail,
      password: 'Password@123',
      department: 'Electrical Engineering',
      studentIdNumber: `TEST-ID-${randomSuffix}`,
    });
    assert(regStudent.status === 201 && regStudent.data.data.token, 'Dynamic Student Registration succeeds with 201 Created');
    const newStudentToken = regStudent.data.data.token;

    // Duplicate email check
    const dupStudent = await request('/api/auth/register/student', 'POST', {
      name: 'Duplicate Scholar',
      email: newStudentEmail,
      password: 'Password@123',
    });
    assert(dupStudent.status === 409, 'Duplicate Email registration blocked with HTTP 409 Conflict');

    // 9. Event Creation by Organizer (Pending Approval)
    console.log('\n[Phase 5] Event Lifecycle & Admin Approval');
    const catsRes = await request('/api/categories');
    const instsRes = await request('/api/institutions');
    const catId = catsRes.data.data[0]._id;
    const instId = instsRes.data.data[0]._id;

    const newEventRes = await request('/api/events', 'POST', {
      title: `Symposium on Autonomous Edge AI ${randomSuffix}`,
      description: 'Comprehensive inter-college research symposium on neuromorphic accelerators and edge computing architectures.',
      shortDescription: 'National research symposium on edge neuromorphic computing.',
      categoryId: catId,
      institutionId: instId,
      mode: 'Hybrid',
      venue: 'Auditorium 2, Tech Campus',
      city: 'Mumbai',
      state: 'Maharashtra',
      startDate: new Date(Date.now() + 15 * 86400000).toISOString(),
      endDate: new Date(Date.now() + 17 * 86400000).toISOString(),
      registrationDeadline: new Date(Date.now() + 12 * 86400000).toISOString(),
      capacity: 50,
      fee: 0,
    }, orgToken);

    assert(newEventRes.status === 201 && newEventRes.data.data.status === 'Pending Approval', 'Organizer creates event with status "Pending Approval"');
    const createdEventId = newEventRes.data.data._id;
    const createdEventSlug = newEventRes.data.data.slug;

    // 10. Admin Review & Approval
    const approveRes = await request(`/api/admin/events/${createdEventId}/review`, 'PUT', {
      action: 'approve',
      remarks: 'Verified inter-university academic relevance. Approved for discovery.',
    }, adminToken);
    assert(approveRes.status === 200 && approveRes.data.data.status === 'Approved', 'Admin reviews and approves event (status updated to "Approved")');

    // 11. Student Event Registration
    console.log('\n[Phase 6] Student Registration & Duplicate Prevention');
    const studentRegisterRes = await request('/api/registrations/register', 'POST', {
      eventId: createdEventId,
      notes: 'Undergraduate researcher in edge neural architectures.',
    }, newStudentToken);
    assert(studentRegisterRes.status === 201 && studentRegisterRes.data.data.registrationStatus === 'Registered', 'Student registers for approved event (Seat confirmed)');

    // 12. Duplicate Registration Prevention
    const dupRegisterRes = await request('/api/registrations/register', 'POST', {
      eventId: createdEventId,
    }, newStudentToken);
    assert(dupRegisterRes.status === 409, 'Duplicate registration for same event prevented with HTTP 409 Conflict');

    // 13. Organizer Participant Management & Attendance
    console.log('\n[Phase 7] Participant Management & Attendance Marking');
    const participantsRes = await request(`/api/registrations/event/${createdEventId}/participants`, 'GET', null, orgToken);
    assert(participantsRes.status === 200 && participantsRes.data.data.length > 0, `Organizer retrieves participant list (${participantsRes.data.data.length} enrolled)`);
    const regRecordId = participantsRes.data.data[0]._id;

    // Mark attendance
    const attendanceRes = await request(`/api/registrations/${regRecordId}/attendance`, 'PUT', {
      attendanceStatus: 'Present',
    }, orgToken);
    assert(attendanceRes.status === 200 && attendanceRes.data.data.attendanceStatus === 'Present', 'Organizer marks participant attendance as "Present"');

    // 14. Event Completion & Publishing Winners
    console.log('\n[Phase 8] Results, Winners & Certificate Issuance');
    const publishRes = await request(`/api/results/event/${createdEventId}`, 'POST', {
      summary: 'The symposium concluded with outstanding paper presentations and research demonstrations.',
      winners: [
        {
          position: 'First',
          title: 'Neuromorphic RISC-V Accelerator Design',
          participantName: `Test Scholar ${randomSuffix}`,
          institution: 'Delhi Technological University',
          prize: 'Gold Trophy & Citation',
          remarks: 'Exceptional 8-bit quantization benchmarks.',
        },
      ],
    }, orgToken);
    assert(publishRes.status === 201 && publishRes.data.data.winners.length > 0, 'Organizer publishes results and winners (Event marked Completed)');

    // 15. Certificate Issuance
    const certIssueRes = await request(`/api/certificates/issue/event/${createdEventId}`, 'POST', {
      certificateType: 'Merit',
      onlyAttended: true,
    }, orgToken);
    assert(certIssueRes.status === 200, 'Organizer generates digital certificates for attended participants');

    // 16. Student Retrieves Certificate
    const studentCerts = await request('/api/certificates/my', 'GET', null, newStudentToken);
    assert(studentCerts.status === 200 && studentCerts.data.data.length > 0, `Student dashboard retrieves ${studentCerts.data.data.length} verified certificate(s)`);
    const certVerificationCode = studentCerts.data.data[0]?.verificationCode;

    // 17. Public Certificate Verification
    if (certVerificationCode) {
      const verifyRes = await request(`/api/certificates/verify/${certVerificationCode}`);
      assert(verifyRes.status === 200 && verifyRes.data.data.isValid, `Public verification confirms certificate authentic (${verifyRes.data.data.certificate.certificateId})`);
    }

    // 18. Notification System
    console.log('\n[Phase 9] Notifications Delivery');
    const studentNotifs = await request('/api/notifications/my', 'GET', null, newStudentToken);
    assert(studentNotifs.status === 200 && studentNotifs.data.data.notifications.length > 0, `Student received ${studentNotifs.data.data.notifications.length} real-time notification(s)`);

    // 19. Profile Update
    console.log('\n[Phase 10] Profile Management & Bugfix Regression Checks');
    const updateProfileRes = await request('/api/auth/profile', 'PUT', {
      phone: '+91 9123456789',
      bio: 'Quantum Computing and Edge AI enthusiast.',
    }, newStudentToken);
    assert(updateProfileRes.status === 200 && updateProfileRes.data.data.user.bio.includes('Edge AI'), 'Student profile update persisted in MongoDB');

    // 20. Authenticated CSV export check
    const csvRes = await request(`/api/registrations/event/${createdEventId}/export`, 'GET', null, orgToken);
    assert(csvRes.status === 200 && typeof csvRes.raw === 'string' && csvRes.raw.includes('Registration ID'), 'Authenticated CSV export returns participant roster');

    // 21. Admin event search by organizer name
    const adminSearchByOrg = await request('/api/admin/events?search=Sharma', 'GET', null, adminToken);
    assert(adminSearchByOrg.status === 200 && adminSearchByOrg.data.data.length > 0, 'Admin event search matches events by organizer name');

    // 22. Notification markAsRead authorization boundary
    const otherNotifId = studentNotifs.data.data.notifications[0]?._id;
    if (otherNotifId) {
      const unauthNotifRead = await request(`/api/notifications/${otherNotifId}/read`, 'PUT', null, orgToken);
      assert(unauthNotifRead.status === 403, 'Unauthorized user blocked from marking another user notification as read');
    }

    console.log('\n======================================================');
    console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
    console.log('======================================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (error) {
    console.error('Test execution error:', error);
    process.exit(1);
  }
};

runTests();

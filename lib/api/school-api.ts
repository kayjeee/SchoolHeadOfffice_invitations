import { z } from 'zod';
import { apiClient } from './api-client';
import { Participant } from '../types/messaging';
import { slugify } from '@/utils/slugify';

// Intercept and redirect any production api/v1 request to local development
const TARGET_BASE = 'https://shobackendv2-production.up.railway.app/api/v1';
const REDIRECT_BASE = 'http://localhost:4000/api/v1';

const applyRedirect = (fetchFn: any) => {
  return function (this: any, input: any, init: any) {
    let isLocal = false;
    if (typeof window !== 'undefined') {
      const host = window.location.hostname;
      isLocal = host === 'localhost' || host === '127.0.0.1' || host.includes('gitpod') || host.includes('codesandbox');
    } else {
      isLocal = process.env.NODE_ENV !== 'production';
    }

    if (isLocal && typeof input === 'string' && input.includes(TARGET_BASE)) {
      const redirectedUrl = input.replace(TARGET_BASE, REDIRECT_BASE);
      console.log(`🔀 [Fetch Interceptor] Redirecting ${input} to ${redirectedUrl}`);
      return fetchFn.call(this, redirectedUrl, init);
    }
    return fetchFn.call(this, input, init);
  };
};

if (typeof window !== 'undefined' && !(window as any).__fetchIntercepted) {
  (window as any).__fetchIntercepted = true;
  window.fetch = applyRedirect(window.fetch);
}
if (typeof global !== 'undefined' && !(global as any).__fetchIntercepted) {
  (global as any).__fetchIntercepted = true;
  (global as any).fetch = applyRedirect((global as any).fetch);
}

// --- Base Schemas ---

export const ParentSchema = z.object({
  id: z.string().nullish(),
  _id: z.string().nullish(),
  name: z.string().nullish(),
  full_name: z.string().nullish(),
  email: z.string().nullish(),
  phone: z.string().nullish(),
}).passthrough().transform(data => ({
  ...data,
  id: data.id || data._id || '',
  name: data.name || data.full_name || 'Unnamed Parent'
}));

export const LearnerSchema = z.object({
  id: z.string().nullish(),
  _id: z.string().nullish(),
  name: z.string().nullish(),
  fullName: z.string().nullish(),
  full_name: z.string().nullish(),
  firstName: z.string().nullish(),
  lastName: z.string().nullish(),
  first_name: z.string().nullish(),
  last_name: z.string().nullish(),
  email: z.string().nullish(),
  admission_number: z.string().nullish(),
  admissionNumber: z.string().nullish(),
  accession_number: z.string().nullish(),
  accessionNumber: z.string().nullish(),
  parent_name: z.string().nullish(),
  parent_phone: z.string().nullish(),
  parents: z.array(ParentSchema).nullish(),
  gender: z.union([z.string(), z.number()]).nullish(),
  gender_text: z.string().nullish(),
  status: z.union([z.string(), z.number()]).nullish(),
  status_text: z.string().nullish(),
  invitation_id: z.string().nullish(),
  class_id: z.string().nullish(),
  classId: z.string().nullish(),
  class_name: z.string().nullish(),
  className: z.string().nullish(),
  grade_id: z.string().nullish(),
  gradeId: z.string().nullish(),
}).passthrough().transform(data => {
  const fName = data.firstName || data.first_name || '';
  const lName = data.lastName || data.last_name || '';
  const fullName = data.name || data.full_name || data.fullName || `${fName} ${lName}`.trim() || 'Unnamed Learner';

  return {
    ...data,
    id: data.id || data._id || '',
    name: fullName,
    status: typeof data.status === 'number'
      ? (['active', 'inactive', 'graduated'][data.status] ?? null)
      : data.status,
    gender: typeof data.gender === 'number'
      ? (['male', 'female', 'other'][data.gender] ?? null)
      : data.gender,
    admission_number: data.admission_number || data.admissionNumber || data.accession_number || data.accessionNumber || '',
    class_id: data.class_id || data.classId || '',
    class_name: data.class_name || data.className || '',
    grade_id: data.grade_id || data.gradeId || ''
  };
});

export const TeacherSchema = z.object({
  id: z.string().nullish(),
  _id: z.string().nullish(),
  user_id: z.string().nullish(),
  name: z.string().nullish(),
  firstName: z.string().nullish(),
  lastName: z.string().nullish(),
  first_name: z.string().nullish(),
  last_name: z.string().nullish(),
  slug: z.string().nullish(),
  avatar: z.string().nullish(),
  role: z.string().nullish(),
  department: z.string().nullish(),
  status: z.string().nullish(),
  performance: z.string().nullish(),
  student_count: z.number().nullish(),
  grades: z.array(z.string()).nullish(),
  auth0_id: z.string().nullish(),
  bio: z.string().nullish(),
  email: z.string().nullish(),
}).passthrough().transform(data => {
  const fName = data.firstName || data.first_name || '';
  const lName = data.lastName || data.last_name || '';
  const fullName = data.name || `${fName} ${lName}`.trim() || 'Unnamed Teacher';

  return {
    ...data,
    id: data.id || data._id || '',
    name: fullName,
    role: data.role || 'Faculty Member',
    status: data.status || 'Active',
    student_count: data.student_count || data.students || 0
  };
});

export const SubjectSchema = z.object({
  id: z.string().nullish(),
  _id: z.string().nullish(),
  name: z.string().nullish(),
  code: z.string().nullish(),
  level: z.string().nullish(),
  teacher_count: z.number().nullish(),
  class_count: z.number().nullish(),
  performance: z.string().nullish(),
  trend: z.string().nullish(),
}).passthrough().transform(data => ({
  ...data,
  id: data.id || data._id || '',
  name: data.name || 'Unnamed Subject',
  teacher_count: data.teacher_count || data.teachers || 0,
  class_count: data.class_count || data.classes || 0
}));

export const TermSchema = z.object({
  id: z.string().nullish(),
  _id: z.string().nullish(),
  school_id: z.string().nullish(),
  academic_year: z.union([z.string(), z.number()]).nullish(),
  term_number: z.union([z.string(), z.number()]).nullish(),
  name: z.string().nullish(),
  start_date: z.string().nullish(),
  end_date: z.string().nullish(),
  is_current: z.boolean().nullish(),
}).passthrough().transform(data => ({
  ...data,
  id: data.id || data._id || '',
  academic_year: data.academic_year ? String(data.academic_year) : String(new Date().getFullYear()),
  term_number: Number(data.term_number) || 1,
  name: data.name || `Term ${data.term_number || 1}`,
  start_date: data.start_date || '',
  end_date: data.end_date || '',
  is_current: Boolean(data.is_current)
}));

export const ClassSchema = z.object({
  id: z.string().nullish(),
  _id: z.string().nullish(),
  name: z.string().nullish(),
  capacity: z.number().nullish().default(40),
  current_learners: z.number().nullish().default(0),
  learnerCount: z.number().nullish(),
  utilization: z.string().nullish(),
  utilization_percentage: z.number().nullish(),
  class_teacher_id: z.string().nullish(),
  class_teacher_name: z.string().nullish(),
  classTeacher: z.string().nullish(),
  subject_teachers: z.any().nullish(),
  subjectTeachers: z.any().nullish(),
  grade_id: z.string().nullish(),
  gradeId: z.string().nullish(),
}).passthrough().transform(data => ({
  ...data,
  id: data.id || data._id || '',
  name: data.name || 'Unnamed Class',
  current_learners: data.current_learners || data.learnerCount || 0,
  class_teacher_name: data.class_teacher_name || data.classTeacher || '',
  grade_id: data.grade_id || data.gradeId || ''
}));

export const GradeSchema = z.object({
  id: z.string().nullish(),
  _id: z.string().nullish(),
  name: z.string().nullish(),
  level: z.any().nullish(),
  grade_level: z.any().nullish(),
  description: z.string().nullish(),
  order: z.number().nullish().default(0),
  total_classes: z.number().nullish(),
  totalClasses: z.number().nullish(),
  total_learners: z.number().nullish(),
  totalLearners: z.number().nullish(),
  stats: z.object({
    classes_count: z.number().nullish(),
    learners_count: z.number().nullish(),
    classesCount: z.number().nullish(),
    learnersCount: z.number().nullish(),
  }).nullish(),
  classes: z.array(ClassSchema).nullish(),
  school_id: z.string().nullish(),
  schoolId: z.string().nullish(),
}).passthrough().transform(data => {
  const resolvedLevel = typeof data.level === 'number' ? data.level :
    parseInt((data.level || data.grade_level || '').toString().match(/\d+/)?.[0] || '0');

  const levelFromName = parseInt(data.name?.match(/\d+/)?.[0] || '0');

  return {
    ...data,
    id: data.id || data._id || '',
    name: data.name || 'Unnamed Grade',
    level: resolvedLevel || levelFromName,
    total_classes: data.total_classes || data.totalClasses || data.stats?.classes_count || data.stats?.classesCount || data.classes?.length || 0,
    total_learners: data.total_learners || data.totalLearners || data.stats?.learners_count || data.stats?.learnersCount || 0,
    school_id: data.school_id || data.schoolId || ''
  };
});

// --- Response Schemas ---

export const GradeResponseSchema = z.object({
  success: z.boolean(),
  grade: GradeSchema
});

export const GradesResponseSchema = z.union([
  z.object({
    success: z.boolean(),
    grades: z.array(GradeSchema)
  }).passthrough(),
  z.object({
    success: z.boolean(),
    data: z.object({
      grades: z.array(GradeSchema)
    }).passthrough()
  }).passthrough()
]);

export const LearnersResponseSchema = z.union([
  z.object({
    success: z.boolean(),
    learners: z.array(LearnerSchema)
  }).passthrough(),
  z.object({
    success: z.boolean(),
    data: z.object({
      learners: z.array(LearnerSchema)
    }).passthrough()
  }).passthrough()
]);

// --- Types ---
export type Grade = z.infer<typeof GradeSchema>;
export type Class = z.infer<typeof ClassSchema>;
export type Teacher = z.infer<typeof TeacherSchema>;
export type Learner = z.infer<typeof LearnerSchema>;
export type Subject = z.infer<typeof SubjectSchema>;
export type Term = z.infer<typeof TermSchema>;

export interface GradeAssignment {
  id: string;
  grade_name: string;
  learner_count: number;
  connection_rate?: number;
}

export interface TeacherStats {
  total_learners: number;
  active_grades: number;
  pending_invites: number;
  parent_connection_rate: number;
}

export interface LearnerInvitation {
  id: string;
  parent_name: string;
  parent_phone: string;
  learner_name: string;
  status: 'Sent' | 'Delivered' | 'Accepted';
  created_at: string;
}

export interface LearnerInvitationDetail extends LearnerInvitation {
  learner_id: string;
  last_action?: string;
}

export class SchoolAPI {
  // School Lookup
  static async getSchoolBySlug(slug: string): Promise<any> {
    console.log(`🔍 [SchoolAPI.getSchoolBySlug] Resolving slug: ${slug}`);
    try {
      const bySlugResponse = await apiClient.get(`/api/v1/schools/${encodeURIComponent(slug)}`, z.any());
      const schoolBySlug = bySlugResponse.school || bySlugResponse.data?.school || bySlugResponse.data || bySlugResponse;
      if (schoolBySlug && (schoolBySlug.id || schoolBySlug._id || schoolBySlug.schoolName)) {
        console.log(`✅ [SchoolAPI.getSchoolBySlug] Resolved via slug endpoint: ${schoolBySlug.schoolName} (${schoolBySlug.id || schoolBySlug._id})`);
        return schoolBySlug;
      }
    } catch (err) {
      console.warn(`⚠️ [SchoolAPI.getSchoolBySlug] GET /api/v1/schools/${slug} endpoint not available or 404, falling back to search query.`, err);
    }

    const response = await apiClient.get(`/api/v1/schools?search=${encodeURIComponent(slug)}`, z.any());
    const schools = (response.schools || response.data?.schools || []) as any[];

    // 1. First, try to find a school where the server-provided slug matches exactly.
    let school = schools.find((s: any) => s.slug === slug);

    // 2. If no direct slug match, try slugifying the schoolName and matching that.
    if (!school) {
      school = schools.find((s: any) => slugify(s.schoolName || s.name || '') === slug);
    }

    if (!school && schools.length > 0) {
      console.warn(`⚠️ [SchoolAPI.getSchoolBySlug] No exact slug match for "${slug}", but found ${schools.length} results. Returning first result as fallback.`);
      school = schools[0];
    }

    if (!school) {
      console.error(`❌ [SchoolAPI.getSchoolBySlug] Failed to resolve school for slug: ${slug}`);
    } else {
      console.log(`✅ [SchoolAPI.getSchoolBySlug] Resolved to: ${school.schoolName} (${school.id || school._id})`);
    }

    return school || null;
  }

  // Grade CRUD
  static async getGrades(schoolId: string): Promise<Grade[]> {
    console.log(`📚 [SchoolAPI.getGrades] Fetching grades for school: ${schoolId}`);
    const response = await apiClient.get(`/api/v1/schools/${schoolId}/grades`, z.any());
    const gradesData = response.grades || response.data?.grades || response.data || (Array.isArray(response) ? response : []);

    if (Array.isArray(gradesData)) {
      return gradesData.map(g => GradeSchema.parse(g));
    }
    return [];
  }

  // Learner Statistics
  static async getLearnerStatistics(schoolId: string): Promise<{ total: number, by_status: Record<string, number>, by_gender: Record<string, number> }> {
    const response = await apiClient.get(`/api/v1/learners/statistics?school_id=${schoolId}`, z.any());
    const data = response.data || response;
    return {
      total: data.total || 0,
      by_status: data.by_status || {},
      by_gender: data.by_gender || {}
    };
  }

  static async getLearnerHistory(learnerId: string): Promise<any> {
    const response = await apiClient.get(`/api/v1/learners/${learnerId}/history`, z.any());
    return response.data || response;
  }

  static async getLearnerGrades(learnerId: string): Promise<any> {
    const response = await apiClient.get(`/api/v1/learners/${learnerId}/grades`, z.any());
    return response.data || response;
  }

  static async getGrade(gradeId: string): Promise<Grade> {
    const response = await apiClient.get(`/api/v1/grades/${gradeId}`, GradeResponseSchema);
    return response.grade;
  }

  static async createGrade(schoolId: string, data: Partial<Grade>): Promise<Grade> {
    const response = await apiClient.post(`/api/v1/schools/${schoolId}/grades`, { grade: data }, z.any());
    const responseData = (response as any).data || response;
    const grade = responseData.grade || responseData;
    return GradeSchema.parse(grade);
  }

  static async updateGrade(gradeId: string, data: Partial<Grade>): Promise<Grade> {
    const response = await apiClient.patch(`/api/v1/grades/${gradeId}`, { grade: data }, z.any());
    const responseData = (response as any).data || response;
    const grade = responseData.grade || responseData;
    return GradeSchema.parse(grade);
  }

  static async deleteGrade(gradeId: string): Promise<void> {
    await apiClient.delete(`/api/v1/grades/${gradeId}`, z.any());
  }

  // Class CRUD
  static async getClasses(schoolId: string, gradeId: string): Promise<Class[]> {
    const response = await apiClient.get(`/api/v1/grades/${gradeId}/classes?school_id=${schoolId}`, z.any());
    // Backend returns { success: true, classes: [...] }
    const classes = response.classes || response.data?.classes || [];
    return Array.isArray(classes) ? z.array(ClassSchema).parse(classes) : [];
  }

  static async createClass(schoolId: string, gradeId: string, data: Partial<Class>): Promise<Class> {
    const payload = { ...data, grade_id: gradeId, school_id: schoolId };
    const response = await apiClient.post(`/api/v1/schools/${schoolId}/grades/${gradeId}/classes`, { class: payload }, z.any());
    const responseData = (response as any).data || response;
    const cls = responseData.class || responseData;
    return ClassSchema.parse({ grade_id: gradeId, ...cls });
  }

  static async updateClass(schoolId: string, gradeId: string, classId: string, data: Partial<Class>): Promise<Class> {
    const payload = { ...data, grade_id: gradeId };
    const response = await apiClient.patch(`/api/v1/schools/${schoolId}/grades/${gradeId}/classes/${classId}`, { class: payload }, z.any());
    const responseData = (response as any).data || response;
    const cls = responseData.class || responseData;
    return ClassSchema.parse({ grade_id: gradeId, ...cls });
  }

  static async deleteClass(schoolId: string, gradeId: string, classId: string): Promise<void> {
    await apiClient.delete(`/api/v1/schools/${schoolId}/grades/${gradeId}/classes/${classId}`, z.any());
  }

  // Teacher Assignment
  static async assignTeacher(classId: string, data: { teacher_id: string; role: string; subject_ids?: string[] }): Promise<void> {
    await apiClient.post(`/api/v1/classes/${classId}/assign_teacher`, {
      teacher_id: data.teacher_id,
      role: data.role,
      subject_id: data.subject_ids?.[0],
      subject_ids: data.subject_ids
    }, z.any());
  }

  static async getTeachers(schoolId: string): Promise<Teacher[]> {
    const response = await apiClient.get(`/api/v1/schools/${schoolId}/teachers`, z.any());
    const teachers = response.teachers || response.data?.teachers || response.data || response;
    return Array.isArray(teachers) ? teachers.map(t => TeacherSchema.parse(t)) : [];
  }

  // Subjects
  static async getSubjects(schoolId: string): Promise<Subject[]> {
    const response = await apiClient.get(`/api/v1/subjects?school_id=${schoolId}`, z.any());
    const subjects = response.subjects || response.data?.subjects || response.data || response;
    return Array.isArray(subjects) ? subjects.map(s => SubjectSchema.parse(s)) : [];
  }

  // Attendance
  static async getAttendanceStats(schoolId: string): Promise<any> {
    const response = await apiClient.get(`/api/v1/schools/${schoolId}/attendance/statistics`, z.any());
    return response.data || response;
  }

  static async getClassAttendance(schoolId: string): Promise<any[]> {
    const response = await apiClient.get(`/api/v1/schools/${schoolId}/attendance/classes`, z.any());
    return response.classes || response.data?.classes || response.data || (Array.isArray(response) ? response : []);
  }

  // Learner Movement
  static async moveLearner(learnerId: string, data: { target_class_id: string; school_id: string; grade_id: string }): Promise<void> {
    const endpoint = `/api/v1/schools/${data.school_id}/grades/${data.grade_id}/classes/${data.target_class_id}/move_learner`;
    await apiClient.post(endpoint, {
      learner_id: learnerId
    }, z.any());
  }

  // School Learners
  static async getSchoolLearners(schoolId: string, page = 1, perPage = 100): Promise<{ learners: Learner[], total?: number }> {
    const response = await apiClient.get(`/api/v1/schools/${schoolId}/learners?page=${page}&per_page=${perPage}`, z.any());

    // The response might be:
    // 1. { status: "success", data: [...], pagination: { total_count: ... } }
    // 2. { success: true, learners: [...], meta: { total: ... } }
    // 3. { success: true, data: { learners: [...], total: ... } }
    // 4. [...] (Direct array)

    let learnersData: any[] = [];
    let total: number | undefined;

    if (response.status === "success" && Array.isArray(response.data)) {
      learnersData = response.data;
      total = response.pagination?.total_count || response.pagination?.total;
    } else if (response.learners) {
      learnersData = response.learners;
      total = response.meta?.total || response.total;
    } else if (response.data?.learners) {
      learnersData = response.data.learners;
      total = response.data.total || response.data.meta?.total;
    } else if (Array.isArray(response)) {
      learnersData = response;
    }

    return {
      learners: learnersData.map(l => LearnerSchema.parse(l)),
      total: total
    };
  }

  // Learner Invitations Management CRM Endpoints
  static async getLearnerInvitations(schoolId: string, status?: string): Promise<any[]> {
    console.log(`📩 [SchoolAPI.getLearnerInvitations] Fetching invitations for school: ${schoolId}`);
    const url = `/api/v1/invitations?school_id=${schoolId}${status ? `&status=${status}` : ''}`;
    const response = await apiClient.get(url, z.any());
    const invitations = response.invitations || response.data?.invitations || response.data || (Array.isArray(response) ? response : []);
    return Array.isArray(invitations) ? invitations : [];
  }

  // Teacher Invitations Management Endpoints
  static async getTeacherInvitations(schoolId: string, status?: string): Promise<any[]> {
    console.log(`📩 [SchoolAPI.getTeacherInvitations] Fetching teacher invitations for school: ${schoolId}`);
    const url = `/api/v1/invitations?school_id=${schoolId}&role=teacher${status ? `&status=${status}` : ''}`;
    const response = await apiClient.get(url, z.any());
    const invitations = response.invitations || response.data?.invitations || response.data || (Array.isArray(response) ? response : []);
    return Array.isArray(invitations) ? invitations : [];
  }

  static async getPendingLearnerInvitations(schoolId: string): Promise<any[]> {
    return this.getLearnerInvitations(schoolId, 'pending');
  }

  static async getExpiredLearnerInvitations(schoolId: string): Promise<any[]> {
    return this.getLearnerInvitations(schoolId, 'expired');
  }

  static async resendLearnerInvitation(token: string): Promise<any> {
    console.log(`📩 [SchoolAPI.resendLearnerInvitation] Resending invitation with token: ${token}`);
    return await apiClient.post(`/api/v1/invitations/${token}/resend`, {}, z.any());
  }

  static async cancelLearnerInvitation(token: string): Promise<any> {
    console.log(`📩 [SchoolAPI.cancelLearnerInvitation] Cancelling invitation with token: ${token}`);
    return await apiClient.post(`/api/v1/invitations/${token}/cancel`, {}, z.any());
  }

  static async acceptLearnerInvitation(token: string): Promise<any> {
    console.log(`📩 [SchoolAPI.acceptLearnerInvitation] Accepting invitation with token: ${token}`);
    return await apiClient.post(`/api/v1/invitations/${token}/admin_accept`, {}, z.any());
  }

  static async declineLearnerInvitation(token: string): Promise<any> {
    console.log(`📩 [SchoolAPI.declineLearnerInvitation] Declining invitation with token: ${token}`);
    return await apiClient.post(`/api/v1/invitations/${token}/decline`, {}, z.any());
  }

  // Request Access Management
  static async getRequestAccesses(schoolId: string): Promise<any[]> {
    console.log(`🔑 [SchoolAPI.getRequestAccesses] Fetching access requests for school: ${schoolId}`);
    try {
      const response = await apiClient.get(`/api/v1/request_accesses/school/${schoolId}`, z.any());
      const requests = response.request_accesses || response.data?.request_accesses || response.data || (Array.isArray(response) ? response : []);
      return Array.isArray(requests) ? requests : [];
    } catch (error) {
      console.warn('⚠️ [SchoolAPI.getRequestAccesses] Failed to fetch. Using fallback.', error);
      return [];
    }
  }

  static async approveRequestAccess(requestId: string): Promise<any> {
    console.log(`🔑 [SchoolAPI.approveRequestAccess] Approving request: ${requestId}`);
    return await apiClient.post(`/api/v1/request_accesses/approve`, { id: requestId }, z.any());
  }

  static async rejectRequestAccess(requestId: string): Promise<any> {
    console.log(`🔑 [SchoolAPI.rejectRequestAccess] Rejecting request: ${requestId}`);
    return await apiClient.post(`/api/v1/request_accesses/reject`, { id: requestId }, z.any());
  }

  // Bulk Upload
  static async bulkUploadLearners(schoolId: string, learners: any[]): Promise<any> {
    return await apiClient.post(`/api/v1/learners/bulk_upload`, {
      school_id: schoolId,
      learners
    }, z.any());
  }

  // Grade Learners
  static async getGradeLearners(schoolId: string, gradeId: string, page = 1, perPage = 100): Promise<Learner[]> {
    console.log(`📖 [SchoolAPI.getGradeLearners] Fetching learners for grade: ${gradeId} in school: ${schoolId}`);
    // Adhering to nested route: /api/v1/schools/:school_id/grades/:id/learners
    const endpoint = `/api/v1/schools/${schoolId}/grades/${gradeId}/learners?page=${page}&per_page=${perPage}`;
    const response = await apiClient.get(endpoint, z.any());

    // Normalize response shape: { learners: [...] } or { data: { learners: [...] } } or [...]
    const learnersData = response.learners || response.data?.learners || response.data || (Array.isArray(response) ? response : []);

    if (Array.isArray(learnersData)) {
      console.log(`✅ [SchoolAPI.getGradeLearners] Found ${learnersData.length} learners for grade ${gradeId}`);
      return learnersData.map(l => LearnerSchema.parse(l));
    }

    console.warn(`⚠️ [SchoolAPI.getGradeLearners] No learners found in response for grade ${gradeId}`, response);
    return [];
  }

  // Class Learners
  static async getClassLearners(schoolId: string, gradeId: string, classId: string): Promise<Learner[]> {
    console.log(`📖 [SchoolAPI.getClassLearners] Fetching learners for class: ${classId}`);
    const endpoint = `/api/v1/schools/${schoolId}/grades/${gradeId}/classes/${classId}/learners`;
    const response = await apiClient.get(endpoint, z.any());

    const learnersData = response.learners || response.data?.learners || response.data || (Array.isArray(response) ? response : []);

    if (Array.isArray(learnersData)) {
      return learnersData.map(l => LearnerSchema.parse(l));
    }
    return [];
  }

  // Global Search
  static async globalSearch(schoolId: string, query: string): Promise<any> {
    const response = await apiClient.get(`/api/v1/schools/${schoolId}/global_search?q=${encodeURIComponent(query)}`, z.any());
    const data = (response as any).data || response;
    return data.results || [];
  }

  // Learner Search
  static async searchLearners(schoolId: string, query: string): Promise<Learner[]> {
    const response = await apiClient.get(`/api/v1/learners/search?q=${encodeURIComponent(query)}&school_id=${schoolId}`, z.any());
    const learnersData = response.learners || response.data?.learners || response.data || (Array.isArray(response) ? response : []);

    if (Array.isArray(learnersData)) {
      return learnersData.map(l => LearnerSchema.parse(l));
    }
    return [];
  }

  // Legacy/Directory Support
  static async getDirectory(schoolId: string): Promise<{ admins: Participant[]; teachers: Participant[]; parents: Participant[] }> {
    const response = await apiClient.get(`/schools/${schoolId}/directory`, z.any());
    const data = (response as any).data || response;
    return {
      admins: data.admins || [],
      teachers: data.teachers || [],
      parents: data.parents || [],
    };
  }

  static async getTeacherProfile(teacherId: string): Promise<{ teacher: Teacher; stats: TeacherStats }> {
    const response = await apiClient.get(`/users/${teacherId}`, z.any());
    const data = (response as any).data || response;
    return {
      teacher: TeacherSchema.parse(data.teacher || data),
      stats: data.stats || { total_learners: 0, active_grades: 0, pending_invites: 0, parent_connection_rate: 0 }
    };
  }

  // Supply Requests API
  static async getSupplyRequests(schoolId: string, teacherId?: string, status?: string): Promise<any[]> {
    let url = `/api/v1/supply_requests?school_id=${schoolId}`;
    if (teacherId) url += `&teacher_id=${teacherId}`;
    if (status) url += `&status=${status}`;
    const response = await apiClient.get(url, z.any());
    const requests = response.supply_requests || response.data?.supply_requests || response.data || (Array.isArray(response) ? response : []);
    return Array.isArray(requests) ? requests : [];
  }

  static async getSupplySummary(schoolId: string, teacherId?: string): Promise<{ requested: number, approved: number, fulfilled: number, total: number }> {
    let url = `/api/v1/supply_requests/summary?school_id=${schoolId}`;
    if (teacherId) url += `&teacher_id=${teacherId}`;
    const response = await apiClient.get(url, z.any());
    const data = response.data || response.summary || response;
    return {
      requested: data.requested || data.total_requested || 0,
      approved: data.approved || data.total_approved || 0,
      fulfilled: data.fulfilled || data.total_fulfilled || 0,
      total: data.total || 0
    };
  }

  static async createSupplyRequest(payload: { school_id: string, teacher_id: string, item_type?: string, quantity: number, unit?: string, reason?: string }): Promise<any> {
    return await apiClient.post('/api/v1/supply_requests', {
      supply_request: {
        item_type: 'paper',
        unit: 'pages',
        ...payload
      },
      ...payload
    }, z.any());
  }

  static async approveSupplyRequest(id: string): Promise<any> {
    return await apiClient.patch(`/api/v1/supply_requests/${id}/approve`, {}, z.any());
  }

  static async rejectSupplyRequest(id: string, adminNote?: string): Promise<any> {
    return await apiClient.patch(`/api/v1/supply_requests/${id}/reject`, { admin_note: adminNote }, z.any());
  }

  static async fulfillSupplyRequest(id: string): Promise<any> {
    return await apiClient.patch(`/api/v1/supply_requests/${id}/fulfill`, {}, z.any());
  }

  // Terms & Academic Year API
  static async getTerms(schoolId: string, academicYear?: string): Promise<Term[]> {
    try {
      let url = `/api/v1/terms?school_id=${schoolId}`;
      if (academicYear) url += `&academic_year=${encodeURIComponent(academicYear)}`;
      const response = await apiClient.get(url, z.any());
      const terms = response.terms || response.data?.terms || response.data || (Array.isArray(response) ? response : []);
      return Array.isArray(terms) ? terms.map(t => TermSchema.parse(t)) : [];
    } catch (err) {
      console.warn(`⚠️ [SchoolAPI.getTerms] Error fetching terms:`, err);
      return [];
    }
  }

  static async getCurrentTerm(schoolId: string): Promise<{ current_term: Term | null; current_academic_year: string }> {
    try {
      const url = `/api/v1/terms/current?school_id=${schoolId}`;
      const response = await apiClient.get(url, z.any());
      const data = response.data || response;
      const rawTerm = data.current_term || data.term || null;
      const currentAcademicYear = String(
        data.current_academic_year ||
        data.academic_year ||
        rawTerm?.academic_year ||
        new Date().getFullYear()
      );

      return {
        current_term: rawTerm ? TermSchema.parse(rawTerm) : null,
        current_academic_year: currentAcademicYear
      };
    } catch (err) {
      console.warn(`⚠️ [SchoolAPI.getCurrentTerm] Error fetching current term:`, err);
      return {
        current_term: null,
        current_academic_year: new Date().getFullYear().toString()
      };
    }
  }

  static async createTerm(payload: {
    school_id: string;
    academic_year: string | number;
    term_number: number;
    name?: string;
    start_date: string;
    end_date: string;
    is_current?: boolean;
  }): Promise<Term> {
    const response = await apiClient.post('/api/v1/terms', { term: payload, ...payload }, z.any());
    const data = (response as any).data || response;
    const termData = data.term || data;
    return TermSchema.parse(termData);
  }

  static async updateTerm(id: string, payload: Partial<Term>): Promise<Term> {
    const response = await apiClient.patch(`/api/v1/terms/${id}`, { term: payload, ...payload }, z.any());
    const data = (response as any).data || response;
    const termData = data.term || data;
    return TermSchema.parse(termData);
  }

  static async deleteTerm(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/terms/${id}`, z.any());
  }
}

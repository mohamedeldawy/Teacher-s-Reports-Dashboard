import React from 'react';
import { User, CheckCircle2, ChevronRight, Download } from 'lucide-react';
import { TeacherCourse, LectureReport, TEACHER_REPORT_STATUS_LABELS } from '../types';
import { hasLectureReport, isArabic } from '../utils/parser';
import { TeacherAvatar, getTeacherPhotoUrl, isFemaleTeacher } from './TeacherAvatar';

interface TeacherCardsViewProps {
  courses: TeacherCourse[];
  lectureList: string[];
  onSelectLecture: (course: TeacherCourse, lectureId: string) => void;
}

function downloadTeacherHtml(course: TeacherCourse) {
  const esc = (value: unknown): string => {
    const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value ?? "—").replace(/[&<>"']/g, char => entities[char]);
  };
  const photoUrl = getTeacherPhotoUrl(course.teacher, course.subject, course.grade);
  const female = isFemaleTeacher(course.teacher);
  const fallbackSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="' + (female ? '#fce7f3' : '#e0f2fe') + '"/><circle cx="32" cy="27" r="13" fill="#e9b994"/><path d="M8 64c2-15 10-22 24-22s22 7 24 22" fill="' + (female ? '#a78bfa' : '#0f766e') + '"/><path d="M19 25c0-14 7-20 14-20 9 0 14 7 13 19-6-1-10-5-13-9-3 5-8 8-14 10" fill="' + (female ? '#513b35' : '#3c302d') + '"/></svg>';
  const fallbackImage = 'data:image/svg+xml,' + encodeURIComponent(fallbackSvg);
  const teacherImage = photoUrl
    ? '<img class="teacher-photo" src="' + esc(photoUrl) + '" alt="' + esc(course.teacher) + '" onerror="this.onerror=null;this.src=this.dataset.fallback" data-fallback="' + esc(fallbackImage) + '">'
    : '<img class="teacher-photo" src="' + esc(fallbackImage) + '" alt="' + esc(course.teacher) + '">';

  const previewFor = (rawUrl?: string, label = "Report file"): string => {
    if (!rawUrl) return '<div class="no-file">No ' + esc(label.toLowerCase()) + ' attached</div>';
    let previewUrl = rawUrl;
    const driveMatch = rawUrl.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([a-zA-Z0-9_-]+)/);
    if (driveMatch) previewUrl = 'https://drive.google.com/file/d/' + driveMatch[1] + '/preview';
    const cleanUrl = rawUrl.split("?")[0].toLowerCase();
    const link = '<a class="open-link" href="' + esc(rawUrl) + '" target="_blank" rel="noopener noreferrer">Open original file</a>';
    if (/\.(png|jpe?g|gif|webp|svg)$/i.test(cleanUrl)) {
      return '<div class="file-preview image-preview"><img src="' + esc(rawUrl) + '" alt="' + esc(label) + '" loading="lazy"></div>' + link;
    }
    if (/\.(mp4|webm|ogg|mov)$/i.test(cleanUrl)) {
      return '<div class="file-preview"><video controls preload="metadata" src="' + esc(rawUrl) + '"></video></div>' + link;
    }
    if (/\.(mp3|wav|m4a|aac)$/i.test(cleanUrl)) {
      return '<div class="file-preview"><audio controls preload="metadata" src="' + esc(rawUrl) + '"></audio></div>' + link;
    }
    return '<div class="file-preview document-preview"><iframe src="' + esc(previewUrl) + '" title="' + esc(label) + '" loading="lazy" allow="autoplay"></iframe></div>' + link;
  };

  const lecturesHtml = Object.values(course.lectures).map(lecture => {
    const reportStatus = lecture.teacherReportStatus
      ? TEACHER_REPORT_STATUS_LABELS[lecture.teacherReportStatus]
      : "Not specified";
    return '<article class="lecture">' +
      '<div class="lecture-heading"><h2>' + esc(lecture.lectureId) + '</h2><span class="status">' + esc(lecture.status) + '</span></div>' +
      '<p><b>Notes:</b> <span dir="auto">' + esc(lecture.note) + '</span></p>' +
      '<p><b>Teacher Report Status:</b> ' + esc(reportStatus) + '</p><p><b>Sent Date:</b> ' + esc(lecture.sentDate) + '</p>' +
      '<div class="file-grid">' +
      '<section class="file-section"><h3>Report File</h3>' + previewFor(lecture.fileUrl, "Report file") + '</section>' +
      '<section class="file-section"><h3>Attention File</h3>' + previewFor(lecture.attentionFileUrl, "Attention file") + '</section>' +
      '</div><p><b>Attention Date:</b> ' + esc(lecture.attentionDate) + '</p></article>';
  }).join("");
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>' + esc(course.teacher) + ' | Elkheta Teacher\'s Reports</title>' +
  '<style>*{box-sizing:border-box}body{font:14px Arial,sans-serif;background:#f1f5f9;color:#0f172a;padding:24px;margin:0}.page{max-width:1200px;margin:auto}' +
  '.header,.info,.lecture{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:18px;margin:14px 0}.header{display:flex;align-items:center;gap:16px}.header img.logo{width:60px;height:60px;object-fit:contain}.teacher-photo{width:88px;height:88px;object-fit:cover;border-radius:16px;border:1px solid #e2e8f0}' +
  '.teacher-heading{display:flex;align-items:center;gap:16px}.teacher-meta p{margin:5px 0;line-height:1.45}.teacher-summary{margin-top:14px;padding-top:12px;border-top:1px solid #e2e8f0}.teacher-summary p{margin:6px 0}.lectures{display:grid;grid-template-columns:1fr;gap:12px}.lecture-heading{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0}.lecture-heading h2{font-size:18px}.status{font-size:12px;color:#047857;font-weight:bold;text-transform:capitalize}' +
  '.file-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:14px}.file-section{min-width:0;border:1px solid #e2e8f0;border-radius:10px;padding:10px;background:#f8fafc}.file-section h3{font-size:13px;margin:0 0 8px}.file-preview{height:280px;background:#e2e8f0;border-radius:7px;overflow:hidden}.file-preview iframe{width:100%;height:100%;border:0;background:white}.file-preview img,.file-preview video{width:100%;height:100%;object-fit:contain}.file-preview audio{width:95%;margin:110px 2.5%}.open-link{display:inline-block;margin-top:8px;color:#0f766e;font-size:12px}.no-file{padding:18px;color:#94a3b8;font-size:12px;background:#f1f5f9;border-radius:7px}a{overflow-wrap:anywhere}@media print{body{background:#fff;padding:0}.file-preview{height:240px}.lecture{break-inside:avoid}}</style></head><body><main class="page">' +
  '<header class="header"><img class="logo" src="https://raw.githubusercontent.com/mohamedeldawy/Teacher-s-Reports-Dashboard/main/public/elkheta-logo.jpg" alt="Elkheta logo"><div><h1>Teacher Reports Dashboard</h1><p>Individual Teacher Report By Quality Department</p></div></header>' +
  '<section class="info"><div class="teacher-heading">' + teacherImage + '<div class="teacher-meta"><h2>' + esc(course.teacher) + '</h2><p><b>Subject:</b> ' + esc(course.subject) + '</p><p><b>Category:</b> ' + esc(course.subjectCategory) + '</p><p><b>Grade:</b> ' + esc(course.gradeLabel) + ' (' + esc(course.grade) + ')</p></div></div>' +
  '<div class="teacher-summary"><p><b>Completion:</b> ' + esc(course.completedLectures) + ' / ' + esc(course.totalLectures) + ' (' + esc(course.completionRate) + '%)</p><p><b>Section:</b> ' + esc(course.rawHeader) + '</p><p><b>ID:</b> ' + esc(course.id) + '</p></div></section>' +
  '<h2>All Lecture Details</h2><main class="lectures">' + lecturesHtml + '</main><footer>Elkheta Teacher\'s Reports • Generated ' + esc(new Date().toLocaleString()) + '</footer></main></body></html>';
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const link = document.createElement("a");
  const safeName = course.teacher.replace(/[^a-z0-9-_ ]/gi, "").trim().replace(/\s+/g, "-") || "Teacher";
  link.href = url; link.download = "Elkheta-Teacher-Report-" + safeName + "-" + course.grade + ".html";
  document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
}
export const TeacherCardsView: React.FC<TeacherCardsViewProps> = ({
  courses,
  lectureList,
  onSelectLecture,
}) => {
  if (courses.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
        <User className="w-10 h-10 text-slate-300 mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-700">No teachers found</p>
        <p className="text-xs text-slate-400 mt-1">Adjust your subject or grade filters</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {courses.map(course => {
        const reportedLectures = (Object.values(course.lectures) as LectureReport[]).filter(
          lecture => hasLectureReport(lecture) || lecture.sentDate || lecture.teacherReportStatus
        );
        const courseLectureList = lectureList.filter(lectureId => course.lectures[lectureId]);

        return (
          <div
            key={course.id}
            className="bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between overflow-hidden"
          >
            {/* Header info */}
            <div className="p-4 border-b border-slate-100 bg-gradient-to-b from-slate-50/70 to-white">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <TeacherAvatar
                    teacherName={course.teacher}
                    subject={course.subject}
                    grade={course.grade}
                    className="w-14 h-14 rounded-2xl"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug">
                      {course.teacher}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{course.subject}</p>
                  </div>
                </div>

                <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                  {course.grade}
                </span>
              </div>

              {/* Progress bar */}
              <div className="mt-4">
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-medium text-slate-500">Lecture Completion</span>
                  <span className="font-bold text-emerald-700">
                    {course.completedLectures} / {course.totalLectures || lectureList.length} ({course.completionRate}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                    style={{ width: `${course.completionRate}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Lecture Pills Grid */}
            <div className="p-4 bg-white flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                  Lectures (Click to View / Edit)
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {courseLectureList.map(lecId => {
                    const lecture = course.lectures[lecId];
                    const hasReport = Boolean(lecture && hasLectureReport(lecture));
                    const reportText = lecture?.note || (lecture?.fileUrl ? 'View report file' : '');

                    return (
                      <button
                        key={lecId}
                        onClick={() => onSelectLecture(course, lecId)}
                        className={`py-1 px-1.5 rounded text-center text-xs font-medium border transition cursor-pointer flex items-center justify-center gap-0.5 ${
                          hasReport
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 font-bold'
                            : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100 hover:text-slate-600'
                        }`}
                        title={[
                          hasReport ? `${lecId}: ${reportText}` : lecId,
                          lecture?.sentDate && `Sent: ${lecture.sentDate}`,
                          lecture?.teacherReportStatus &&
                            TEACHER_REPORT_STATUS_LABELS[lecture.teacherReportStatus],
                        ].filter(Boolean).join(' · ')}
                      >
                        {hasReport && <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />}
                        <span>{lecId}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Latest submitted reports list */}
              {reportedLectures.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 mb-2 flex items-center justify-between">
                    <span>Reported Updates ({reportedLectures.length})</span>
                    <span className="text-[10px] text-emerald-600 font-normal">Active notes</span>
                  </p>

                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1 scrollbar-thin">
                    {reportedLectures.map(lec => {
                      const isArabicText = isArabic(lec.note);
                      return (
                        <div
                          key={lec.lectureId}
                          onClick={() => onSelectLecture(course, lec.lectureId)}
                          className="p-2 rounded-lg bg-emerald-50/50 border border-emerald-100 hover:bg-emerald-50 text-xs transition cursor-pointer"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-emerald-800 text-[11px]">
                              {lec.lectureId}
                            </span>
                            <span
                              className={`text-[10px] font-medium ${
                                lec.status === 'issue'
                                  ? 'text-amber-700'
                                  : hasLectureReport(lec)
                                    ? 'text-emerald-600'
                                    : 'text-indigo-600'
                              }`}
                            >
                              {lec.status === 'issue'
                                ? 'Attention'
                                : hasLectureReport(lec)
                                  ? 'Completed'
                                  : 'Response recorded'}
                            </span>
                          </div>
                          {(lec.note || lec.fileUrl) && (
                            <p
                              dir={isArabicText ? 'rtl' : 'ltr'}
                              className={`text-xs text-slate-800 ${
                                isArabicText ? 'text-right' : 'text-left'
                              }`}
                            >
                              {lec.note || 'View report file'}
                            </p>
                          )}
                          {(lec.sentDate || lec.teacherReportStatus) && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {lec.sentDate && (
                                <span className="inline-flex items-center rounded-md border border-sky-200 bg-sky-50 px-2 py-1 text-[10px] font-semibold text-sky-800">
                                  Sent {lec.sentDate}
                                </span>
                              )}
                              {lec.teacherReportStatus && (
                                <span className={`inline-flex items-center rounded-md border px-2 py-1 text-[10px] font-semibold ${
                                  lec.teacherReportStatus === 'approved'
                                    ? 'border-emerald-200 bg-emerald-100 text-emerald-800'
                                    : lec.teacherReportStatus === 'argument'
                                      ? 'border-amber-200 bg-amber-100 text-amber-900'
                                      : 'border-rose-200 bg-rose-100 text-rose-800'
                                }`}>
                                  {TEACHER_REPORT_STATUS_LABELS[lec.teacherReportStatus]}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Card footer */}
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="truncate max-w-[180px]" title={course.rawHeader}>
                {course.rawHeader}
              </span>
              <button
                onClick={() => downloadTeacherHtml(course)}
                title="Download all teacher data as an HTML report"
                className="text-emerald-700 hover:text-emerald-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download HTML
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

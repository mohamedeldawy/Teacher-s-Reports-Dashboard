import React from 'react';
import { User, CheckCircle2, ChevronRight, Download } from 'lucide-react';
import { TeacherCourse, LectureReport, TEACHER_REPORT_STATUS_LABELS } from '../types';
import { hasLectureReport, isArabic } from '../utils/parser';
import { TeacherAvatar } from './TeacherAvatar';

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
  const lecturesHtml = Object.values(course.lectures).map(lecture => {
    const reportStatus = lecture.teacherReportStatus
      ? TEACHER_REPORT_STATUS_LABELS[lecture.teacherReportStatus]
      : "Not specified";
    return \`<article class="lecture">
      <h2>\${esc(lecture.lectureId)} <span class="status">\${esc(lecture.status)}</span></h2>
      <p><b>Notes:</b> <span dir="auto">\${esc(lecture.note)}</span></p>
      <p><b>Report URL:</b> \${lecture.fileUrl ? \`<a href="\${esc(lecture.fileUrl)}">\${esc(lecture.fileUrl)}</a>\` : "—"}</p>
      <p><b>Done File:</b> \${lecture.doneFileUrl ? \`<a href="\${esc(lecture.doneFileUrl)}">\${esc(lecture.doneFileUrl)}</a>\` : "—"}</p>
      <p><b>Attention File:</b> \${lecture.attentionFileUrl ? \`<a href="\${esc(lecture.attentionFileUrl)}">\${esc(lecture.attentionFileUrl)}</a>\` : "—"}</p>
      <p><b>Attention Date:</b> \${esc(lecture.attentionDate)}</p><p><b>Sent Date:</b> \${esc(lecture.sentDate)}</p>
      <p><b>Teacher Report Status:</b> \${esc(reportStatus)}</p><p><b>Timestamp:</b> \${esc(lecture.timestamp)}</p><p><b>Updated By:</b> \${esc(lecture.updatedBy)}</p>
    </article>\`;
  }).join("");
  const html = \`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>\${esc(course.teacher)} | Elkheta Teacher's Reports</title>
  <style>body{font:14px Arial,sans-serif;background:#f1f5f9;color:#0f172a;padding:24px}.header,.info,.lecture{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:18px;margin:14px 0}.header{display:flex;align-items:center;gap:16px}.header img{width:60px;height:60px;object-fit:cover;border-radius:10px}.lectures{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px}.lecture h2{font-size:17px;border-bottom:1px solid #e2e8f0;padding-bottom:8px}.status{float:right;font-size:12px;color:#047857}a{color:#0f766e;overflow-wrap:anywhere}</style></head><body>
  <header class="header"><img src="https://raw.githubusercontent.com/mohamedeldawy/Teacher-s-Reports-Dashboard/main/public/elkheta-logo.jpg" alt="Elkheta logo"><div><h1>Elkheta Teacher's Reports</h1><p>Teacher Reports Dashboard • Individual Teacher Report</p></div></header>
  <section class="info"><h2>\${esc(course.teacher)}</h2><p><b>Subject:</b> \${esc(course.subject)} | <b>Category:</b> \${esc(course.subjectCategory)} | <b>Grade:</b> \${esc(course.gradeLabel)} (\${esc(course.grade)})</p>
  <p><b>Completion:</b> \${esc(course.completedLectures)} / \${esc(course.totalLectures)} (\${esc(course.completionRate)}%)</p><p><b>Section:</b> \${esc(course.rawHeader)} | <b>ID:</b> \${esc(course.id)}</p></section>
  <h2>All Lecture Details</h2><main class="lectures">\${lecturesHtml}</main><footer>Elkheta Teacher's Reports • Generated \${esc(new Date().toLocaleString())}</footer></body></html>\`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const link = document.createElement("a");
  const safeName = course.teacher.replace(/[^a-z0-9-_ ]/gi, "").trim().replace(/\s+/g, "-") || "Teacher";
  link.href = url; link.download = \`Elkheta-Teacher-Report-\${safeName}-\${course.grade}.html\`;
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
                onClick={() => downloadTeacherHtml(course)} title=\"Download all teacher data as an HTML report\"
                className="text-emerald-700 hover:text-emerald-800 font-semibold inline-flex items-center gap-0.5 cursor-pointer"
              >
                Inspect <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

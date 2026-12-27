import { TeacherCourse, LectureReport, LectureStatus, TeacherReportStatus } from '../types';

export function isArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export function formatGradeLabel(grade: string): string {
  const normalized = grade.trim().toLowerCase();
  switch (normalized) {
    case 'jr4':
    case 'p4':
      return 'Junior 4 (Primary 4)';
    case 'jr5':
    case 'p5':
      return 'Junior 5 (Primary 5)';
    case 'jr6':
    case 'p6':
      return 'Junior 6 (Primary 6)';
    case 'm1':
    case 'prep1':
      return 'Middle 1 (Prep 1)';
    case 'm2':
    case 'prep2':
      return 'Middle 2 (Prep 2)';
    case 'm3':
    case 'prep3':
      return 'Middle 3 (Prep 3)';
    case 'sec1':
      return 'Secondary 1';
    case 'sec2':
      return 'Secondary 2';
    case 'sec3':
      return 'Secondary 3';
    default:
      return grade.trim();
  }
}

export function parseHeaderCode(header: string): {
  subject: string;
  subjectCategory: string;
  grade: string;
  gradeLabel: string;
  teacher: string;
} {
  const cleanHeader = header.trim();
  const parts = cleanHeader.split('-').map(p => p.trim()).filter(Boolean);

  let subjectCategory = 'General';
  let subject = cleanHeader;
  let grade = 'General';
  let teacher = cleanHeader;

  if (parts.length >= 4) {
    // e.g. ["Sci", "En", "Jr4", "Nada Hassan"]
    const rawSubj = parts[0].toLowerCase();
    const lang = parts[1].toLowerCase();
    grade = parts[2].toUpperCase();
    teacher = parts.slice(3).join('-');

    if (rawSubj.startsWith('sci')) {
      subjectCategory = 'Science';
      subject = lang.includes('en') ? 'Science (English)' : 'Science (Arabic)';
    } else if (rawSubj === 'ss') {
      subjectCategory = 'Social Studies';
      subject = 'Social Studies';
    } else if (rawSubj === 'phl' || rawSubj === 'phil') {
      subjectCategory = 'Philosophy';
      subject = 'Philosophy';
    } else if (rawSubj === 'hx' || rawSubj.startsWith('hist')) {
      subjectCategory = 'History';
      subject = 'History';
    } else if (rawSubj === 'phy') {
      subjectCategory = 'Physics';
      subject = 'Physics';
    } else if (rawSubj === 'isc' || rawSubj.startsWith('integrated')) {
      subjectCategory = 'Integrated Science';
      subject = 'Integrated Science';
    } else if (rawSubj.startsWith('math')) {
      subjectCategory = 'Math';
      subject = lang.includes('en') ? 'Math (English)' : 'Math (Arabic)';
    } else if (rawSubj.startsWith('ar')) {
      subjectCategory = 'Arabic';
      subject = 'Arabic Language';
    } else if (rawSubj.startsWith('en')) {
      subjectCategory = 'English';
      subject = 'English Language';
    } else {
      subjectCategory = parts[0];
      subject = `${parts[0]} (${parts[1]})`;
    }
  } else if (parts.length === 3) {
    // e.g. ["Science", "M1", "Fady"] or ["Math", "Jr4", "Hany"]
    const rawSubj = parts[0].toLowerCase();
    grade = parts[1].toUpperCase();
    teacher = parts[2];

    if (rawSubj.startsWith('sci')) {
      subjectCategory = 'Science';
      subject = 'Science';
    } else if (rawSubj === 'ss') {
      subjectCategory = 'Social Studies';
      subject = 'Social Studies';
    } else if (rawSubj === 'phl' || rawSubj === 'phil') {
      subjectCategory = 'Philosophy';
      subject = 'Philosophy';
    } else if (rawSubj === 'hx' || rawSubj.startsWith('hist')) {
      subjectCategory = 'History';
      subject = 'History';
    } else if (rawSubj === 'phy') {
      subjectCategory = 'Physics';
      subject = 'Physics';
    } else if (rawSubj === 'isc' || rawSubj.startsWith('integrated')) {
      subjectCategory = 'Integrated Science';
      subject = 'Integrated Science';
    } else if (rawSubj.startsWith('math')) {
      subjectCategory = 'Math';
      subject = 'Math';
    } else if (rawSubj.startsWith('ar')) {
      subjectCategory = 'Arabic';
      subject = 'Arabic';
    } else if (rawSubj.startsWith('en')) {
      subjectCategory = 'English';
      subject = 'English';
    } else {
      subjectCategory = parts[0];
      subject = parts[0];
    }
  } else if (parts.length === 2) {
    const rawSubj = parts[0].toLowerCase();
    grade = parts[0].toUpperCase();
    teacher = parts[1];

    if (rawSubj === 'hx' || rawSubj.startsWith('hist')) {
      subjectCategory = 'History';
      subject = 'History';
    } else {
      subjectCategory = 'General';
      subject = 'General';
    }
  }

  return {
    subject,
    subjectCategory,
    grade,
    gradeLabel: formatGradeLabel(grade),
    teacher: teacher.replace(/\t/g, '').trim(),
  };
}

export function detectLectureStatus(note: string): LectureStatus {
  const trimmed = note.trim();
  if (!trimmed) return 'pending';

  const lower = trimmed.toLowerCase();
  if (
    lower.includes('مشكلة') ||
    lower.includes('لم يحضر') ||
    lower.includes('غياب') ||
    lower.includes('عطل') ||
    lower.includes('issue') ||
    lower.includes('alert') ||
    lower.includes('تأجيل') ||
    lower.includes('ملغية') ||
    lower.includes('اعتذار') ||
    lower.includes('canceled') ||
    lower.includes('cancelled')
  ) {
    return 'issue';
  }
  return 'completed';
}

export function hasLectureReport(lecture: Pick<LectureReport, 'note' | 'fileUrl'>): boolean {
  return Boolean(lecture.note.trim() || lecture.fileUrl?.trim());
}

/**
 * Split CSV lines taking quotes into account
 */
function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((char === ',' || char === '\t') && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  const cells = result.map(c => c.trim());
  while (cells.length > 0 && !cells[cells.length - 1]) cells.pop();
  return cells;
}

function normalizeLectureId(value: string): string {
  const normalized = value.trim();
  const match = normalized.match(/^(?:lecture|lec|l)\s*(\d+)$/i);
  return match ? `L${Number(match[1])}` : normalized;
}

function sortLectureIds(a: string, b: string): number {
  const numberA = a.match(/^L(\d+)$/i)?.[1];
  const numberB = b.match(/^L(\d+)$/i)?.[1];
  if (numberA && numberB) return Number(numberA) - Number(numberB);
  if (numberA) return -1;
  if (numberB) return 1;
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

export function getGoogleDrivePreviewUrl(fileUrl: string): string | null {
  try {
    const url = new URL(fileUrl);
    if (
      url.protocol !== 'https:' ||
      (url.hostname !== 'drive.google.com' && url.hostname !== 'docs.google.com')
    ) {
      return null;
    }

    const fileId = url.pathname.match(/\/d\/([^/]+)/)?.[1] || url.searchParams.get('id');
    return fileId
      ? `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`
      : null;
  } catch {
    return null;
  }
}

const SPREADSHEET_FIELD_LABELS = new Set([
  'lecture', 'lectures', 'teacher', 'teacher name', "teacher's name",
  'grade', 'date', 'report', 'report file', 'report url', 'report link',
  'status', 'lecture status', 'subject', 'notes', 'note', 'file',
  'file url', 'file link', 'url', 'link', 'sent date', 'date sent',
  'attention', 'attention date', 'attention file', 'attention file url',
  'done', 'done date', 'done file', 'done file url',
]);

export function isPlaceholderTeacherLabel(value: string): boolean {
  const normalized = value
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ');
  // Only exact spreadsheet column labels are placeholders. Blank/unknown values are not enough to discard a real course.\n  return SPREADSHEET_FIELD_LABELS.has(normalized);
}

function isHeaderRow(cells: string[]): boolean {
  const firstCell = cells[0]?.trim().toLowerCase();
  return firstCell === 'lectures' || firstCell === 'lecture' || firstCell === 'حصة';
}

function getTeacherGradeReportGroups(cells: string[]): Array<{ start: number; width: number }> {
  const groups: Array<{ start: number; width: number }> = [];

  // Locate every repeated section by its own column labels rather than assuming
  // the whole sheet row is an exact multiple of one fixed group width.
  for (let start = 0; start < cells.length; start++) {
    const firstHeader = cells[start]?.trim().toLowerCase();
    if (firstHeader !== 'lectures' && firstHeader !== 'lecture') continue;

    const searchEnd = Math.min(cells.length, start + 10);
    let teacherIndex = -1;
    let gradeIndex = -1;
    let reportIndex = -1;

    for (let index = start + 1; index < searchEnd; index++) {
      const header = cells[index]?.trim().toLowerCase();
      if (header === 'teacher' && teacherIndex === -1) {
        teacherIndex = index;
      } else if (header === 'grade' && gradeIndex === -1) {
        gradeIndex = index;
      } else if (header === 'report' && reportIndex === -1) {
        reportIndex = index;
      }
    }

    if (teacherIndex > start && gradeIndex > teacherIndex && reportIndex > gradeIndex) {
      groups.push({ start, width: reportIndex - start + 1 });
    }
  }

  return groups;
}

function getReportColumnIndexes(headers: string[], start: number, groupWidth: number): {
  lecture: number;
  teacher?: number;
  grade?: number;
  report?: number;
  sentDate?: number;
  teacherReportStatus?: number;
  lectureStatus?: number;
  attentionFileUrl?: number;
  doneFileUrl?: number;
  fileUrl?: number;
} {
  const result: {
    lecture: number;
    teacher?: number;
    grade?: number;
    report?: number;
    sentDate?: number;
    teacherReportStatus?: number;
    lectureStatus?: number;
    attentionFileUrl?: number;
    doneFileUrl?: number;
    fileUrl?: number;
  } = { lecture: start };

  for (let index = start; index < start + groupWidth; index++) {
    const header = headers[index]?.trim().toLowerCase() || '';
    if (header === 'lectures' || header === 'lecture') {
      result.lecture = index;
    } else if (header === 'teacher') {
      result.teacher = index;
    } else if (header === 'grade') {
      result.grade = index;
    } else if (header === 'report') {
      result.report = index;
    } else if (header.includes('attention') && (header.includes('file') || header.includes('url') || header.includes('link'))) {
      result.attentionFileUrl = index;
    } else if ((header === 'done' || header.includes('done file') || header.includes('done url') || header.includes('completed file')) && (header === 'done' || header.includes('file') || header.includes('url'))) {
      result.doneFileUrl = index;
    } else if (header === 'lecture status' || header === 'status' || header === 'state' || header === 'حالة الحصة') {
      result.lectureStatus = index;
    } else if (['file url', 'file link', 'report url', 'url', 'link'].includes(header)) {
      result.fileUrl = index;
    } else if (header.includes('date') || header.includes('sent')) {
      result.sentDate = index;
    } else if (
      header.includes('teacher report status') ||
      header.includes('conversation') ||
      header.includes('approval') ||
      header.includes('response') ||
      header.includes('feedback') ||
      header.includes('confirm')
    ) {
      result.teacherReportStatus = index;
    } else if (header.includes('status') || header.includes('state')) {
      result.teacherReportStatus = index;
    }
  }

  if (
    groupWidth === 6 &&
    result.sentDate === undefined &&
    result.grade !== undefined &&
    result.teacherReportStatus !== undefined &&
    result.report !== undefined
  ) {
    const dateColumn = result.grade + 1;
    if (dateColumn + 1 === result.teacherReportStatus && dateColumn + 2 === result.report) {
      result.sentDate = dateColumn;
    }
  }

  return result;
}

function parseTeacherReportStatus(value: string): TeacherReportStatus | undefined {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return undefined;
  if (
    normalized.includes('reject') ||
    normalized.includes('رفض') ||
    normalized.includes('مرفوض')
  ) return 'rejected';
  if (
    normalized.includes('argument') ||
    normalized.includes('dispute') ||
    normalized.includes('objection') ||
    normalized.includes('اعتراض') ||
    normalized.includes('جدل') ||
    normalized.includes('نقاش')
  ) return 'argument';
  if (
    normalized.includes('approv') ||
    normalized.includes('accept') ||
    normalized.includes('موافق') ||
    normalized.includes('اعتماد') ||
    normalized.includes('مقبول')
  ) return 'approved';
  return undefined;
}

function parseReportLectureStatus(value: string, hasReport: boolean, hasAttentionFile = false, hasDoneFile = false): LectureStatus {
  const normalized = value.trim().toLowerCase();
  if (hasDoneFile) return 'completed';
  if (hasAttentionFile || /^(attention|attn|issue|requires attention|needs attention|متابعة|مشكلة)$/.test(normalized)) {
    return 'issue';
  }
  return hasReport ? 'completed' : 'pending';
}

function isTeacherGradeReportHeader(cells: string[]): boolean {
  return getTeacherGradeReportGroups(cells).length > 0;
}

function parseTeacherGradeReportSheet(rows: string[][]): {
  courses: TeacherCourse[];
  allLectureIds: string[];
} {
  const courseMap = new Map<string, TeacherCourse>();
  const lectureSet = new Set<string>();
  let activeCourses: Array<TeacherCourse | undefined> = [];
  let activeHeaders: string[] = [];
  let activeGroups: Array<{ start: number; width: number }> = [];

  for (const row of rows) {
    const rowGroups = getTeacherGradeReportGroups(row);
    if (rowGroups.length > 0) {
      activeGroups = rowGroups;
      activeCourses = new Array<TeacherCourse | undefined>(rowGroups.length);
      activeHeaders = row;
      continue;
    }

    // A new Lectures row that does not match the active header format is still a
    // header row. Never parse its labels (Teacher, Grade, Date, etc.) as data.
    if (isHeaderRow(row)) {
      activeGroups = [];
      activeCourses = [];
      activeHeaders = [];
      continue;
    }

    if (activeGroups.length === 0 || activeHeaders.length === 0) continue;

    for (let group = 0; group < activeGroups.length; group++) {
      const { start, width } = activeGroups[group];
      const columnIndexes = getReportColumnIndexes(activeHeaders, start, width);
      if (columnIndexes.teacher === undefined || columnIndexes.grade === undefined || columnIndexes.report === undefined) {
        continue;
      }

      const rawLectureId = row[columnIndexes.lecture]?.trim() || '';
      if (!rawLectureId) continue;
      const lectureId = normalizeLectureId(rawLectureId);

      lectureSet.add(lectureId);

      const previousCourse = activeCourses[group];
      const rawHeader = row[columnIndexes.teacher]?.trim() || previousCourse?.rawHeader || '';
      const grade = row[columnIndexes.grade]?.trim() || previousCourse?.grade || '';
      if (!rawHeader || !grade) continue;
      // Only reject a header label in the Teacher column. Grade/course labels
      // such as "Old Course" are valid data and must never discard the teacher.
      if (isPlaceholderTeacherLabel(rawHeader)) {
        activeCourses[group] = undefined;
        continue;
      }

      const courseKey = `${rawHeader.toLowerCase()}::${grade.toLowerCase()}`;
      let course = courseMap.get(courseKey);
      if (!course) {
        const meta = parseHeaderCode(rawHeader);
        course = {
          id: courseKey,
          rawHeader,
          subject: meta.subject,
          subjectCategory: meta.subjectCategory,
          grade,
          gradeLabel: formatGradeLabel(grade),
          teacher: meta.teacher,
          lectures: {},
          totalLectures: 0,
          completedLectures: 0,
          completionRate: 0,
        };
        courseMap.set(courseKey, course);
      }
      activeCourses[group] = course;

      const reportValue = row[columnIndexes.report]?.trim() || '';
      const reportUrl = getGoogleDrivePreviewUrl(reportValue) ? reportValue : '';
      const note = reportUrl ? '' : reportValue;
      const extraFileUrl = columnIndexes.fileUrl === undefined ? '' : row[columnIndexes.fileUrl]?.trim() || '';
      const sentDate = columnIndexes.sentDate === undefined
        ? undefined
        : row[columnIndexes.sentDate]?.trim() || undefined;
      const attentionFileUrl = columnIndexes.attentionFileUrl === undefined ? '' : row[columnIndexes.attentionFileUrl]?.trim() || '';
      const doneFileUrl = columnIndexes.doneFileUrl === undefined ? '' : row[columnIndexes.doneFileUrl]?.trim() || '';
      const rawFileUrl = reportUrl || extraFileUrl;
      const lectureStatusValue = columnIndexes.lectureStatus === undefined
        ? ''
        : row[columnIndexes.lectureStatus]?.trim() || '';
      const teacherReportStatus = columnIndexes.teacherReportStatus === undefined
        ? ''
        : row[columnIndexes.teacherReportStatus] || '';
      const inferredAttentionUrl = attentionFileUrl || (rawFileUrl && /^(attention|attn|issue|requires attention|needs attention|متابعة|مشكلة)$/i.test(lectureStatusValue) ? rawFileUrl : '');
      const inferredDoneUrl = doneFileUrl || (rawFileUrl && !inferredAttentionUrl ? rawFileUrl : '');
      course.lectures[lectureId] = {
        lectureId,
        note,
        status: parseReportLectureStatus(lectureStatusValue, Boolean(note || rawFileUrl || attentionFileUrl || doneFileUrl), Boolean(inferredAttentionUrl), Boolean(inferredDoneUrl)),
        sentDate,
        teacherReportStatus: columnIndexes.teacherReportStatus === undefined
          ? undefined
          : parseTeacherReportStatus(teacherReportStatus),
        fileUrl: inferredDoneUrl || inferredAttentionUrl || undefined,
        attentionFileUrl: inferredAttentionUrl || undefined,
        doneFileUrl: inferredDoneUrl || undefined,
        timestamp: note || inferredAttentionUrl || inferredDoneUrl ? 'Recently submitted' : undefined,
      };
    }
  }

  const courses = Array.from(courseMap.values()).map(course => {
    const lectureEntries = Object.values(course.lectures);
    const total = lectureEntries.length;
    const completed = lectureEntries.filter(lecture => lecture.status === 'completed' && hasLectureReport(lecture)).length;

    return {
      ...course,
      totalLectures: total,
      completedLectures: completed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });

  const allLectureIds = Array.from(lectureSet).sort(sortLectureIds);

  return { courses, allLectureIds };
}

/**
 * Robust parser that handles horizontally and vertically stacked spreadsheet exports
 */
export function parseSpreadsheet(csvRaw: string): {
  courses: TeacherCourse[];
  allLectureIds: string[];
} {
  const rawLines = csvRaw
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0);

  if (rawLines.length === 0) {
    return { courses: [], allLectureIds: [] };
  }

  const rows = rawLines.map(parseCsvLine);
  if (rows.some(isTeacherGradeReportHeader)) {
    return parseTeacherGradeReportSheet(rows);
  }

  // Find all block starts by matching the header label, not lecture data rows.
  const blockStartIndices: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (isHeaderRow(rows[i])) {
      blockStartIndices.push(i);
    }
  }

  // If no explicit "Lectures" header line found, treat line 0 as header
  if (blockStartIndices.length === 0) {
    blockStartIndices.push(0);
  }

  const courseMap = new Map<string, TeacherCourse>();
  const lectureSet = new Set<string>();

  for (let b = 0; b < blockStartIndices.length; b++) {
    const startIdx = blockStartIndices[b];
    const nextStartIdx = b + 1 < blockStartIndices.length ? blockStartIndices[b + 1] : rows.length;

    const headerCells = rows[startIdx];
    // Pairs: (0, 1), (2, 3), (4, 5)...
    // 0 is "Lectures", 1 is Teacher Header
    const columnPairs: Array<{
      lectureColIdx: number;
      reportColIdx: number;
      headerText: string;
      parsedMeta: ReturnType<typeof parseHeaderCode>;
    }> = [];

    for (let c = 0; c < headerCells.length; c += 2) {
      const headerText = headerCells[c + 1];
      if (
        headerText &&
        headerText.trim().length > 0 &&
        !isPlaceholderTeacherLabel(headerText)
      ) {
        const meta = parseHeaderCode(headerText);
        columnPairs.push({
          lectureColIdx: c,
          reportColIdx: c + 1,
          headerText,
          parsedMeta: meta,
        });
      }
    }

    // Now iterate rows in this block (from startIdx + 1 to nextStartIdx - 1)
    for (let r = startIdx + 1; r < nextStartIdx; r++) {
      const rowCells = rows[r];
      if (rowCells.length === 0) continue;

      for (const pair of columnPairs) {
        const rawLectureId = rowCells[pair.lectureColIdx]?.trim() || '';
        if (!rawLectureId) continue;

        const lectureId = normalizeLectureId(rawLectureId);
        lectureSet.add(lectureId);

        const note = rowCells[pair.reportColIdx]?.trim() || '';
        const courseKey = pair.headerText.trim();

        let course = courseMap.get(courseKey);
        if (!course) {
          course = {
            id: courseKey,
            rawHeader: pair.headerText,
            subject: pair.parsedMeta.subject,
            subjectCategory: pair.parsedMeta.subjectCategory,
            grade: pair.parsedMeta.grade,
            gradeLabel: pair.parsedMeta.gradeLabel,
            teacher: pair.parsedMeta.teacher,
            lectures: {},
            totalLectures: 0,
            completedLectures: 0,
            completionRate: 0,
          };
          courseMap.set(courseKey, course);
        }

        const status = detectLectureStatus(note);
        course.lectures[lectureId] = {
          lectureId,
          note,
          status,
          timestamp: note ? 'Recently submitted' : undefined,
        };
      }
    }
  }

  // Calculate lecture summary stats for each course
  const courses: TeacherCourse[] = Array.from(courseMap.values()).map(course => {
    const lectureEntries = Object.values(course.lectures);
    const total = lectureEntries.length;
    const completed = lectureEntries.filter(l => l.status === 'completed' && hasLectureReport(l)).length;
    return {
      ...course,
      totalLectures: total,
      completedLectures: completed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });

  // Sort lecture IDs naturally: L1, L2, L3, ... L10, L11, etc.
  const sortedLectures = Array.from(lectureSet).sort(sortLectureIds);

  // Default to L1..L15 if none found
  const allLectureIds = sortedLectures.length > 0 
    ? sortedLectures 
    : Array.from({ length: 15 }, (_, i) => `L${i + 1}`);

  return { courses, allLectureIds };
}

export function parseSpreadsheetTabs(
  tabs: ReadonlyArray<{ name: string; csv: string }>
): {
  courses: TeacherCourse[];
  allLectureIds: string[];
} {
  const courses: TeacherCourse[] = [];
  const lectureSet = new Set<string>();

  for (const tab of tabs) {
    const result = parseSpreadsheet(tab.csv);
    const normalizedTab = tab.name.trim().toLowerCase();
    const tabSubject = normalizedTab === 'english'
      ? { subject: 'English', category: 'English' }
      : normalizedTab === 'science-en'
        ? { subject: 'Science (English)', category: 'Science (English)' }
      : normalizedTab === 'science-ar'
        ? { subject: 'Science (Arabic)', category: 'Science (Arabic)' }
        : normalizedTab === 'math-en'
          ? { subject: 'Math (English)', category: 'Math (English)' }
          : normalizedTab === 'math-ar'
            ? { subject: 'Math (Arabic)', category: 'Math (Arabic)' }
            : normalizedTab === 'social-studies'
              ? { subject: 'Social Studies', category: 'Social Studies' }
              : normalizedTab === 'integrated science'
                ? { subject: 'Integrated Science', category: 'Integrated Science' }
                : normalizedTab === 'history'
                  ? { subject: 'History', category: 'History' }
                  : undefined;

    // The Bachelore tab contains several different subjects rather than one
    // tab-wide subject. Some sheet exports provide only the teacher's short name,
    // so recover the known subject from the original course headers.
    const bacheloreTeacherSubjects: Record<string, { subject: string; category: string }> = {
      'khalil': { subject: 'History', category: 'History' },
      'abdullah gibreel': { subject: 'Physics', category: 'Physics' },
      'elsamady': { subject: 'Math (Arabic)', category: 'Math (Arabic)' },
      'shady': { subject: 'Math (English)', category: 'Math (English)' },
    };

    for (const lectureId of result.allLectureIds) lectureSet.add(lectureId);
    courses.push(...result.courses.map(course => {
      const bacheloreSubject = ['bachelore', 'bachelor'].includes(normalizedTab)
        ? bacheloreTeacherSubjects[course.teacher.trim().toLowerCase()] ??
          bacheloreTeacherSubjects[course.rawHeader.trim().toLowerCase()]
        : undefined;
      const isHistoryCourse =
        /^hx(?:-|$)/i.test(course.rawHeader.trim()) ||
        /^hist(?:ory)?(?:-|$)/i.test(course.rawHeader.trim()) ||
        course.teacher.trim().toLowerCase() === 'helmy mohamed';
      // HX is the History subject code and takes precedence over a tab's generic
      // subject mapping, so Helmy is never classified as General or Social Studies.
      const resolvedSubject = isHistoryCourse
        ? { subject: 'History', category: 'History' }
        : tabSubject ?? bacheloreSubject;
      return {
        ...course,
        id: `${tab.name}::${course.id}`,
        subject: resolvedSubject?.subject ?? course.subject,
        subjectCategory: resolvedSubject?.category ?? course.subjectCategory,
      };
    }));
  }

  const allLectureIds = Array.from(lectureSet).sort(sortLectureIds);

  return { courses, allLectureIds };
}


/**
 * Applies the shared Attention tab to the matching teacher/grade/lecture.
 * Expected columns: Lectures, Teacher, Grade, Date, Report Note, Attention file URL.
 */
export function mergeAttentionSheet(
  courses: TeacherCourse[],
  csvRaw: string
): TeacherCourse[] {
  const rows = csvRaw.split(/\r?\n/).filter(line => line.trim()).map(parseCsvLine);
  if (rows.length < 2) return courses;

  const headers = rows[0].map(value => value.trim().toLowerCase());
  const column = (name: string) => headers.indexOf(name.toLowerCase());
  const lectureIndex = column('lectures');
  const teacherIndex = column('teacher');
  const gradeIndex = column('grade');
  const dateIndex = column('date');
  const noteIndex = column('report note');
  const fileIndex = column('attention file url');

  if ([lectureIndex, teacherIndex, gradeIndex, dateIndex, noteIndex, fileIndex].some(index => index < 0)) {
    throw new Error('Attention tab headers must be: Lectures, Teacher, Grade, Date, Report Note, Attention file URL.');
  }

  const attentionRows = new Map<string, { date?: string; note: string; fileUrl?: string }>();
  for (const row of rows.slice(1)) {
    const rawLecture = row[lectureIndex]?.trim() || '';
    const teacher = row[teacherIndex]?.trim().toLowerCase() || '';
    const grade = row[gradeIndex]?.trim().toLowerCase() || '';
    if (!rawLecture || !teacher || !grade) continue;
    const lectureId = normalizeLectureId(rawLecture);
    attentionRows.set(`${teacher}::${grade}::${lectureId.toLowerCase()}`, {
      date: row[dateIndex]?.trim() || undefined,
      note: row[noteIndex]?.trim() || '',
      fileUrl: row[fileIndex]?.trim() || undefined,
    });
  }

  return courses.map(course => {
    const lectures = { ...course.lectures };
    let changed = false;
    Object.entries(lectures).forEach(([lectureId, lecture]) => {
      const key = `${course.rawHeader.trim().toLowerCase()}::${course.grade.trim().toLowerCase()}::${lectureId.toLowerCase()}`;
      const attention = attentionRows.get(key);
      if (!attention) return;
      changed = true;
      lectures[lectureId] = {
        ...lecture,
        note: attention.note || lecture.note,
        status: 'issue',
        attentionDate: attention.date,
        attentionFileUrl: attention.fileUrl,
        fileUrl: attention.fileUrl || lecture.doneFileUrl || lecture.fileUrl,
      };
    });
    if (!changed) return course;

    const lectureEntries = Object.values(lectures);
    const completed = lectureEntries.filter(lecture => lecture.status === 'completed' && hasLectureReport(lecture)).length;
    return {
      ...course,
      lectures,
      totalLectures: lectureEntries.length,
      completedLectures: completed,
      completionRate: lectureEntries.length ? Math.round((completed / lectureEntries.length) * 100) : 0,
    };
  });
}

/**
 * Exports courses to CSV format matching the spreadsheet
 */
export function exportCoursesToCsv(courses: TeacherCourse[], lectureList: string[]): string {
  if (courses.length === 0) return '';

  // The Report cell contains either a Drive URL or the plain-text report.
  const headerParts: string[] = [];
  courses.forEach(() => {
    headerParts.push('Lectures', 'Teacher', 'Grade', 'Report', 'Date Sent', 'Teacher Report Status');
  });
  const lines: string[] = [headerParts.join(',')];

  // Rows for each lecture
  lectureList.forEach(lecId => {
    const rowParts: string[] = [];
    courses.forEach(c => {
      rowParts.push(
        lecId,
        `"${c.rawHeader.replace(/"/g, '""')}"`,
        `"${c.grade.replace(/"/g, '""')}"`,
      );
      const note = c.lectures[lecId]?.note || '';
      const fileUrl = c.lectures[lecId]?.fileUrl || '';
      const reportValue = fileUrl || note;
      rowParts.push(
        reportValue ? `"${reportValue.replace(/"/g, '""')}"` : '',
        c.lectures[lecId]?.sentDate ? `"${c.lectures[lecId].sentDate.replace(/"/g, '""')}"` : '',
        c.lectures[lecId]?.teacherReportStatus || ''
      );
    });
    lines.push(rowParts.join(','));
  });

  return lines.join('\n');
}

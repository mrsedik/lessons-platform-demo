/* Demo backend.
 * Answers every api() call in the browser, from localStorage, so the demo can be
 * published as static files with no server, no database and no keys anywhere.
 * In the production build the same actions are handled by a Google Apps Script
 * web app (Sheets + Drive); the front end does not change. */
(function () {
  'use strict';

  var KEY = 'ms_lessons_demo_v1';

  /* ---------------- storage ---------------- */
  function blank() {
    var s = window.SeedData;
    return JSON.parse(JSON.stringify({
      adminCode: s.adminCode, years: s.years, students: s.students, lessons: s.lessons,
      exams: s.exams, questions: s.questions, submissions: s.submissions, seq: 100
    }));
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { var d = blank(); save(d); return d; }
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.students)) { var d2 = blank(); save(d2); return d2; }
      return parsed;
    } catch (e) { return blank(); }
  }

  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }

  function nextId(d, prefix) { d.seq = (d.seq || 100) + 1; return prefix + d.seq; }

  /* ---------------- helpers ---------------- */
  function ok(obj) { var o = { ok: true }; for (var k in obj) o[k] = obj[k]; return o; }
  function fail(msg) { return { ok: false, error: msg }; }

  function norm(v) {
    return String(v == null ? '' : v)
      .replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function code(v) { return String(v == null ? '' : v).trim().toUpperCase(); }

  function randomCode(prefix) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    for (var i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return prefix + '-' + out;
  }

  function byId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function questionsOf(d, examId) {
    return (d.questions || []).filter(function (q) { return q.examId === examId; });
  }

  function maxScore(d, examId) {
    return questionsOf(d, examId).reduce(function (n, q) { return n + (Number(q.points) || 1); }, 0);
  }

  function bestPercent(d, studentId, examId) {
    var best = null;
    (d.submissions || []).forEach(function (s) {
      if (s.studentId !== studentId || s.examId !== examId) return;
      if (best === null || s.percent > best) best = s.percent;
    });
    return best;
  }

  function statsFor(d, student) {
    var exams = (d.exams || []).filter(function (x) { return x.published && x.year === student.year; });
    var done = {};
    var percents = [];
    (d.submissions || []).forEach(function (s) {
      if (s.studentId !== student.id) return;
      done[s.examId] = true;
    });
    Object.keys(done).forEach(function (examId) {
      var b = bestPercent(d, student.id, examId);
      if (b !== null) percents.push(b);
    });
    var average = percents.length
      ? Math.round(percents.reduce(function (a, b) { return a + b; }, 0) / percents.length)
      : 0;
    return { examsDone: percents.length, examsTotal: exams.length, average: average };
  }

  function studentHome(d, student) {
    var lessons = (d.lessons || []).filter(function (l) { return l.visible && l.year === student.year; })
      .map(function (l) {
        return {
          id: l.id, title: l.title, desc: l.desc || '', content: l.content || '',
          youtubeId: l.youtubeId || '', youtubeId2: l.youtubeId2 || '',
          hasPages: !!l.hasPages, examId: l.examId || ''
        };
      });

    var exams = (d.exams || []).filter(function (x) { return x.published && x.year === student.year; })
      .map(function (x) {
        var lesson = (d.lessons || []).filter(function (l) { return l.examId === x.id; })[0];
        return {
          id: x.id, title: x.title, lessonTitle: lesson ? lesson.title : '',
          questionsCount: questionsOf(d, x.id).length,
          maxScore: maxScore(d, x.id),
          best: bestPercent(d, student.id, x.id)
        };
      });

    return ok({
      code: student.code,
      student: { name: student.name, year: student.year, noYear: !student.year },
      lessons: lessons,
      exams: exams,
      stats: statsFor(d, student)
    });
  }

  /* ---------------- student + parent ---------------- */
  function studentLogin(d, data) {
    var wanted = code(data.code);
    var student = (d.students || []).filter(function (s) { return code(s.code) === wanted; })[0];
    if (!student) return fail('الكود غير صحيح. راجع الكود مع مستر سيد.');
    if (!student.active) return fail('الحساب ده موقوف. كلّم مستر سيد.');
    if (data.name && norm(data.name) && norm(student.name).indexOf(norm(data.name)) < 0) {
      return fail('الاسم مش مطابق للكود. اكتب اسمك زي ما المستر سجّله.');
    }
    return studentHome(d, student);
  }

  function parentLogin(d, data) {
    var wanted = code(data.code);
    var student = (d.students || []).filter(function (s) { return code(s.parentCode) === wanted; })[0];
    if (!student) return fail('كود ولي الأمر غير صحيح.');
    var exams = (d.exams || []).filter(function (x) { return x.published && x.year === student.year; })
      .map(function (x) {
        var attempts = (d.submissions || []).filter(function (s) { return s.studentId === student.id && s.examId === x.id; }).length;
        return { id: x.id, title: x.title, best: bestPercent(d, student.id, x.id), attempts: attempts };
      });
    var results = (d.submissions || []).filter(function (s) { return s.studentId === student.id; })
      .sort(function (a, b) { return new Date(b.date) - new Date(a.date); })
      .map(function (s) {
        var x = byId(d.exams || [], s.examId);
        return {
          id: s.id, examTitle: x ? x.title : 'اختبار', percent: s.percent,
          score: s.score, max: s.max, date: s.date
        };
      });
    return ok({
      child: { name: student.name, year: student.year },
      stats: statsFor(d, student),
      exams: exams,
      results: results
    });
  }

  function getExam(d, data) {
    var student = (d.students || []).filter(function (s) { return code(s.code) === code(data.code); })[0];
    if (!student) return fail('الجلسة انتهت. سجّل الدخول تاني.');
    var exam = byId(d.exams || [], data.examId);
    if (!exam || !exam.published) return fail('الاختبار ده مش متاح دلوقتي.');
    var questions = questionsOf(d, exam.id).map(function (q) {
      return {
        id: q.id, type: q.type, text: q.text,
        choices: q.type === 'mcq' ? (q.choices || []) : [],
        points: Number(q.points) || 1
      };
    });
    if (!questions.length) return fail('الاختبار لسه من غير أسئلة.');
    return ok({ exam: { id: exam.id, title: exam.title }, questions: questions });
  }

  function submitExam(d, data) {
    var student = (d.students || []).filter(function (s) { return code(s.code) === code(data.code); })[0];
    if (!student) return fail('الجلسة انتهت. سجّل الدخول تاني.');
    var exam = byId(d.exams || [], data.examId);
    if (!exam) return fail('الاختبار مش موجود.');

    var answers = data.answers || {};
    var score = 0;
    var max = 0;
    var details = [];

    questionsOf(d, exam.id).forEach(function (q) {
      var points = Number(q.points) || 1;
      max += points;
      var given = answers[q.id];
      var correct = false;
      var correctAnswer = '';

      if (q.type === 'mcq') {
        correctAnswer = (q.choices || [])[q.correct] || '';
        correct = String(given) === String(q.correct);
      } else {
        correctAnswer = q.correct || '';
        var alts = String(q.alternatives || '').split(',').map(norm).filter(Boolean);
        var givenNorm = norm(given);
        correct = givenNorm !== '' && (givenNorm === norm(q.correct) || alts.indexOf(givenNorm) >= 0);
      }

      var awarded = correct ? points : 0;
      score += awarded;
      details.push({
        text: q.text,
        correct: correct,
        yourAnswer: q.type === 'mcq'
          ? ((q.choices || [])[Number(given)] || '')
          : String(given || ''),
        correctAnswer: correctAnswer,
        awarded: awarded
      });
    });

    var percent = max ? Math.round((score / max) * 100) : 0;
    d.submissions = d.submissions || [];
    d.submissions.push({
      id: nextId(d, 'sb'), studentId: student.id, examId: exam.id,
      score: score, max: max, percent: percent, date: new Date().toISOString()
    });
    save(d);

    return ok({
      result: {
        examTitle: exam.title, score: score, max: max, percent: percent, details: details
      }
    });
  }

  function myResults(d, data) {
    var student = (d.students || []).filter(function (s) { return code(s.code) === code(data.code); })[0];
    if (!student) return fail('الجلسة انتهت. سجّل الدخول تاني.');
    var results = (d.submissions || []).filter(function (s) { return s.studentId === student.id; })
      .sort(function (a, b) { return new Date(b.date) - new Date(a.date); })
      .map(function (s) {
        var x = byId(d.exams || [], s.examId);
        return {
          id: s.id, examTitle: x ? x.title : 'اختبار', percent: s.percent,
          score: s.score, max: s.max, date: s.date
        };
      });
    return ok({ results: results });
  }

  /* ---------------- admin ---------------- */
  function isAdmin(d, data) { return code(data.adminCode) === code(d.adminCode); }

  function adminData(d) {
    return ok({
      adminCode: d.adminCode,
      years: d.years || [],
      students: (d.students || []).map(function (s) {
        return {
          id: s.id, name: s.name, year: s.year, code: s.code, parentCode: s.parentCode,
          active: !!s.active, slot: s.slot || '',
          submissions: (d.submissions || []).filter(function (x) { return x.studentId === s.id; }).length
        };
      }),
      lessons: (d.lessons || []).map(function (l) {
        return {
          id: l.id, title: l.title, desc: l.desc || '', year: l.year, visible: !!l.visible,
          youtubeId: l.youtubeId || '', examId: l.examId || '', hasPages: !!l.hasPages
        };
      }),
      exams: (d.exams || []).map(function (x) {
        return {
          id: x.id, title: x.title, desc: x.desc || '', year: x.year, published: !!x.published,
          questionsCount: questionsOf(d, x.id).length, maxScore: maxScore(d, x.id)
        };
      }),
      submissionsCount: (d.submissions || []).length
    });
  }

  function allResults(d, data) {
    var rows = (d.submissions || []).filter(function (s) { return !data.examId || s.examId === data.examId; })
      .sort(function (a, b) { return new Date(b.date) - new Date(a.date); })
      .map(function (s) {
        var student = byId(d.students || [], s.studentId);
        var exam = byId(d.exams || [], s.examId);
        return {
          id: s.id,
          studentName: student ? student.name : '—',
          examTitle: exam ? exam.title : '—',
          date: s.date, score: s.score, max: s.max, percent: s.percent
        };
      });
    return ok({ results: rows });
  }

  /* ---------------- router ---------------- */
  function route(action, data) {
    var d = load();

    switch (action) {
      /* public */
      case 'studentLogin': return studentLogin(d, data);
      case 'studentHome': {
        var student = (d.students || []).filter(function (s) { return code(s.code) === code(data.code); })[0];
        if (!student) return fail('الجلسة انتهت. سجّل الدخول تاني.');
        return studentHome(d, student);
      }
      case 'parentLogin': return parentLogin(d, data);
      case 'getExam': return getExam(d, data);
      case 'submitExam': return submitExam(d, data);
      case 'myResults': return myResults(d, data);
      case 'lessonPages': return ok({ pages: [] });
      case 'adminLogin':
        return isAdmin(d, data) ? ok({}) : fail('كود الإدارة غير صحيح.');

      /* admin */
      default: break;
    }

    if (!isAdmin(d, data)) return fail('الجلسة انتهت. ادخل بكود الإدارة تاني.');

    switch (action) {
      case 'adminData': return adminData(d);

      case 'setAdminCode': {
        var newCode = code(data.newCode);
        if (!newCode) return fail('اكتب كود جديد.');
        d.adminCode = newCode;
        save(d);
        return ok({ adminCode: newCode });
      }

      case 'addStudent': {
        var name = String(data.name || '').trim();
        if (!name) return fail('اكتب اسم الطالب.');
        var st = {
          id: nextId(d, 'st'), name: name, year: data.year || '', slot: data.slot || '',
          code: randomCode('S'), parentCode: randomCode('P'), active: true
        };
        d.students.push(st);
        save(d);
        return ok({ student: { id: st.id, name: st.name, year: st.year, code: st.code, parentCode: st.parentCode } });
      }

      case 'updateStudent': {
        var target = byId(d.students || [], data.studentId);
        if (!target) return fail('الطالب مش موجود.');
        if (data.year !== undefined) target.year = data.year;
        if (data.active !== undefined) target.active = !!data.active;
        save(d);
        return ok({ student: target });
      }

      case 'deleteStudent': {
        d.students = (d.students || []).filter(function (s) { return s.id !== data.studentId; });
        d.submissions = (d.submissions || []).filter(function (s) { return s.studentId !== data.studentId; });
        save(d);
        return ok({});
      }

      case 'newCodes': {
        var st2 = byId(d.students || [], data.studentId);
        if (!st2) return fail('الطالب مش موجود.');
        st2.code = randomCode('S');
        st2.parentCode = randomCode('P');
        save(d);
        return ok({ code: st2.code, parentCode: st2.parentCode });
      }

      case 'addLesson': {
        var lesson = {
          id: nextId(d, 'l'), title: String(data.title || '').trim(), desc: data.desc || '',
          year: data.year || '', youtubeId: data.youtubeId || '', visible: true,
          hasPages: false, examId: '', content: ''
        };
        if (!lesson.title) return fail('اكتب عنوان الدرس.');
        d.lessons.push(lesson);
        save(d);
        return ok({ lesson: lesson });
      }

      case 'updateLesson': {
        var l = byId(d.lessons || [], data.lessonId);
        if (!l) return fail('الدرس مش موجود.');
        if (data.visible !== undefined) l.visible = !!data.visible;
        if (data.title !== undefined) l.title = data.title;
        if (data.desc !== undefined) l.desc = data.desc;
        save(d);
        return ok({ lesson: l });
      }

      case 'deleteLesson': {
        d.lessons = (d.lessons || []).filter(function (l2) { return l2.id !== data.lessonId; });
        save(d);
        return ok({});
      }

      case 'addExam': {
        var exam = {
          id: nextId(d, 'x'), title: String(data.title || '').trim(), desc: data.desc || '',
          year: data.year || '', published: true
        };
        if (!exam.title) return fail('اكتب عنوان الاختبار.');
        d.exams.push(exam);
        save(d);
        return ok({ exam: exam });
      }

      case 'updateExam': {
        var x = byId(d.exams || [], data.examId);
        if (!x) return fail('الاختبار مش موجود.');
        if (data.published !== undefined) x.published = !!data.published;
        if (data.title !== undefined) x.title = data.title;
        save(d);
        return ok({ exam: x });
      }

      case 'deleteExam': {
        d.exams = (d.exams || []).filter(function (x2) { return x2.id !== data.examId; });
        d.questions = (d.questions || []).filter(function (q) { return q.examId !== data.examId; });
        d.submissions = (d.submissions || []).filter(function (s) { return s.examId !== data.examId; });
        save(d);
        return ok({});
      }

      case 'examQuestions': {
        var qs = questionsOf(d, data.examId).map(function (q) {
          return {
            id: q.id, type: q.type, text: q.text, points: Number(q.points) || 1,
            choices: q.choices || [], correct: q.correct, alternatives: q.alternatives || ''
          };
        });
        return ok({ questions: qs });
      }

      case 'addQuestion': {
        if (!data.text) return fail('اكتب نص السؤال.');
        var q2 = {
          id: nextId(d, 'q'), examId: data.examId, type: data.type === 'mcq' ? 'mcq' : 'short',
          text: data.text, points: Number(data.points) || 1,
          choices: data.choices || [], correct: data.correct,
          alternatives: data.alternatives || ''
        };
        d.questions.push(q2);
        save(d);
        return ok({ question: q2 });
      }

      case 'deleteQuestion': {
        d.questions = (d.questions || []).filter(function (q3) { return q3.id !== data.questionId; });
        save(d);
        return ok({});
      }

      case 'allResults': return allResults(d, data);

      case 'deleteSubmission': {
        d.submissions = (d.submissions || []).filter(function (s) { return s.id !== data.submissionId; });
        save(d);
        return ok({});
      }

      default:
        return fail('طلب غير معروف: ' + action);
    }
  }

  window.MockAPI = {
    handle: function (action, data) {
      return new Promise(function (resolve) {
        // A short delay keeps the loading states of the real app visible.
        setTimeout(function () {
          var out;
          try { out = route(action, data); }
          catch (e) { out = { ok: false, error: 'خطأ في النسخة التجريبية: ' + e.message }; }
          resolve(out);
        }, 140);
      });
    },
    reset: function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      location.reload();
    }
  };
})();

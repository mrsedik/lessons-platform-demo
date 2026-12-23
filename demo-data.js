/* Sample content for the demo. Invented students, invented codes, invented
 * questions. Everything is written into the visitor's own browser storage the
 * first time the page opens; nothing here is real pupil data. */
(function () {
  'use strict';

  function daysAgo(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString();
  }

  window.SeedData = {
    adminCode: 'MS-DEMO01',
    years: ['Year 1', 'Year 2', 'Year 3', 'Year 4'],

    students: [
      { id: 'st1', name: 'أحمد محمد', year: 'Year 4', code: 'S-4A7K2M', parentCode: 'P-9Q2L5Z', active: true, slot: 'Sunday 15:30' },
      { id: 'st2', name: 'مريم حسن', year: 'Year 4', code: 'S-8C3N6P', parentCode: 'P-4R7T1W', active: true, slot: 'Sunday 16:15' },
      { id: 'st3', name: 'يوسف علي', year: 'Year 3', code: 'S-2D5V9X', parentCode: 'P-6Y8B3C', active: true, slot: 'Monday 15:30' },
      { id: 'st4', name: 'سلمى إبراهيم', year: 'Year 4', code: 'S-7F1G4H', parentCode: 'P-5J9K2L', active: true, slot: 'Sunday 16:15' },
      { id: 'st5', name: 'عمر خالد', year: 'Year 2', code: 'S-3M6P8R', parentCode: 'P-1S4V7X', active: true, slot: 'Monday 17:00' },
      { id: 'st6', name: 'هنا محمود', year: 'Year 4', code: 'S-9T2W5Y', parentCode: 'P-8Z3A6B', active: false, slot: '' }
    ],

    lessons: [
      { id: 'l1', title: 'الكسور المتكافئة', desc: 'إزاي نطلع كسور متساوية في القيمة من كسر واحد.', year: 'Year 4', visible: true, youtubeId: '', hasPages: false, examId: 'x1', content: '' },
      { id: 'l2', title: 'جمع وطرح الكسور', desc: 'جمع وطرح الكسور اللي لها نفس المقام، وبعدها المقامات المختلفة.', year: 'Year 4', visible: true, youtubeId: '', hasPages: false, examId: 'x2', content: '' },
      { id: 'l3', title: 'الأعداد العشرية', desc: 'قراءة وكتابة الأعداد العشرية ومقارنتها.', year: 'Year 4', visible: true, youtubeId: '', hasPages: false, examId: '', content: '' },
      { id: 'l4', title: 'المحيط والمساحة', desc: 'حساب محيط ومساحة المستطيل والمربع.', year: 'Year 4', visible: false, youtubeId: '', hasPages: false, examId: '', content: '' },
      { id: 'l5', title: 'الضرب في عدد من رقمين', desc: 'خطوات الضرب الطويل مع أمثلة.', year: 'Year 3', visible: true, youtubeId: '', hasPages: false, examId: 'x3', content: '' },
      { id: 'l6', title: 'الجمع حتى ١٠٠', desc: 'الجمع بالحمل وبدون حمل.', year: 'Year 2', visible: true, youtubeId: '', hasPages: false, examId: '', content: '' }
    ],

    exams: [
      { id: 'x1', title: 'اختبار الكسور المتكافئة', desc: '', year: 'Year 4', published: true },
      { id: 'x2', title: 'اختبار جمع وطرح الكسور', desc: '', year: 'Year 4', published: true },
      { id: 'x3', title: 'اختبار الضرب', desc: '', year: 'Year 3', published: true },
      { id: 'x4', title: 'اختبار المحيط والمساحة', desc: '', year: 'Year 4', published: false }
    ],

    questions: [
      { id: 'q1', examId: 'x1', type: 'mcq', text: 'أي الكسور التالية يكافئ ١/٢؟', choices: ['٢/٤', '١/٣', '٣/٥', '٢/٥'], correct: 0, points: 2 },
      { id: 'q2', examId: 'x1', type: 'mcq', text: '٣/٦ = ؟', choices: ['١/٢', '١/٣', '٢/٣', '٣/٤'], correct: 0, points: 2 },
      { id: 'q3', examId: 'x1', type: 'short', text: 'اكتب كسرًا يكافئ ٢/٣ ومقامه ٩.', correct: '٦/٩', alternatives: '6/9', points: 2 },
      { id: 'q4', examId: 'x1', type: 'short', text: '٤/٨ أبسط صورة = ؟', correct: '١/٢', alternatives: '1/2', points: 2 },

      { id: 'q5', examId: 'x2', type: 'mcq', text: '١/٥ + ٢/٥ = ؟', choices: ['٣/٥', '٣/١٠', '٢/٥', '١/٥'], correct: 0, points: 2 },
      { id: 'q6', examId: 'x2', type: 'short', text: '٥/٦ − ٢/٦ = ؟', correct: '٣/٦', alternatives: '3/6,١/٢,1/2', points: 2 },
      { id: 'q7', examId: 'x2', type: 'short', text: '١/٢ + ١/٤ = ؟', correct: '٣/٤', alternatives: '3/4', points: 3 },

      { id: 'q8', examId: 'x3', type: 'mcq', text: '٢٤ × ١٣ = ؟', choices: ['٣١٢', '٢٤٢', '٣٢٤', '٢٨٨'], correct: 0, points: 2 },
      { id: 'q9', examId: 'x3', type: 'short', text: '١٥ × ١٢ = ؟', correct: '١٨٠', alternatives: '180', points: 2 }
    ],

    submissions: [
      { id: 'sb1', studentId: 'st1', examId: 'x1', score: 6, max: 8, percent: 75, date: daysAgo(4) },
      { id: 'sb2', studentId: 'st2', examId: 'x1', score: 8, max: 8, percent: 100, date: daysAgo(3) },
      { id: 'sb3', studentId: 'st1', examId: 'x2', score: 4, max: 7, percent: 57, date: daysAgo(1) }
    ]
  };
})();

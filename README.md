# Lessons platform — student, parent and teacher

A small lessons platform for a maths teacher: students log in with the name and code the teacher
gave them, watch the lesson, take a test and see it marked instantly; parents log in with their own
code and see their child's results only; the teacher manages students, lessons, tests and results
from one dashboard.

**[Live demo](https://mrsedik.github.io/lessons-platform-demo/)** — student `أحمد محمد` / `S-4A7K2M`,
parent `P-9Q2L5Z`, teacher dashboard `MS-DEMO01`.

![Lessons](screenshots/01-lessons.png)

## The problem it solves

A teacher sending homework and tests over WhatsApp has no record of who took what, and marking a
test means a stack of paper and a week. This platform keeps one place for the lesson, the test and
the result, and the parent can check progress without asking the teacher.

## What is in it

**Student** — log in with name + code (no passwords, no self sign-up), see the lessons open for
their year, open a lesson (video, notes, pages), take the lesson test and get it marked the moment
they submit, with a question-by-question review and their score history.

**Parent** — logs in with a parent code and sees only their child: tests taken, average, best score
per test and the full score history.

**Teacher dashboard** — counters, the admin code, students (add, move year, suspend, delete,
regenerate the student and parent codes), lessons (add with a YouTube link, open or close to
students, delete), tests (create, add multiple-choice or short-answer questions with marks, publish
or hide, delete) and results (filter by test, delete a submission).

![Instant marking](screenshots/03-instant-marking.png)

![Teacher dashboard](screenshots/04-teacher-dashboard.png)

## How it is built

- Plain HTML, CSS and JavaScript — no framework, no build step.
- One API layer (`app.js`) that talks to a single endpoint; in the production build that endpoint is
  a Google Apps Script web app backed by a Google Sheet, with videos as unlisted YouTube embeds.
- In this repository the endpoint is answered locally by `mock-api.js`, so the demo runs as static
  files and every action — login, submit, marking, adding a student — works for real in the browser.

## This is a demo build

- The students, codes, questions and results are invented and are written into the visitor's own
  browser storage on first open. There is no real pupil data anywhere in this repository.
- `API_URL` in `app.js` is empty and no request leaves the page. To use the same front end against a
  real backend, point `API_URL` at it and drop the `MockAPI` branch.
- "ابدأ من جديد" on the demo bar clears the browser data and re-seeds the sample class.
- The paid build adds the licence layer (trial, then an activation code per device).

## Run it locally

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` for the student and parent side, and
`http://localhost:8000/admin.html` for the teacher dashboard.

## Pricing

**10,000 EGP** for one teacher or centre: student, parent and teacher logins, lessons with videos,
tests marked instantly, results per student, your own content loaded in and a handover session.
The clean source template is sold separately for $19 ($49 with setup help).


## Licence

Published as a portfolio demo. Not licensed for resale or redistribution.

Contact: [Mohamed Sedik](https://www.linkedin.com/in/mohamed-sedik-68984b297/)

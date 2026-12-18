-- A small SQLite reconstruction of the semester example using fictional data.
-- Run in a fresh in-memory database: sqlite3 :memory: < semester.sql
-- All objects are temporary. The last query should return four PASS rows.
PRAGMA foreign_keys = ON;

CREATE TEMP TABLE course (
    course_id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    credits INTEGER NOT NULL CHECK (credits > 0)
);
CREATE TEMP TABLE enrollment (
    student TEXT NOT NULL,
    term TEXT NOT NULL,
    course_id TEXT NOT NULL REFERENCES course,
    PRIMARY KEY (student, term, course_id)
);
CREATE TEMP TABLE grade (
    student TEXT NOT NULL,
    term TEXT NOT NULL,
    course_id TEXT NOT NULL,
    mark TEXT NOT NULL CHECK (mark IN ('A','B','C','D','F')),
    PRIMARY KEY (student, term, course_id),
    FOREIGN KEY (student, term, course_id) REFERENCES enrollment
);

-- The workload comes from enrollment. A missing result stays NULL.
CREATE TEMP VIEW workload AS
SELECT e.student, e.term, SUM(c.credits) AS credits,
       COUNT(g.mark) AS graded, COUNT(*) - COUNT(g.mark) AS pending
FROM enrollment AS e
JOIN course AS c USING (course_id)
LEFT JOIN grade AS g USING (student, term, course_id)
GROUP BY e.student, e.term;

INSERT INTO course VALUES ('DB','Databases',3),('ST','Statistics',3),('NW','Networks',3);
INSERT INTO enrollment SELECT 'S1', 'Fall', course_id FROM course;
CREATE TEMP TABLE progress AS SELECT '1. Enrolled' AS stage, * FROM workload;

INSERT INTO grade VALUES ('S1','Fall','DB','A');
INSERT INTO progress SELECT '2. First grade', * FROM workload;

CREATE TEMP TABLE batch AS
SELECT 'S1' AS student, 'Fall' AS term, 'ST' AS course_id, 'B' AS mark
UNION ALL SELECT 'S1','Fall','NW','A';

-- Insert each result once, updating it only when a grade changes.
INSERT INTO grade SELECT * FROM batch WHERE true
ON CONFLICT(student, term, course_id) DO UPDATE SET mark = excluded.mark
WHERE grade.mark <> excluded.mark;
INSERT INTO progress SELECT '3. Final grades', * FROM workload;

-- Repeat the same batch. The totals must stay unchanged.
INSERT INTO grade SELECT * FROM batch WHERE true
ON CONFLICT(student, term, course_id) DO UPDATE SET mark = excluded.mark
WHERE grade.mark <> excluded.mark;
INSERT INTO progress SELECT '4. Replay', * FROM workload;

WITH expected(stage, results) AS (
    VALUES ('1. Enrolled',0), ('2. First grade',1), ('3. Final grades',3), ('4. Replay',3)
)
SELECT stage, credits, graded, pending,
       CASE WHEN credits = 9 AND graded = results AND pending = 3 - results
            THEN 'PASS' ELSE 'FAIL' END AS test
FROM expected LEFT JOIN progress USING (stage)
ORDER BY stage;

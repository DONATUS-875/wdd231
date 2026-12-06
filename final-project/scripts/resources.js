import { escapeHTML } from "./utils.js";

// Select the course catalogue elements
const courseList = document.querySelector("#course-list");
const courseSearch = document.querySelector("#course-search");
const categoryFilter = document.querySelector("#category-filter");
const levelFilter = document.querySelector("#level-filter");
const courseCount = document.querySelector("#course-count");

// Select course dialog elements
const courseDialog = document.querySelector("#course-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogContent = document.querySelector("#dialog-course-content");
const closeDialogButton = document.querySelector("#close-dialog");

// Store all courses retrieved from the JSON file
let allCourses = [];

// Store all study materials retrieved from the JSON file
let allStudyMaterials = [];

// Fetch and display courses from the JSON file
async function fetchCourses() {
    try {
        const response = await fetch("data/courses.json");

        if (!response.ok) {
            throw new Error(`Unable to load courses: ${response.status}`);
        }

        allCourses = await response.json();

        // Populate category options from the course data
        populateCategoryFilter();

        // Display all courses initially
        filterCourses();

    } catch (error) {
        console.error("Course loading error:", error);

        courseList.innerHTML = `
            <p class="error-message">
                Sorry, we could not load the courses.
                Please refresh the page and try again.
            </p>
        `;
    }
}

// Fetch and display study materials from the JSON file
async function fetchStudyMaterials() {
    try {
        const response = await fetch("data/study-materials.json");

        if (!response.ok) {
            throw new Error(
                `Unable to load study materials: ${response.status}`
            );
        }

        allStudyMaterials = await response.json();

        console.log("Study materials loaded successfully!");
    } catch (error) {
        console.error("Study materials loading error:", error);

        allStudyMaterials = [];
    }
}

// Populate the category dropdown using the JSON data
function populateCategoryFilter() {
    const categories = [...new Set(
        allCourses.map(course => course.category)
    )];

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;

        categoryFilter.appendChild(option);
    });
}

// Filter courses using search, category, and difficulty
function filterCourses() {
    const searchTerm = courseSearch.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedLevel = levelFilter.value;

    const filteredCourses = allCourses.filter(course => {
        const matchesSearch =
            course.title.toLowerCase().includes(searchTerm) ||
            course.category.toLowerCase().includes(searchTerm) ||
            course.description.toLowerCase().includes(searchTerm);

        const matchesCategory =
            selectedCategory === "" ||
            course.category === selectedCategory;

        const matchesLevel =
            selectedLevel === "" ||
            course.level === selectedLevel;

        return matchesSearch && matchesCategory && matchesLevel;
    });

    displayCourses(filteredCourses);

    if (courseCount) {
        courseCount.textContent =
            `Showing ${filteredCourses.length} of ${allCourses.length} courses`;
    }
}


// Local Storage key for learner progress
const PROGRESS_STORAGE_KEY = "digitalSkillsHubProgress";

// Local Storage key for studied lessons
const STUDIED_STORAGE_KEY = "digitalSkillsHubStudied";

// Local Storage key for quiz results
const QUIZ_RESULTS_STORAGE_KEY = "digitalSkillsHubQuizResults";

// Retrieve saved quiz results
function getSavedQuizResults() {
    try {
        return JSON.parse(
            localStorage.getItem(QUIZ_RESULTS_STORAGE_KEY) || "{}"
        );
    } catch (error) {
        console.error("Unable to retrieve saved quiz results:", error);
        return {};
    }
}

// Save a learner's quiz result
function saveQuizResult(courseId, weekNumber, result) {
    const quizResults = getSavedQuizResults();
    const quizKey = `${courseId}-${weekNumber}`;

    quizResults[quizKey] = result;

    localStorage.setItem(
        QUIZ_RESULTS_STORAGE_KEY,
        JSON.stringify(quizResults)
    );
}

// Remove a saved quiz result
function removeQuizResult(courseId, weekNumber) {
    const quizResults = getSavedQuizResults();
    const quizKey = `${courseId}-${weekNumber}`;

    delete quizResults[quizKey];

    localStorage.setItem(
        QUIZ_RESULTS_STORAGE_KEY,
        JSON.stringify(quizResults)
    );
}


// Retrieve saved learner progress
function getSavedProgress() {
    try {
        return JSON.parse(
            localStorage.getItem(PROGRESS_STORAGE_KEY) || "{}"
        );
    } catch (error) {
        console.error("Unable to retrieve saved progress:", error);
        return {};
    }
}

// Retrieve saved studied lessons
function getSavedStudiedLessons() {
    try {
        return JSON.parse(
            localStorage.getItem(STUDIED_STORAGE_KEY) || "{}"
        );
    } catch (error) {
        console.error("Unable to retrieve studied lessons:", error);
        return {};
    }
}

// Save or remove a studied lesson
function saveStudiedLesson(courseId, weekNumber, dayNumber, isStudied) {
    const studiedLessons = getSavedStudiedLessons();

    const lessonKey = `${courseId}-${weekNumber}-${dayNumber}`;

    if (isStudied) {
        studiedLessons[lessonKey] = true;
    } else {
        delete studiedLessons[lessonKey];
    }

    localStorage.setItem(
        STUDIED_STORAGE_KEY,
        JSON.stringify(studiedLessons)
    );
}

// Save or remove a completed lesson
function saveLessonProgress(courseId, weekNumber, dayNumber, isCompleted) {
    const progress = getSavedProgress();

    const lessonKey = `${courseId}-${weekNumber}-${dayNumber}`;

    if (isCompleted) {
        progress[lessonKey] = true;
    } else {
        delete progress[lessonKey];
    }

    localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify(progress)
    );
}

// Calculate a learner's progress in a course
function calculateCourseProgress(course) {
    const progress = getSavedProgress();

    const totalLessons = course.modules.reduce(
        (total, week) => total + week.lessons.length,
        0
    );

    const completedLessons = course.modules.reduce(
        (total, week) => {
            return total + week.lessons.filter(lesson => {
                const lessonKey =
                    `${course.id}-${week.week}-${lesson.day}`;

                return progress[lessonKey] === true;
            }).length;
        },
        0
    );

    const percentage = totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0;

    return {
        totalLessons,
        completedLessons,
        percentage
    };
}

// Calculate a learner's study progress in a course
function calculateCourseStudyProgress(course) {
    const studiedLessons = getSavedStudiedLessons();

    const totalLessons = course.modules.reduce(
        (total, week) => total + week.lessons.length,
        0
    );

    const lessonsStudied = course.modules.reduce(
        (total, week) => {
            return total + week.lessons.filter(lesson => {
                const lessonKey =
                    `${course.id}-${week.week}-${lesson.day}`;

                return studiedLessons[lessonKey] === true;
            }).length;
        },
        0
    );

    const percentage = totalLessons > 0
        ? Math.round((lessonsStudied / totalLessons) * 100)
        : 0;

    return {
        totalLessons,
        lessonsStudied,
        percentage
    };
}

// Update both progress sections on a course card
function updateCourseCardProgress(course) {
    const courseCard = [...document.querySelectorAll(".course-card")]
        .find(card => {
            const button = card.querySelector(".view-course-button");
            return button?.dataset.courseId === String(course.id);
        });

    if (!courseCard) {
        return;
    }

    // Update completion progress
    const completion = calculateCourseProgress(course);
    const completionSection = courseCard.querySelector(".card-progress");

    if (completionSection) {
        completionSection.querySelector("span").textContent =
            `${completion.percentage}%`;

        completionSection.querySelector("progress").value =
            completion.percentage;

        completionSection.querySelector("p").textContent =
            `${completion.completedLessons} of ${completion.totalLessons} lessons completed`;
    }

    // Update study progress
    const study = calculateCourseStudyProgress(course);
    const studySection = courseCard.querySelector(".card-study-progress");

    if (studySection) {
        studySection.querySelector("span").textContent =
            `${study.percentage}%`;

        studySection.querySelector("progress").value =
            study.percentage;

        studySection.querySelector("p").textContent =
            `${study.lessonsStudied} of ${study.totalLessons} lessons studied`;
    }
}


// Find a specific study lesson using its course, week, and day
function getStudyLesson(courseId, weekNumber, dayNumber) {
    const courseMaterials = allStudyMaterials.find(
        course => Number(course.courseId) === Number(courseId)
    );

    if (!courseMaterials) {
        return null;
    }

    const selectedWeek = courseMaterials.weeks.find(
        week => Number(week.week) === Number(weekNumber)
    );

    if (!selectedWeek) {
        return null;
    }

    return selectedWeek.lessons.find(
        lesson => Number(lesson.day) === Number(dayNumber)
    ) || null;
}

// Dynamically generate course cards
function displayCourses(courses) {
    courseList.innerHTML = "";

    if (courses.length === 0) {
        courseList.innerHTML = `
            <p class="no-courses">
                No courses match your search or selected filters.
                Try different keywords or filter options.
            </p>
        `;
        return;
    }

    const courseGrid = document.createElement("div");
    courseGrid.className = "course-grid";

    courses.forEach(course => {
        const courseCard = document.createElement("article");
        courseCard.className = "course-card";

        // Calculate study progress for this course
        const studyProgress = calculateCourseStudyProgress(course);

        
courseCard.innerHTML = `
    <p class="course-category">${course.category}</p>
    <h3>${course.title}</h3>
    <p>${course.description}</p>
    <p><strong>Level:</strong> ${course.level}</p>
    <p><strong>Duration:</strong> ${course.duration}</p>
    <p><strong>Estimated Study Time:</strong> ${course.estimatedHours} hours</p>

    <div class="card-progress">
        <div class="card-progress-heading">
            <strong>Your Progress</strong>
            <span>${calculateCourseProgress(course).percentage}%</span>
        </div>

        <progress
            value="${calculateCourseProgress(course).percentage}"
            max="100"
            aria-label="${course.title} completion progress"
        ></progress>

        <p>
            ${calculateCourseProgress(course).completedLessons}
            of ${calculateCourseProgress(course).totalLessons}
            lessons completed
        </p>
    </div>

    <div class="card-study-progress">
    <div class="card-progress-heading">
        <strong>Study Progress</strong>
        <span>${studyProgress.percentage}%</span>
    </div>

    <progress
        value="${studyProgress.percentage}"
        max="100"
        aria-label="${course.title} study progress"
    ></progress>

    <p>
        ${studyProgress.lessonsStudied}
        of ${studyProgress.totalLessons}
        lessons studied
    </p>
</div>

    <button type="button" class="view-course-button" data-course-id="${course.id}">
        View Course Details
    </button>
`;

        courseGrid.appendChild(courseCard);
    });

    courseList.appendChild(courseGrid);

    // Add click events to all course details buttons
const detailButtons = courseGrid.querySelectorAll(".view-course-button");

detailButtons.forEach(button => {
    button.addEventListener("click", () => {
        const courseId = button.dataset.courseId;

        const selectedCourse = allCourses.find(
            course => String(course.id) === courseId
        );

        if (selectedCourse) {
            dialogTitle.textContent = selectedCourse.title;
            const courseProgress = calculateCourseProgress(selectedCourse);

            const courseStudyProgress =
                calculateCourseStudyProgress(selectedCourse);

            dialogContent.innerHTML = `
    <p><strong>Category:</strong> ${selectedCourse.category}</p>
    <p><strong>Level:</strong> ${selectedCourse.level}</p>
    <p><strong>Duration:</strong> ${selectedCourse.duration}</p>
    <p><strong>Estimated Study Time:</strong> ${selectedCourse.estimatedHours} hours</p>
    <p><strong>Course Overview:</strong> ${selectedCourse.description}</p>

    <div class="course-progress">
        <h3>Your Learning Progress</h3>

        <p id="course-progress-count">
            ${courseProgress.completedLessons} of ${courseProgress.totalLessons} lessons completed
        </p>

        <progress
            id="course-progress-bar"
            value="${courseProgress.percentage}"
            max="100"
            aria-label="Course completion progress"
        ></progress>

        <p id="course-progress-percentage">
            ${courseProgress.percentage}% Complete
        </p>
    </div>

<div class="course-study-progress">
    <h3>Your Study Progress</h3>

    <p id="study-progress-count">
        ${courseStudyProgress.lessonsStudied} of ${courseStudyProgress.totalLessons} lessons studied
    </p>

    <progress
        id="study-progress-bar"
        value="${courseStudyProgress.percentage}"
        max="100"
        aria-label="Course study progress"
    ></progress>

    <p id="study-progress-percentage">
        ${courseStudyProgress.percentage}% Studied
    </p>
</div>

<h3>Weekly Learning Modules</h3>

    

    ${selectedCourse.modules ? selectedCourse.modules.map(week => `
        <section class="course-week">
            <h4>Week ${week.week}: ${week.title}</h4>

            
<h5>Daily Lessons</h5>
<ul class="lesson-list">
    ${week.lessons.map(lesson => {
        const lessonKey =
            `${selectedCourse.id}-${week.week}-${lesson.day}`;

        const savedProgress = getSavedProgress();
        const isCompleted = savedProgress[lessonKey] === true;
        
        const savedStudiedLessons = getSavedStudiedLessons();
        const isStudied = savedStudiedLessons[lessonKey] === true;

            return `
                <li>
                    <div class="lesson-item">
                        <label class="lesson-label">
                            <input
                                type="checkbox"
                                class="lesson-checkbox"
                                data-course-id="${selectedCourse.id}"
                                data-week="${week.week}"
                                data-day="${lesson.day}"
                                ${isCompleted ? "checked" : ""}
                            >
                            <span>
                                Day ${lesson.day}: ${lesson.title}
                                (${lesson.estimatedMinutes} minutes)
                            </span>
                        </label>

                        <label class="studied-label">
                            <input
                                type="checkbox"
                                class="studied-checkbox"
                                data-course-id="${selectedCourse.id}"
                                data-week="${week.week}"
                                data-day="${lesson.day}"
                                ${isStudied ? "checked" : ""}
                            >
                            Studied
                        </label>

                        <button
                            type="button"
                            class="study-lesson-button"
                            data-course-id="${selectedCourse.id}"
                            data-week="${week.week}"
                            data-day="${lesson.day}"
                        >
                            Study Lesson
                        </button>
                    </div>
                </li>
            `;
                }).join("")}
            </ul>

                    
<p><strong>Weekly Quiz:</strong> ${week.quiz}</p>

${week.quizQuestions ? `
    <form class="weekly-quiz-form" data-week="${week.week}">
        ${week.quizQuestions.map((question, questionIndex) => `
            <fieldset class="quiz-question">
                <legend>
                    ${questionIndex + 1}. ${escapeHTML(question.question)}
                </legend>

                ${question.options.map((option, optionIndex) => `
                    <label>
                        <input
                            type="radio"
                            name="question-${selectedCourse.id}-${week.week}-${questionIndex}"
                            value="${optionIndex}"
                            required
                        >
                        ${escapeHTML(option)}
                    </label>
                `).join("")}
            </fieldset>
        `).join("")}

        <button type="submit" class="submit-quiz-button">
            Submit Quiz
        </button>

        <div class="quiz-results" aria-live="polite"></div>
    </form>
` : `
    <p>Quiz questions will be available soon.</p>
`}


            <p><strong>Assignment:</strong> ${week.assignment.title}</p>
            <p>${week.assignment.description}</p>
        </section>
    `).join("") : "<p>Detailed learning modules will be available soon.</p>"}
`;

// Listen for lesson completion changes
const lessonCheckboxes = dialogContent.querySelectorAll(".lesson-checkbox");

lessonCheckboxes.forEach(checkbox => {
    checkbox.addEventListener("change", () => {
        const courseId = checkbox.dataset.courseId;
        const weekNumber = checkbox.dataset.week;
        const dayNumber = checkbox.dataset.day;

        saveLessonProgress(
            courseId,
            weekNumber,
            dayNumber,
            checkbox.checked
        );

        // Update the course card immediately
        updateCourseCardProgress(selectedCourse);

        const updatedProgress = calculateCourseProgress(selectedCourse);

        document.querySelector("#course-progress-count").textContent =
            `${updatedProgress.completedLessons} of ${updatedProgress.totalLessons} lessons completed`;

        document.querySelector("#course-progress-bar").value =
            updatedProgress.percentage;

        document.querySelector("#course-progress-percentage").textContent =
            `${updatedProgress.percentage}% Complete`;
    });
});

// Handle studied lesson checkbox changes
const studiedCheckboxes = dialogContent.querySelectorAll(
    ".studied-checkbox"
);

studiedCheckboxes.forEach(checkbox => {
    checkbox.addEventListener("change", () => {
        const courseId = checkbox.dataset.courseId;
        const weekNumber = checkbox.dataset.week;
        const dayNumber = checkbox.dataset.day;

        saveStudiedLesson(
            courseId,
            weekNumber,
            dayNumber,
            checkbox.checked
        );

        // Update the course card immediately
        updateCourseCardProgress(selectedCourse);
    });
});

// Update the study progress display
const updatedStudyProgress =
    calculateCourseStudyProgress(selectedCourse);

document.querySelector("#study-progress-count").textContent =
    `${updatedStudyProgress.lessonsStudied} of ${updatedStudyProgress.totalLessons} lessons studied`;

document.querySelector("#study-progress-bar").value =
    updatedStudyProgress.percentage;

document.querySelector("#study-progress-percentage").textContent =
    `${updatedStudyProgress.percentage}% Studied`;

// Handle Study Lesson button clicks
const studyLessonButtons = dialogContent.querySelectorAll(
    ".study-lesson-button"
);

studyLessonButtons.forEach(button => {
    button.addEventListener("click", () => {
        const courseId = button.dataset.courseId;
        const weekNumber = button.dataset.week;
        const dayNumber = button.dataset.day;

        // Retrieve the selected lesson
        const lesson = getStudyLesson(
            courseId,
            weekNumber,
            dayNumber
        );

        if (!lesson) {
            alert("Study materials for this lesson are not available yet.");
            return;
        }

        // Find the lesson's list item
        const lessonItem = button.closest("li");

        // Check whether the lesson content is already displayed
        let lessonContent = lessonItem.querySelector(
            ".study-lesson-content"
        );

        // Close the content if it is already open
        if (lessonContent) {
            lessonContent.remove();
            button.textContent = "Study Lesson";
            return;
        }

        // Display the detailed lesson content
        lessonContent = document.createElement("div");
        lessonContent.className = "study-lesson-content";

        lessonContent.innerHTML = `
            <h5>${escapeHTML(lesson.title)}</h5>

            <h6>Learning Objectives</h6>
            <ul>
                ${lesson.objectives.map(item =>
                    `<li>${escapeHTML(item)}</li>`
                ).join("")}
            </ul>

            <h6>Study Notes</h6>
            <ul>
                ${lesson.studyNotes.map(item =>
                    `<li>${escapeHTML(item)}</li>`
                ).join("")}
            </ul>

            <h6>Examples</h6>
            <ul>
                ${lesson.examples.map(item =>
                    `<li>${escapeHTML(item)}</li>`
                ).join("")}
            </ul>

            <h6>Practical Activities</h6>
            <ul>
                ${lesson.activities.map(item =>
                    `<li>${escapeHTML(item)}</li>`
                ).join("")}
            </ul>

            <h6>Key Points</h6>
            <ul>
                ${lesson.keyPoints.map(item =>
                    `<li>${escapeHTML(item)}</li>`
                ).join("")}
            </ul>
        `;

        lessonItem.appendChild(lessonContent);

        button.textContent = "Close Lesson";
    });
});

                // Handle weekly quiz submissions
const quizForms = dialogContent.querySelectorAll(
    ".weekly-quiz-form"
);

quizForms.forEach(form => {

    // Retrieve a previously saved quiz result
    const weekNumber = Number(form.dataset.week);
    const savedQuizResults = getSavedQuizResults();
    const quizKey = `${selectedCourse.id}-${weekNumber}`;
    const savedResult = savedQuizResults[quizKey];

    if (savedResult) {
        const results = form.querySelector(".quiz-results");
        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        const completedDate = new Date(
            savedResult.completedAt
        ).toLocaleString();

        submitButton.disabled = true;

        results.innerHTML = `
            <h3>Previous Quiz Result</h3>
            <p>You scored ${savedResult.score} out of ${savedResult.totalQuestions}.</p>
            <p>Percentage: ${savedResult.percentage}%</p>
            <p><strong>Submitted:</strong> ${completedDate}</p>

            <button type="button" class="retake-quiz-button">
                Retake Quiz
            </button>
        `;

        const retakeButton = results.querySelector(
            ".retake-quiz-button"
        );

        retakeButton.addEventListener("click", () => {
            form.reset();
            results.innerHTML = "";
            submitButton.disabled = false;

            removeQuizResult(selectedCourse.id, weekNumber);
        });
    }

    // Handle weekly quiz submissions
    form.addEventListener("submit", event => {
        event.preventDefault();
        gradeQuiz(form, selectedCourse);
    });

});


            courseDialog.showModal();
        }
    });
});
}


// Grade submitted weekly quizzes
function gradeQuiz(form, course) {
    const weekNumber = Number(form.dataset.week);

    const selectedWeek = course.modules.find(
        week => week.week === weekNumber
    );

    if (!selectedWeek || !selectedWeek.quizQuestions) {
        return;
    }

    const questions = selectedWeek.quizQuestions;
    let score = 0;

    const results = form.querySelector(".quiz-results");
    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    let feedbackHTML = "";

    questions.forEach((question, index) => {
        const selectedAnswer = form.querySelector(
            `input[name="question-${course.id}-${weekNumber}-${index}"]:checked`
        );

        const selectedIndex = Number(selectedAnswer.value);
        const isCorrect = selectedIndex === question.answer;

        if (isCorrect) {
            score++;
        }

        feedbackHTML += `
            <div class="quiz-feedback">
                <p>
                    <strong>Question ${index + 1}:</strong>
                    ${isCorrect ? "Correct!" : "Incorrect."}
                </p>
                <p>${escapeHTML(question.explanation)}</p>
            </div>
        `;
    });

    const percentage = Math.round(
        (score / questions.length) * 100
    );


// Save the quiz result in Local Storage
saveQuizResult(course.id, weekNumber, {
    score: score,
    totalQuestions: questions.length,
    percentage: percentage,
    completedAt: new Date().toISOString()
});


    submitButton.disabled = true;

    results.innerHTML = `
        <h3>Quiz Results</h3>
        <p>You scored ${score} out of ${questions.length}.</p>
        <p>Percentage: ${percentage}%</p>

        ${feedbackHTML}

        <button type="button" class="retake-quiz-button">
            Retake Quiz
        </button>
    `;

    // Allow learners to retake the quiz
    const retakeButton = results.querySelector(
        ".retake-quiz-button"
    );

    retakeButton.addEventListener("click", () => {
        form.reset();
        results.innerHTML = "";
        submitButton.disabled = false;

        // Remove the previous saved quiz result
        removeQuizResult(course.id, weekNumber);
    });
}


// Initialize course features only when the Resources page elements exist
if (
    courseList &&
    courseSearch &&
    categoryFilter &&
    levelFilter &&
    courseDialog &&
    closeDialogButton
) {
    // Listen for search and filter changes
    courseSearch.addEventListener("input", filterCourses);
    categoryFilter.addEventListener("change", filterCourses);
    levelFilter.addEventListener("change", filterCourses);

    // Start loading the courses
    fetchCourses();

    // Start loading the study materials
    fetchStudyMaterials();

    // Close the course dialog
    closeDialogButton.addEventListener("click", () => {
        courseDialog.close();
    });
}


/* // Listen for search and filter changes
courseSearch.addEventListener("input", filterCourses);
categoryFilter.addEventListener("change", filterCourses);
levelFilter.addEventListener("change", filterCourses);

// Start loading the courses
fetchCourses();

// Start loading the study materials
fetchStudyMaterials();

// Close the course dialog
closeDialogButton.addEventListener("click", () => {
    courseDialog.close();
}); */
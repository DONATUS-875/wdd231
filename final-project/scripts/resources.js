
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

        return `
            <li>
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
            </li>
        `;
    }).join("")}
</ul>


            <p><strong>Weekly Quiz:</strong> ${week.quiz}</p>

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

        const updatedProgress = calculateCourseProgress(selectedCourse);

        document.querySelector("#course-progress-count").textContent =
            `${updatedProgress.completedLessons} of ${updatedProgress.totalLessons} lessons completed`;

        document.querySelector("#course-progress-bar").value =
            updatedProgress.percentage;

        document.querySelector("#course-progress-percentage").textContent =
            `${updatedProgress.percentage}% Complete`;
    });
});

            courseDialog.showModal();
        }
    });
});
}

// Listen for search and filter changes
courseSearch.addEventListener("input", filterCourses);
categoryFilter.addEventListener("change", filterCourses);
levelFilter.addEventListener("change", filterCourses);

// Start loading the courses
fetchCourses();

// Close the course dialog
closeDialogButton.addEventListener("click", () => {
    courseDialog.close();
});
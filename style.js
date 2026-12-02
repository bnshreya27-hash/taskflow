
// GET HTML ELEMENTS

const taskInput = document.getElementById("taskInput");
const addButton = document.getElementById("addButton");
const taskList = document.getElementById("taskList");
const message = document.getElementById("message");

const taskPriority = document.getElementById("taskPriority");
const deadlineDate = document.getElementById("taskDeadlineDate");
const deadlineTime = document.getElementById("taskDeadlineTime");

// LOAD SAVED TASKS

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];
} catch (error) {
    tasks = [];
}

// SUPPORT OLDER SAVED TASKS

tasks = tasks.map(task => ({
    ...task,
    priority: task.priority || "Medium",
    deadlineDate: task.deadlineDate || "",
    deadlineTime: task.deadlineTime || ""
}));

let currentFilter = "all";

// DISPLAY TODAY'S DATE

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

// SAVE TASKS

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// CHECK IF TASK IS OVERDUE

function isOverdue(task) {
    if (task.completed || !task.deadlineDate) {
        return false;
    }

    const deadline = new Date(
        task.deadlineDate + "T" + (task.deadlineTime || "23:59")
    );

    return deadline.getTime() < Date.now();
}

// ADD TASK

function addTask() {
    const taskName = taskInput.value.trim();

    if (taskName === "") {
        message.textContent = "Please enter a task!";
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskName,
        completed: false,
        priority: taskPriority.value,
        deadlineDate: deadlineDate.value,
        deadlineTime: deadlineTime.value
    };

    tasks.push(newTask);

    taskInput.value = "";
    taskPriority.value = "Medium";
    deadlineDate.value = "";
    deadlineTime.value = "";
    message.textContent = "";

    saveTasks();
    displayTasks();
}

// EDIT TASK

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const newName = prompt("Edit your task:", task.text);

    if (newName === null) return;

    if (newName.trim() === "") {
        alert("Task name cannot be empty.");
        return;
    }

    const newPriority = prompt(
        "Enter priority: High, Medium or Low",
        task.priority
    );

    if (newPriority === null) return;

    const priority = newPriority.trim().toLowerCase();

    if (!["high", "medium", "low"].includes(priority)) {
        alert("Please enter High, Medium or Low.");
        return;
    }

    const newDate = prompt(
        "Enter deadline date (YYYY-MM-DD), or leave blank:",
        task.deadlineDate
    );

    if (newDate === null) return;

    const newTime = prompt(
        "Enter deadline time (HH:MM), or leave blank:",
        task.deadlineTime
    );

    if (newTime === null) return;

    task.text = newName.trim();
    task.priority =
        priority.charAt(0).toUpperCase() + priority.slice(1);
    task.deadlineDate = newDate.trim();
    task.deadlineTime = newTime.trim();

    saveTasks();
    displayTasks();
}

// DELETE TASK

function deleteTask(id) {
    const confirmDelete = confirm("Do you want to delete this task?");

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    displayTasks();
}

// DISPLAY TASKS

function displayTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    } else if (
        ["high", "medium", "low"].includes(currentFilter)
    ) {
        filteredTasks = tasks.filter(
            task => task.priority.toLowerCase() === currentFilter
        );
    }

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-message">No tasks found. Add a new task to get started!</p>';
    }

    filteredTasks.forEach(task => {

        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        // CHECKBOX

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", function () {
            task.completed = checkbox.checked;
            saveTasks();
            displayTasks();
        });

        // TASK DETAILS

        const taskDetails = document.createElement("div");
        taskDetails.className = "task-details";

        const taskText = document.createElement("p");
        taskText.className = "task-text";
        taskText.textContent = task.text;

        const taskMeta = document.createElement("div");
        taskMeta.className = "task-meta";

        // PRIORITY BADGE

        const priorityBadge = document.createElement("span");
        priorityBadge.className = "priority " + task.priority;
        priorityBadge.textContent = task.priority + " Priority";

        taskMeta.appendChild(priorityBadge);

        // DEADLINE

        if (task.deadlineDate) {
            const deadlineLabel = document.createElement("span");
            deadlineLabel.className = "deadline";

            let deadlineText = "Due: " + task.deadlineDate;

            if (task.deadlineTime) {
                deadlineText += " at " + task.deadlineTime;
            }

            deadlineLabel.textContent = deadlineText;
            taskMeta.appendChild(deadlineLabel);
        }

        // OVERDUE LABEL

        if (isOverdue(task)) {
            const overdueLabel = document.createElement("span");
            overdueLabel.className = "overdue";
            overdueLabel.textContent = "OVERDUE";
            taskMeta.appendChild(overdueLabel);
        }

        taskDetails.appendChild(taskText);
        taskDetails.appendChild(taskMeta);

        // ACTION BUTTONS

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function () {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteTask(task.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        // ADD EVERYTHING TO TASK ITEM

        taskItem.appendChild(checkbox);
        taskItem.appendChild(taskDetails);
        taskItem.appendChild(actions);

        taskList.appendChild(taskItem);
    });

    updateStats();
}

// UPDATE DASHBOARD STATISTICS

function updateStats() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const highPriority = tasks.filter(
        task => task.priority === "High" && !task.completed
    ).length;

    const overdue = tasks.filter(
        task => isOverdue(task)
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("highPriorityTasks").textContent = highPriority;
    document.getElementById("overdueTasks").textContent = overdue;

    document.getElementById("completionPercent").textContent =
        percentage + "%";

    document.getElementById("progressFill").style.width =
        percentage + "%";
}

// FILTER BUTTONS

document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", function () {

        document.querySelectorAll(".filter").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        displayTasks();
    });
});

// ADD BUTTON

addButton.addEventListener("click", addTask);

// ENTER KEY TO ADD TASK

taskInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        addTask();
    }
});

// INITIAL DISPLAY

saveTasks();
displayTasks();

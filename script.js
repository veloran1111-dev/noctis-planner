
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const progressBar = document.getElementById("progressBar");
const progressPercent = document.getElementById("progressPercent");
const progressText = document.getElementById("progressText");
const currentDate = document.getElementById("currentDate");

const STORAGE_KEY = "noctis_tasks_v1";

let tasks = [];

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

        tasks = Array.isArray(parsedTasks)
            ? parsedTasks.filter(task =>
                task &&
                typeof task.id === "string" &&
                typeof task.title === "string" &&
                typeof task.completed === "boolean"
            )
            : [];
    } catch (error) {
        tasks = [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        alert("Unable to save tasks on this device.");
    }
}

function showDate() {
    const now = new Date();

    currentDate.textContent = now.toLocaleDateString(
        undefined,
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}
function addTask(title) {
    const task = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        title: title,
        completed: false,
        dueDate: document.getElementById("taskDueDate").value
    };
    tasks.unshift(task);

    saveTasks();
    renderTasks();
}

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressBar.style.width = percentage + "%";
    progressPercent.textContent = percentage + "%";

    progressText.textContent =
        completed + " of " + total + " completed";
}

function renderTasks() {
    taskList.replaceChildren();

    emptyState.style.display =
        tasks.length === 0 ? "block" : "none";

    tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Complete task");

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const title = document.createElement("span");
        title.className = "task-title";
        title.textContent = task.title;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "×";
        deleteButton.setAttribute("aria-label", "Delete task");

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

      if (task.dueDate) {
    const dueDate = document.createElement("span");
    dueDate.className = "task-due-date";

    dueDate.textContent = "Due: " +
        new Date(task.dueDate + "T00:00:00").toLocaleDateString();

    item.append(checkbox, title, dueDate, deleteButton);
} else {
    item.append(checkbox, title, deleteButton);
      }
        taskList.appendChild(item);
    });

    updateProgress();
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) return;

    addTask(title);

    taskInput.value = "";
    taskInput.focus();
});

loadTasks();
showDate();
renderTasks();
// NOCTIS DAILY NOTES

const dailyNotes = document.getElementById("dailyNotes");

const todayKey = "noctisNotes_" +
    new Date().toLocaleDateString();

dailyNotes.value = localStorage.getItem(todayKey) || "";

dailyNotes.addEventListener("input", () => {
    localStorage.setItem(todayKey, dailyNotes.value);
});
// NOCTIS SPLASH SCREEN

window.addEventListener("load", () => {
    setTimeout(() => {
        const splash = document.getElementById("splashScreen");

        if (splash) {
            splash.style.opacity = "0";

            setTimeout(() => {
                splash.remove();
            }, 600);
        }
    }, 1800);
});
// NOCTIS OFFLINE SUPPORT

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => console.log("Noctis offline support enabled"))
            .catch(error => console.log("Offline setup:", error));
    });
}
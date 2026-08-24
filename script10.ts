interface Task {
    id: string;
    title: string;
    description: string;
    priority: "low" | "medium" | "high";
    dueDate: string;
    status: "todo" | "in-progress" | "Completed";
    createdAt: string;
}

const addTaskBtn = document.getElementById("add-task-btn") as HTMLButtonElement;
const closeModalBtn = document.getElementById("close-model-btn") as HTMLButtonElement;
const cancelBtn = document.getElementById("cancel-btn") as HTMLButtonElement;
const modal = document.querySelector(".model") as HTMLDivElement;
const taskForm = document.getElementById("task-form") as HTMLFormElement;
const titleInput = document.getElementById("task-title") as HTMLInputElement;
const priorityInput = document.getElementById("task-priority") as HTMLSelectElement;
const dueDateInput = document.getElementById("task-due-date") as HTMLInputElement;
const descriptionInput = document.getElementById("task-description") as HTMLTextAreaElement;
const titleError = document.getElementById("title-error") as HTMLParagraphElement;
const dateError = document.getElementById("date-error") as HTMLParagraphElement;
const descriptionError = document.getElementById("description-error") as HTMLParagraphElement;
const charCount = document.getElementById("char-count") as HTMLParagraphElement;
const modelTitle = document.getElementById("model-title") as HTMLHeadingElement;
const submitBtnText = document.getElementById("submit-btn-text") as HTMLSpanElement;
const todoContainer = document.getElementById("task-todo") as HTMLDivElement;
const inProgressContainer = document.getElementById("task-in-progress") as HTMLDivElement;
const completedContainer = document.getElementById("task-Completed") as HTMLDivElement;

let tasks: Task[] = [];
let editingTaskId: string | null = null;

const STORAGE_KEY = "kanban_tasks";


function loadTasks(): void {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    if (savedTasks) {
        try {
            tasks = JSON.parse(savedTasks) as Task[];
        } catch {
            tasks = [];
        }
    }

    renderTasks();
}


function saveTasks(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}


function openModal(): void {
    modal.classList.remove("d-none");
    modal.classList.add("d-flex");

    titleInput.focus();
}


function closeModal(): void {
    modal.classList.add("d-none");
    modal.classList.remove("d-flex");

    resetForm();
}


function resetForm(): void {
    taskForm.reset();

    editingTaskId = null;

    modelTitle.textContent = "Create New Task";
    submitBtnText.textContent = "Add task";

    titleError.classList.add("d-none");
    dateError.classList.add("d-none");
    descriptionError.classList.add("d-none");

    charCount.textContent = "0/500";
}


function validateForm(): boolean {

    let valid = true;

    const title = titleInput.value.trim();
    const dueDate = dueDateInput.value;

    titleError.classList.add("d-none");
    dateError.classList.add("d-none");
    descriptionError.classList.add("d-none");

    if (title.length < 3) {
        titleError.textContent = "Title must be at least 3 characters";
        titleError.classList.remove("d-none");
        valid = false;
    }

    if (dueDate) {

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const selectedDate = new Date(`${dueDate}T00:00:00`);

        if (selectedDate < today) {
            dateError.textContent = "Due date cannot be in the past";
            dateError.classList.remove("d-none");
            valid = false;
        }
    }

    if (descriptionInput.value.length > 500) {
        descriptionError.textContent = "Description cannot exceed 500 characters";
        descriptionError.classList.remove("d-none");
        valid = false;
    }

    return valid;
}


function createTask(): void {

    const newTask: Task = {
        id: Date.now().toString(),
        title: titleInput.value.trim(),
        description: descriptionInput.value.trim(),
        priority: priorityInput.value as Task["priority"],
        dueDate: dueDateInput.value,
        status: "todo",
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

    closeModal();
}


function updateTask(): void {

    if (!editingTaskId) return;

    const taskIndex = tasks.findIndex(
        (task: Task) => task.id === editingTaskId
    );

    if (taskIndex === -1) return;

    tasks[taskIndex].title = titleInput.value.trim();
    tasks[taskIndex].description = descriptionInput.value.trim();
    tasks[taskIndex].priority = priorityInput.value as Task["priority"];
    tasks[taskIndex].dueDate = dueDateInput.value;

    saveTasks();
    renderTasks();

    closeModal();
}


function deleteTask(id: string): void {

    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    tasks = tasks.filter(
        (task: Task) => task.id !== id
    );

    saveTasks();
    renderTasks();
}


function editTask(id: string): void {

    const task = tasks.find(
        (task: Task) => task.id === id
    );

    if (!task) return;

    editingTaskId = id;

    titleInput.value = task.title;
    descriptionInput.value = task.description;
    priorityInput.value = task.priority;
    dueDateInput.value = task.dueDate;

    modelTitle.textContent = "Edit Task";
    submitBtnText.textContent = "Update task";

    charCount.textContent =
        `${descriptionInput.value.length}/500`;

    openModal();
}


function changeStatus(
    id: string,
    status: Task["status"]
): void {

    const task = tasks.find(
        (task: Task) => task.id === id
    );

    if (!task) return;

    task.status = status;

    saveTasks();
    renderTasks();
}


function createTaskCard(task: Task): HTMLDivElement {

    const card = document.createElement("div");

    card.className = "task-card";

    const priorityText: Record<Task["priority"], string> = {
        low: "LOW",
        medium: "MEDIUM",
        high: "HIGH"
    };


    const priorityClass: Record<Task["priority"], string> = {
        low: "priority-low",
        medium: "priority-medium",
        high: "priority-high"
    };


    const statusDotClass: Record<Task["status"], string> = {
        todo: "dot-todo",
        "in-progress": "dot-progress",
        Completed: "dot-completed"
    };

    const dueDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    })
    : "";


    card.innerHTML = `

         <div class="task-card-header">

        <div class="task-id">

            <span class="status-dot ${statusDotClass[task.status]}"></span>

            <span>
                #${task.id.slice(-3)}
            </span>

        </div>

    </div>


    <div class="task-actions">

        <button
            class="edit-task-btn"
            title="Edit task">

            <i class="fa-solid fa-pen"></i>

        </button>


        <button
            class="delete-task-btn"
            title="Delete task">

            <i class="fa-solid fa-trash"></i>

        </button>

    </div>


        <div class="task-content">

            <h3 class="${task.status === "Completed" ? "completed-title" : ""}">
                ${escapeHTML(task.title)}
            </h3>


            ${
                task.description
                    ? `
                        <p class="task-description">
                            ${escapeHTML(task.description)}
                        </p>
                    `
                    : ""
            }


            <div class="task-badges">

                <span class="priority-badge ${priorityClass[task.priority]}">

                    <span class="priority-dot"></span>

                    ${priorityText[task.priority]}

                </span>


                ${
                    task.status === "Completed"
                        ? `
                            <span class="done-badge">

                                <i class="fa-solid fa-check"></i>

                                DONE

                            </span>
                        `
                        : ""
                }

            </div>


            <div class="task-date">

    <div class="created-date">

        <i class="fa-regular fa-clock"></i>

        <span>
            ${getRelativeTime(task.createdAt)}
        </span>

    </div>


    ${
        dueDate
            ? `
                <div class="due-date">

                    <i class="fa-regular fa-calendar"></i>

                    <span>
                        ${dueDate}
                    </span>

                </div>
            `
            : ""
    }

</div>

        </div>


        <div class="task-footer">

            ${
                task.status !== "todo"
                    ? `
                        <button
                            class="task-status-btn todo-btn"
                            data-status="todo">

                            <i class="fa-solid fa-rotate-left"></i>

                            To Do

                        </button>
                    `
                    : ""
            }


            ${
                task.status !== "in-progress"
                    ? `
                        <button
                            class="task-status-btn start-btn"
                            data-status="in-progress">

                            <i class="fa-solid fa-play"></i>

                            Start

                        </button>
                    `
                    : ""
            }


            ${
                task.status !== "Completed"
                    ? `
                        <button
                            class="task-status-btn complete-btn"
                            data-status="Completed">

                            <i class="fa-solid fa-check"></i>

                            Done

                        </button>
                    `
                    : ""
            }

        </div>

    `;

    const editButton =
        card.querySelector(".edit-task-btn") as HTMLButtonElement;


    editButton.addEventListener("click", () => {

        editTask(task.id);

    });


    const deleteButton =
        card.querySelector(".delete-task-btn") as HTMLButtonElement;


    deleteButton.addEventListener("click", () => {

        deleteTask(task.id);

    });


    const statusButtons =
        card.querySelectorAll(".task-status-btn");


    statusButtons.forEach((button) => {

        button.addEventListener("click", () => {

            const newStatus =
                (button as HTMLButtonElement).dataset.status;


            if (
                newStatus === "todo" ||
                newStatus === "in-progress" ||
                newStatus === "Completed"
            ) {

                changeStatus(task.id, newStatus);

            }

        });

    });


    return card;
}

function renderTasks(): void {

    todoContainer.innerHTML = "";
    inProgressContainer.innerHTML = "";
    completedContainer.innerHTML = "";


    const todoTasks =
        tasks.filter(task => task.status === "todo");

    const inProgressTasks =
        tasks.filter(task => task.status === "in-progress");

    const completedTasks =
        tasks.filter(task => task.status === "Completed");


    renderColumn(
        todoContainer,
        todoTasks,
        "Click + to add one"
    );

    renderColumn(
        inProgressContainer,
        inProgressTasks,
        "No tasks in progress"
    );

    renderColumn(
        completedContainer,
        completedTasks,
        "No completed tasks"
    );


    updateColumnCount(
        todoContainer,
        todoTasks.length
    );

    updateColumnCount(
        inProgressContainer,
        inProgressTasks.length
    );

    updateColumnCount(
        completedContainer,
        completedTasks.length
    );
}


function renderColumn(
    container: HTMLDivElement,
    columnTasks: Task[],
    emptyMessage: string
): void {

    if (columnTasks.length === 0) {

        container.innerHTML = `
            <div class="d-flex flex-column align-items-center justify-content-center text-secondary"
                style="padding-block: 48px;">

                <i class="fa-solid fa-folder-open fs-1 mb-3"
                    style="opacity: 0.5;"></i>

                <p class="fs-6 m-0">
                    ${emptyMessage}
                </p>

            </div>
        `;

        return;
    }


    columnTasks.forEach((task: Task) => {

        container.appendChild(
            createTaskCard(task)
        );

    });
}



function updateColumnCount(
    container: HTMLDivElement,
    count: number
): void {

    const card =
        container.closest(".card");

    if (!card) return;

    const counter =
        card.querySelector("div > p") as HTMLParagraphElement;

    if (counter) {
        counter.textContent =
            `${count} ${count === 1 ? "task" : "tasks"}`;
    }
}

function formatDate(date: string): string {

    const formatted =
        new Date(`${date}T00:00:00`);

    return formatted.toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );
}


function escapeHTML(value: string): string {

    const div = document.createElement("div");

    div.textContent = value;

    return div.innerHTML;
}

function getRelativeTime(dateString: string): string {
    const createdDate = new Date(dateString);
    const now = new Date();

    const difference =
        now.getTime() - createdDate.getTime();

    const seconds = Math.floor(difference / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) {
        return "Just now";
    }

    if (minutes < 60) {
        return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
    }

    if (hours < 24) {
        return `${hours} hour${hours === 1 ? "" : "s"} ago`;
    }

    return `${days} day${days === 1 ? "" : "s"} ago`;
}


descriptionInput.addEventListener(
    "input",
    () => {

        charCount.textContent =
            `${descriptionInput.value.length}/500`;

    }
);


addTaskBtn.addEventListener(
    "click",
    openModal
);


closeModalBtn.addEventListener(
    "click",
    closeModal
);


cancelBtn.addEventListener(
    "click",
    closeModal
);


modal.addEventListener(
    "click",
    (event: MouseEvent) => {

        if (event.target === modal) {
            closeModal();
        }

    }
);


taskForm.addEventListener(
    "submit",
    (event: SubmitEvent) => {

        event.preventDefault();

        if (!validateForm()) return;

        if (editingTaskId) {
            updateTask();
        } else {
            createTask();
        }

    }
);



loadTasks();

const loading = document.getElementById("loading");
let loadingCount = 0;

const todoInput = document.querySelector('#todo-input')
const addBtn = document.querySelector('#submit')
const taskList = document.querySelector('.task-list')


axios.defaults.baseURL = 'http://localhost:3000';

renderTask()



taskList.addEventListener('click', handleAction)
addBtn.addEventListener('click', handleAddTask)

function handleAction(e) {
    const taskItem = e.target.closest('.task-item')
    const dataIndex = taskItem?.dataset.index
    // Handle Edit
    if (e.target.closest('.edit')) {
        handleEditTask(e, dataIndex)
    }

    // Handle done
    if (e.target.closest('.done')) {
        handleDoneTask(e, dataIndex)
    }

    // Handle delete
    if (e.target.closest('.delete')) {
        deleteTask(dataIndex)
    }
}

function renderTask() {
    axios.get('/tasks')
        .then((res) => {
            const html = res.data.map((task, index) => {
                return `
            <li class="task-item ${task.isDone && 'completed'}" data-index="${task.id}">
                <span class="task-title">${task.taskName}</span> <!-- Escape tiêu đề công việc -->
                <div class="task-action">
                    <button class="task-btn edit">Edit</button> <!-- Nút sửa -->
                    <button class="task-btn done">${task.isDone ? 'Mark as undone' : 'Mark as done'}</button> <!-- Nút hoàn thành -->
                    <button class="task-btn delete">Delete</button> <!-- Nút xóa -->
                </div>
            </li>
            `
            }).join('')
            taskList.innerHTML = html
        })
        .catch((error) => {
            console.log(error);
        })
        .finally(() => {
        });
}

function handleAddTask(e) {
    e.preventDefault()
    const taskName = todoInput.value.trim()

    if (taskName === '') {
        alert('Hãy nhập tên task')
        return
    }

    axios.get('/tasks')
        .then((res) => {
            checkDuplicateName(res.data, taskName) ? alert(`Task đã tồn tại`) : addTask(taskName)
        })
}

function handleEditTask(e, taskId) {
    let newTaskName = prompt("Enter the new task name:");
    console.log(newTaskName);
    let data = {
        taskName: newTaskName
    }
    editTask(taskId, data)
}

function addTask(taskName) {
    axios.post('/tasks', {
        taskName: taskName,
        isDone: false
    })
        .then(function (response) {
            todoInput.value = ''
            renderTask()

        })
        .catch(function (error) {
            // xử trí khi bị lỗi
            console.log(error);
        })
}

function deleteTask(taskId) {
    axios.delete(`/tasks/${taskId}`)
        .then(function (response) {
            renderTask()
        })
        .catch(function (error) {
            // xử trí khi bị lỗi
            console.log(error);
        })
}

function editTask(taskId, data) {
    axios.patch(`/tasks/${taskId}`, data)
        .then(function (response) {
            renderTask()
        })
        .catch(function (error) {
            // xử trí khi bị lỗi
            console.log(error);
        })
}

function handleDoneTask(e, taskId) {
    axios.get('/tasks')
        .then((res) => {
            const task = res.data.find((task) => {
                return task.id === taskId
            })
            return task
        })
        .then(task => {
            let data = {
                isDone: !task.isDone
            }
            editTask(taskId, data)
        })
        .catch((error) => {
            console.log(error);
        })

}


function showLoading() {
    loading.style.display = "block";
}
// Tắt loading
function hideLoading() {
    loading.style.display = "none";
}

// Request Interceptor
axios.interceptors.request.use(config => {
    loadingCount++;
    showLoading();
    return config;
}, error => {
    return Promise.reject(error);
});

// Response Interceptor
axios.interceptors.response.use(response => {
    loadingCount--;
    if (loadingCount === 0) hideLoading();
    return response;
}, error => {
    loadingCount--;
    if (loadingCount === 0) hideLoading();
    return Promise.reject(error);
});





function checkDuplicateName(arr, taskName) {
    return arr.some(task => task.taskName.toLowerCase() === taskName.toLowerCase());
}

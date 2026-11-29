package com.TaskService.task_service.service;

import com.TaskService.task_service.model.Subtask;
import com.TaskService.task_service.model.Task;
import com.TaskService.task_service.model.TaskFolder;
import com.TaskService.task_service.repository.TaskFolderRepository;
import com.TaskService.task_service.repository.TaskRepository;
import com.TaskService.task_service.service.dto.UpdateDTO;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;


@Service
public class TaskServiceImpl implements TaskService {



    private static final Logger logger = LoggerFactory.getLogger(TaskServiceImpl.class);
    @Autowired
    private TaskFolderRepository taskFolderRepository;
    @Autowired
    private final TaskRepository taskRepository;
    public TaskServiceImpl(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }


    @PostConstruct
    public void init() {
        if (taskRepository == null) {
            throw new IllegalStateException("TaskRepository is not injected!");
        }
    }


    // crating folder , finding
    @Override
    @Async
    public void createFolder(String name, Long userId) {
        logger.info("Attempting to create folder with name: {} for userId: {}", name, userId);
        if (userId == null) {
            throw new IllegalArgumentException("userId cannot be null");
        }
        TaskFolder taskFolder = new TaskFolder(null, name, userId);
//        taskFolder.setName(name);
        taskFolderRepository.save(taskFolder);
        logger.info("Folder created with name: {} for userId: {}", name,userId);
    }

    @Override
    public List<Task> findTaskByFolderId(Long folderId, Long userId) {
        TaskFolder folder = taskFolderRepository.findById(folderId)
                .orElseThrow(() -> new RuntimeException("Folder Not Found"));
        if (!folder.getUserId().equals(userId)) {
            throw new SecurityException("Folder does not belong to user");
        }
        return taskRepository.findByFolderId(folderId);
    }

    @Override
    public List<TaskFolder> findAllFoldersByUserId(Long userId) {
        return taskFolderRepository.findByUserId(userId);
    }

    @Override
    @Async
    public void createTaskInFolder(Task task, Long folderId, Long userId) {
        TaskFolder taskFolder = taskFolderRepository.findById(folderId)
                .orElseThrow(() -> new RuntimeException("Folder Not Found"));
        task.setUserId(userId);
        task.setTaskFolder(taskFolder);
        task.setStartDate(LocalDateTime.now());
        task = taskRepository.save(task);
        logger.info("Task created in folder {} with id: {} and title: {} and userId: {}", folderId, task.getId(), task.getTitle(), userId);
    }

    @Override
    public void deleteFolder(Long id, Long userId) {
        TaskFolder folder = taskFolderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Folder not found with id: " + id));
        if (!folder.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized folder update");
        }
        taskFolderRepository.delete(folder);
        logger.info("Folder deleted with id: {}", id);
    }

    @Async
    @Override
    public void deleteTaskFromFolder(Long folderId, Long taskId, Long userId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        if (!task.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized task deletion");
        }
        taskRepository.deleteById(taskId);
    }
    @Override
    @Async
    public void updateFolderName(Long id, String name, Long userId) {
        TaskFolder folder = taskFolderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Folder not found with id: " + id));
        if (!folder.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized folder update");
        }
        folder.setName(name);
        taskFolderRepository.save(folder);
        logger.info("Folder name updated for id: {}", id);
    }


    // creating task, adding task, deleting task ,get and show all task

    @Override
    @Async
    public void updateTaskTitle(Long id, String title, Long userId) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
        if (!task.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized folder update");
        }
        task.setTitle(title);
        taskRepository.save(task);
        logger.info("Task title updated for id: {}", id);
    }

    @Override
    @Async
    public void createTask(Task task, Long userId){
        task.setStartDate(LocalDateTime.now());
        task.setUserId(userId);
        taskRepository.save(task);
        logger.info("Task created with id: {} and title: {} and date: {} ", task.getId(), task.getTitle(), task.getStartDate());
    }

    @Override
    public List<Task> findByUserId(Long userId){
        if (userId == null) {
            return taskRepository.findAll(); // Return all tasks if no userId
        }
        return taskRepository.findByUserId(userId);
    }

    @Override
    public void deleteTask(Long id, Long userId) {
        Optional<Task> task = taskRepository.findById(id);
        task.orElseThrow(() -> new RuntimeException("Task with id " + id + " not found"));
        if(!task.get().getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized task update");
        }
        taskRepository.deleteById(id);
        logger.info("Task deleted with id: {}", id);
    }

    @Override
    @Async
    public void updateTaskDescription(Long id, String description, Long  userId) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
        if (!task.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized task update");
        }
        task.setDescription(description);
        taskRepository.save(task);
        logger.info("Task description updated for id: {}", id);
    }
    // subtask
    @Override
    public Task updateTaskPriority(Long taskId, String priority, Long userId) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new RuntimeException("Task not found"));
        if (!task.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized task update");
        }
        task.setPriority(priority);
        return taskRepository.save(task);
    }

    @Override
    public void updateTaskDueDate(Long id, String dueDate, Long userId) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        if (!task.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized task update");
        }
        // Parse ISO 8601 string with 'Z' (UTC) using OffsetDateTime
        OffsetDateTime offsetDateTime = OffsetDateTime.parse(dueDate);
        // Convert to LocalDateTime for storage
        LocalDateTime localDateTime = offsetDateTime.toLocalDateTime();
        task.setDueDate(String.valueOf(localDateTime));
        taskRepository.save(task);
    }

    @Override
    public Task updateTaskSubtasks(Long taskId, List<Subtask> subtasks, Long userId) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new RuntimeException("Task not found"));
        if (!task.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized task update");
        }
        task.setSubtasks(subtasks);
        return taskRepository.save(task);
    }

    @Override
    public Task deleteSubtask(Long taskId, int subtaskIndex, Long userId) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new RuntimeException("Task not found"));
        if (task.getSubtasks() == null || subtaskIndex < 0 || subtaskIndex >= task.getSubtasks().size()) {
            throw new RuntimeException("Invalid subtask index");
        }
        if (!task.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized task update");
        }
        task.getSubtasks().remove(subtaskIndex);
        return taskRepository.save(task);
    }

    // mark completing and Reporting
    @Override
    @Async
    public void markTaskComplete(Long id, Long userId) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
        if (task.getStartDate() == null) {
            task.setStartDate(LocalDateTime.now());
        }
        // Toggle status and update endDate only when setting DONE
        if ("TODO".equals(task.getStatus()) || task.getStatus() == null) {
            task.setStatus("DONE");
            task.setEndDate(LocalDateTime.now());
        } else if ("DONE".equals(task.getStatus())) {
            task.setStatus("TODO");
            task.setEndDate(null); // Clear endDate when reverting to TODO
        }
        if (!task.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized task update");
        }
        taskRepository.save(task);
        logger.info("Task marked {} for id: {}", task.getStatus(), id);
    }

    @Override
    public UpdateDTO.TaskReport updateTaskReport(Long id, Long userId) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
        LocalDateTime startDate = task.getStartDate();
        LocalDateTime endDate = task.getEndDate();
        if (startDate == null) {
            logger.warn("Task {} has no start date", id);
            startDate = LocalDateTime.now(); // Default if not set
        }
        long totalSeconds = 0L; // Default to 0 if no end date
        if (endDate != null) {
            totalSeconds = Duration.between(startDate, endDate).getSeconds();
            logger.info("Task {} report: start={}, end={}, totalSeconds={}", id, startDate, endDate, totalSeconds);
        } else {
            logger.warn("Task {} has no end date", id);
        }
        if (!task.getUserId().equals(userId)) {
            throw new SecurityException("Unauthorized task update");
        }
        return new UpdateDTO.TaskReport(startDate, endDate, totalSeconds);
    }


}

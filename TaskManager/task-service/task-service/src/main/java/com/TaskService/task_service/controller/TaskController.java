package com.TaskService.task_service.controller;

import com.TaskService.task_service.model.Subtask;
import com.TaskService.task_service.model.Task;
import com.TaskService.task_service.model.TaskFolder;
import com.TaskService.task_service.repository.TaskFolderRepository;
import com.TaskService.task_service.repository.TaskRepository;
import com.TaskService.task_service.service.TaskService;
import com.TaskService.task_service.service.dto.UpdateDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;


@RestController
@RequestMapping("/api")
public class TaskController {
    @Autowired
    private TaskService taskService;
    @Autowired
    private TaskFolderRepository taskFolderRepository;
    @Autowired
    private TaskRepository taskRepository;
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private static final Logger logger = LoggerFactory.getLogger(TaskController.class);

    // Username,password,register



    // Folder taskController
    @PostMapping("/folders")
    public ResponseEntity<Void> createFolder(@RequestBody Map<String, String> folder,@AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.createFolder(folder.get("name"),userId);
            logger.info("Folder creation initiated with name: {}, and userId: {}", folder.get("name"), userId);
            // Broadcast the new folder (extract from Optional)
            Optional<TaskFolder> newFolder = taskFolderRepository.findTopByOrderByIdDesc();
            newFolder.ifPresent(folderObj -> messagingTemplate.convertAndSend("/topic/folders", folderObj));
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error creating folder: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/folders")
    public List<TaskFolder> getAllFolders(@AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            throw new SecurityException("User ID not found in token");
        }
//        return taskFolderRepository.findAll();
        return taskService.findAllFoldersByUserId(userId);
    }

    @GetMapping("/folders/{folderId}/tasks")
    public List<Task> getTasksByFolderId(@PathVariable Long folderId, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            throw new SecurityException("User ID not found in token");
        }
        return taskService.findTaskByFolderId(folderId, userId);
    }

    @PostMapping(value = "/folders/{folderId}/tasks", consumes = "application/json")
    public ResponseEntity<Task> createTaskInFolder(@PathVariable Long folderId, @RequestBody Task task, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.createTaskInFolder(task, folderId, userId);
            logger.info("Task creation initiated for folder: {} for userId: {}", folderId, userId);
            // Broadcast the new task (fetch the latest)
            Optional<Task> newTask = taskRepository.findTopByOrderByIdDesc(); // Assuming TaskRepository is injected
            newTask.ifPresent(taskObj -> messagingTemplate.convertAndSend("/topic/tasks", taskObj));
            return ResponseEntity.status(HttpStatus.ACCEPTED).build(); // 202 Accepted for async
        } catch (Exception e) {
            logger.error("Error creating task: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/folders/{id}")
    public ResponseEntity<Void> deleteFolder(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.deleteFolder(id,userId);
            logger.info("Folder deletion initiated for id: {}", id);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build(); // 202 Accepted
        } catch (Exception e) {
            logger.error("Error deleting folder: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/folders/{folderId}/tasks/{taskId}")
    public ResponseEntity<Object> deleteTaskFromFolder(@PathVariable Long folderId, @PathVariable Long taskId, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.deleteTaskFromFolder(folderId, taskId, userId);
            logger.info("Task deletion initiated for id: {} in folder {}", taskId, folderId);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error deleting task: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/folders/{id}/name")
    public ResponseEntity<Void> updateFolderName(@PathVariable Long id, @RequestBody UpdateDTO.FolderNameUpdateDTO dto,  @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.updateFolderName(id, dto.getName(), userId);
            logger.info("Folder name update initiated for id: {}", id);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error updating folder name: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // TaskController

    @PutMapping("/tasks/{id}/title")
    public ResponseEntity<Void> updateTaskTitle(@PathVariable Long id, @RequestBody UpdateDTO.TaskTitleUpdateDTO dto, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.updateTaskTitle(id, dto.getTitle(), userId);
            logger.info("Task title update initiated for id: {}", id);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error updating task title: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }


    @PostMapping("/tasks")
    public ResponseEntity<Void> createTask(@RequestBody Task task, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.createTask(task, userId);
            logger.info("Task creation initiated with title: {}", task.getTitle());
            // Broadcast the new task (fetch the latest)
            Optional<Task> newTask = taskRepository.findTopByOrderByIdDesc(); // Assuming TaskRepository is injected
            newTask.ifPresent(taskObj -> messagingTemplate.convertAndSend("/topic/tasks", taskObj));
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error creating task: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    @GetMapping("/tasks")
    public ResponseEntity<List<Task>> getAllTasks(@AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            return ResponseEntity.ok(taskService.findByUserId(userId));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/tasks/{userId}") // Add this for GET by userId
    public List<Task> getTasksByUserId(@PathVariable Long userId, @AuthenticationPrincipal Jwt jwt) {
        Long authUserId = jwt.getClaim("userId");
        if (authUserId == null || !authUserId.equals(userId)) {
            throw new SecurityException("Unauthorized access to user tasks");
        }
        return taskService.findByUserId(userId);
    }

    @PostMapping("/tasks/{userId}")
    public List<Task> getTaskByUserId(@PathVariable Long userId, @AuthenticationPrincipal Jwt jwt) {
        Long authUserId = jwt.getClaim("userId");
        if (authUserId == null || !authUserId.equals(userId)) {
            throw new SecurityException("Unauthorized access to user tasks");
        }
        return taskService.findByUserId(userId);
    }

    @GetMapping("/welcome")
    public String welcome() {
        return "welcome to Task service";
    }

    @PutMapping("/tasks/{id}")
    public ResponseEntity<Void> updateTask(@PathVariable Long id, @RequestBody Task task, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            task.setId(id);
            taskService.createTask(task,userId); // Reuse createTask
            logger.info("Task update initiated for id: {}", id);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error updating task: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.deleteTask(id,userId);
            logger.info("Task deletion initiated for id: {}", id);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error deleting task: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/tasks/{id}/description")
    public ResponseEntity<Void> updateTaskDescription(@PathVariable Long id, @RequestBody UpdateDTO.TaskDescriptionUpdate dto, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.updateTaskDescription(id, dto.getDescription(), userId);
            logger.info("Task description update initiated for id: {}", id);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error updating task description: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }


    // SubTask add,edit,update,delete
    @PutMapping("/tasks/{taskId}/priority")
    public ResponseEntity<Task> updateTaskPriority(@PathVariable Long taskId, @RequestBody Task taskUpdate, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Task task = taskService.updateTaskPriority(taskId, taskUpdate.getPriority(), userId);
        return ResponseEntity.ok(task);
    }

    @PutMapping("/tasks/{id}/dueDate")
    public ResponseEntity<Void> updateTaskDueDate(@PathVariable Long id, @RequestBody UpdateDTO.TaskDueDateUpdateDTO dto, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.updateTaskDueDate(id, dto.getDueDate(), userId);
            logger.info("Task due date update initiated for id: {}", id);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error updating task due date: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/tasks/{taskId}/subtasks")
    public ResponseEntity<Task> updateTaskSubtasks(@PathVariable Long taskId, @RequestBody List<Subtask> subtasks, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Task task = taskService.updateTaskSubtasks(taskId, subtasks, userId);
        return ResponseEntity.ok(task);
    }

    @DeleteMapping("/tasks/{taskId}/subtasks/{subtaskIndex}")
    public ResponseEntity<Task> deleteSubtask(@PathVariable Long taskId, @PathVariable int subtaskIndex, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Task task = taskService.deleteSubtask(taskId, subtaskIndex, userId);
        return ResponseEntity.ok(task);
    }


    // testing
    @PostMapping("/test-json")
    public String testJson(@RequestBody Map<String, String> payload) {
        return "Received: " + payload.get("title");
    }

    // completing and reporting

    @PutMapping("/tasks/{id}/complete")
    public ResponseEntity<Void> markTaskComplete(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            taskService.markTaskComplete(id, userId);
            logger.info("Task marked complete initiated for id: {}", id);
            return ResponseEntity.status(HttpStatus.ACCEPTED).build();
        } catch (Exception e) {
            logger.error("Error marking task complete: ", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/tasks/{id}/report")
    public ResponseEntity<UpdateDTO.TaskReport> getTaskReport(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        Long userId = jwt.getClaim("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            return ResponseEntity.ok(taskService.updateTaskReport(id, userId));
        } catch (Exception e) {
            logger.error("Error generating task report for id {}: ", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new UpdateDTO.TaskReport(null, null, 0L));
        }
    }
}

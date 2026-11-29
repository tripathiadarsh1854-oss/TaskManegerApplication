package com.TaskService.task_service.service;

import com.TaskService.task_service.model.Subtask;
import com.TaskService.task_service.model.Task;
import com.TaskService.task_service.model.TaskFolder;
import com.TaskService.task_service.service.dto.UpdateDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

public interface TaskService {

    // user change , forget , password
    @Async
    void createFolder(String name, Long userId);

    List<Task> findTaskByFolderId(Long folderId, Long userId);

    List<TaskFolder> findAllFoldersByUserId(Long userId);

    @Async
    void createTaskInFolder(Task task, Long folderId, Long userId);

    void deleteFolder(Long id,Long userId);

    @Async
    void deleteTaskFromFolder(Long folderId, Long taskId, Long userId);

    void updateFolderName(Long id, String name, Long userId);

    void updateTaskTitle(Long id, String title, Long userId);

    void createTask(Task task, Long userId);

    // crating folder , finding
    List<Task> findByUserId(Long userId);

    void deleteTask(Long id, Long userId);

    void updateTaskDescription(Long id, String Description,  Long userId);

    // subtask
    Task updateTaskPriority(Long taskId, String priority,  Long userId);

    void updateTaskDueDate(Long id, String dueDate, Long  userId);

    Task updateTaskSubtasks(Long taskId, List<Subtask> subtasks,  Long userId);

    Task deleteSubtask(Long taskId, int subtaskIndex,  Long userId);

    // mark completing and Reporting
    void markTaskComplete(Long id, Long userId);

    UpdateDTO.TaskReport updateTaskReport(Long id, Long userId);
}

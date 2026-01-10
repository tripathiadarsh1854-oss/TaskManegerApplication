package com.TaskService.task_service.repository;

import com.TaskService.task_service.model.TaskFolder;
import org.springframework.data.jpa.repository.JpaRepository;
import com.TaskService.task_service.model.Task;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task,Long> {
    @Query("SELECT t FROM Task t WHERE t.userId = :userId")
    List<Task> findByUserId(@Param("userId") Long userId);
    // Use a custom query to find tasks by folder_id
    @Query("SELECT t FROM Task t WHERE t.taskFolder.id = :folderId")
    List<Task> findByFolderId(Long folderId);
    Optional<Task> findTopByOrderByIdDesc();
}

package com.TaskService.task_service.repository;

import com.TaskService.task_service.model.Task;
import com.TaskService.task_service.model.TaskFolder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TaskFolderRepository extends JpaRepository<TaskFolder,Long> {
    List<TaskFolder> findByUserId(Long userId);
    Optional<TaskFolder> findTopByOrderByIdDesc();
}

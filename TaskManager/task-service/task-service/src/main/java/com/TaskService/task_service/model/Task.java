package com.TaskService.task_service.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    private String description;
    private String dueDate;
    private String status;
    private Long userId;
    private LocalDateTime startDate;
    private LocalDateTime endDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "folder_id")
    @JsonBackReference
    private TaskFolder taskFolder;

    @ElementCollection
    @CollectionTable(name = "task_subtasks", joinColumns = @JoinColumn(name = "task_id"))
    @OrderColumn(name = "subtask_order")
    private List<Subtask> subtasks = new ArrayList<>();
    private String priority;

    public Task() {}

    public Task(String title , String description , String dueDate ,  String status , Long userId, TaskFolder taskFolder, LocalDateTime startDate, LocalDateTime endDate, String priority, List<Subtask> subtasks) {
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.status = status;
        this.userId = userId;
        this.taskFolder = taskFolder;
        this.startDate = startDate;
        this.endDate = endDate;
        this.priority = priority;
        this.subtasks = subtasks;
    }

    public TaskFolder getTaskFolder() {return taskFolder;}
    public void setTaskFolder(TaskFolder taskFolder) {this.taskFolder = taskFolder;}

    public List<Subtask> getSubtasks() {return subtasks;}
    public void setSubtasks(List<Subtask> subtasks) {this.subtasks = subtasks;}
    public String getPriority() {return priority;}
    public void setPriority(String priority) {this.priority = priority;}

    public Long getId() {return id;}
    public void setId(Long id) {this.id = id;}
    public String getTitle() {return title;}
    public void setTitle(String title) {this.title = title;}
    public String getDescription() {return description;}
    public void setDescription(String description) {this.description = description;}
    public String getDueDate() {return dueDate;}
    public void setDueDate(String dueDate) {this.dueDate = dueDate;}
    public String getStatus() {return status;}
    public void setStatus(String status) {this.status = status;}
    public Long getUserId() {return userId;}
    public void setUserId(Long userId) {this.userId = userId;}
    public LocalDateTime getStartDate() {return startDate;}
    public void setStartDate(LocalDateTime startDate) {this.startDate = startDate;}
    public LocalDateTime getEndDate() {return endDate;}
    public void setEndDate(LocalDateTime endDate) {this.endDate = endDate;}


}

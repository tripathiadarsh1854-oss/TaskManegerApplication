package com.TaskService.task_service.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Entity
public class TaskFolder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private  Long id;
    @Column(name = "name" ,  nullable = false)
    private String name;
    @Column(name = "user_id", nullable = false)
    private Long userId;
    @OneToMany(mappedBy = "taskFolder", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonManagedReference
    private List<Task> tasks;

    public TaskFolder(Long id, String name, Long userId) {
        this.id = id;
        this.name = name;
        this.tasks = new ArrayList<Task>();
        this.userId = userId;
    }
    public TaskFolder() {}

    public Long getId() {return id;}
    public void setId(Long id) {this.id = id;}
    public String getName() {return name;}
    public void setName(String name) {this.name =name;}
    public List<Task> getTasks() {return tasks;}
    public void setTasks(List<Task> tasks) {this.tasks = tasks;}
    public Long getUserId() {return userId;}
    public void setUserId(Long userId) {this.userId = userId;}

}

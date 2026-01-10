package com.TaskService.task_service.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;

@Embeddable
public class Subtask implements Serializable {
    @Column(name = "text")
    private String text;
    @Column(name = "completed")
    private boolean completed;

    public Subtask() {}
    public Subtask(String text, boolean completed) {
        this.text = text;
        this.completed = completed;
    }

    public String getText() {return text;}
    public void setText(String text) {this.text = text;}
    public boolean isCompleted() {return completed;}
    public void setCompleted(boolean completed) {this.completed = completed;}
}
